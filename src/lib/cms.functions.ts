import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type ContentRow = {
  page_slug: string;
  section: string;
  field: string;
  value_en: string;
  value_fr: string;
};
export type Role = "admin" | "approver" | "editor";

async function admin() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

async function staff(userId: string, allowed: Role[]) {
  const db = await admin();
  const { data: profile } = await db
    .from("cms_users")
    .select("user_id,name,email,active")
    .eq("user_id", userId)
    .maybeSingle();
  if (!profile || !profile.active)
    throw new Error("This account has no active access to the Nenodoc administration.");
  const { data: roleRows } = await db.from("cms_user_roles").select("role").eq("user_id", userId);
  const roles = (roleRows ?? []).map((r) => r.role as Role);
  if (!roles.some((role) => allowed.includes(role)))
    throw new Error("Your role does not allow this action.");
  await db.from("cms_users").update({ last_seen: new Date().toISOString() }).eq("user_id", userId);
  return { db, profile, roles };
}

async function audit(
  db: Awaited<ReturnType<typeof admin>>,
  userId: string,
  actor: string,
  action: string,
  page_slug: string,
  field: string,
  detail: string,
) {
  await db.from("cms_audit").insert({ user_id: userId, actor, action, page_slug, field, detail });
}

export const getPublishedContent = createServerFn({ method: "GET" }).handler(async () => {
  const db = await admin();
  const { data, error } = await db.rpc("cms_published_content");
  if (error) return [] as ContentRow[];
  return (data ?? []) as ContentRow[];
});

export const getStaffSession = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const db = await admin();
    const { data: profile } = await db
      .from("cms_users")
      .select("user_id,name,email,active")
      .eq("user_id", context.userId)
      .maybeSingle();
    const { data: roleRows } = await db
      .from("cms_user_roles")
      .select("role")
      .eq("user_id", context.userId);
    const { count } = await db.from("cms_users").select("user_id", { count: "exact", head: true });
    return {
      profile: profile ?? null,
      roles: (roleRows ?? []).map((r) => r.role as Role),
      canClaimAdmin: (count ?? 0) === 0,
    };
  });

export const claimFirstAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ name: z.string().trim().min(1).max(160) }))
  .handler(async ({ context, data }) => {
    const db = await admin();
    const { count } = await db.from("cms_users").select("user_id", { count: "exact", head: true });
    if ((count ?? 0) > 0) throw new Error("Administration is already set up.");
    const { data: identity } = await context.supabase.auth.getUser();
    const email = identity.user?.email ?? "";
    await db
      .from("cms_users")
      .insert({ user_id: context.userId, name: data.name, email, active: true });
    await db.from("cms_user_roles").insert([
      { user_id: context.userId, role: "admin" },
      { user_id: context.userId, role: "approver" },
    ]);
    await audit(
      db,
      context.userId,
      data.name,
      "claim_admin",
      "",
      "",
      "First administrator created",
    );
    return { ok: true };
  });

export const listPages = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { db } = await staff(context.userId, ["admin", "approver", "editor"]);
    const { data } = await db.from("cms_pages").select("*").order("slug");
    return data ?? [];
  });

export const listBlocks = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ pageSlug: z.string().trim().min(1).max(60) }))
  .handler(async ({ context, data }) => {
    const { db } = await staff(context.userId, ["admin", "approver", "editor"]);
    const { data: rows } = await db
      .from("cms_blocks")
      .select("*")
      .eq("page_slug", data.pageSlug)
      .eq("archived", false)
      .order("section")
      .order("sort");
    return rows ?? [];
  });

export const saveDraft = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      id: z.string().uuid(),
      value_en: z.string().max(4000),
      value_fr: z.string().max(4000),
    }),
  )
  .handler(async ({ context, data }) => {
    const { db, profile } = await staff(context.userId, ["admin", "approver", "editor"]);
    const { data: block } = await db
      .from("cms_blocks")
      .select("page_slug,section,field")
      .eq("id", data.id)
      .maybeSingle();
    if (!block) throw new Error("That content block no longer exists.");
    await db
      .from("cms_blocks")
      .update({
        proposed_en: data.value_en,
        proposed_fr: data.value_fr,
        proposal_state: "proposed",
        proposed_by: context.userId,
        proposed_at: new Date().toISOString(),
        proposal_note: "",
      })
      .eq("id", data.id);
    await audit(
      db,
      context.userId,
      profile.name || profile.email,
      "propose",
      block.page_slug,
      `${block.section}.${block.field}`,
      "Draft saved as Proposed",
    );
    return { ok: true };
  });

export const setBlockHidden = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.string().uuid(), hidden: z.boolean() }))
  .handler(async ({ context, data }) => {
    const { db, profile } = await staff(context.userId, ["admin", "approver", "editor"]);
    const { data: block } = await db
      .from("cms_blocks")
      .select("page_slug,section,field")
      .eq("id", data.id)
      .maybeSingle();
    await db
      .from("cms_blocks")
      .update({
        hidden: data.hidden,
        updated_by: context.userId,
        updated_at: new Date().toISOString(),
      })
      .eq("id", data.id);
    await audit(
      db,
      context.userId,
      profile.name || profile.email,
      data.hidden ? "hide" : "show",
      block?.page_slug ?? "",
      block ? `${block.section}.${block.field}` : "",
      "",
    );
    return { ok: true };
  });

export const addBlock = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      page_slug: z.string().trim().min(1).max(60),
      section: z.string().trim().min(1).max(60),
      field: z.string().trim().min(1).max(60),
      value_en: z.string().max(4000),
      value_fr: z.string().max(4000),
    }),
  )
  .handler(async ({ context, data }) => {
    const { db, profile } = await staff(context.userId, ["admin", "approver", "editor"]);
    const { error } = await db.from("cms_blocks").insert({
      page_slug: data.page_slug,
      section: data.section.toLowerCase().replace(/[^a-z0-9_]+/g, "_"),
      field: data.field.toLowerCase().replace(/[^a-z0-9_]+/g, "_"),
      value_en: "",
      value_fr: "",
      proposed_en: data.value_en,
      proposed_fr: data.value_fr,
      proposal_state: "proposed",
      proposed_by: context.userId,
      proposed_at: new Date().toISOString(),
      updated_by: context.userId,
    });
    if (error) return { ok: false, error: "That section and field already exist on this page." };
    await audit(
      db,
      context.userId,
      profile.name || profile.email,
      "add_block",
      data.page_slug,
      `${data.section}.${data.field}`,
      "Section added as Proposed",
    );
    return { ok: true, error: "" };
  });

export const removeBlock = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.string().uuid() }))
  .handler(async ({ context, data }) => {
    const { db, profile } = await staff(context.userId, ["admin"]);
    const { data: block } = await db
      .from("cms_blocks")
      .select("page_slug,section,field")
      .eq("id", data.id)
      .maybeSingle();
    await db.from("cms_blocks").update({ archived: true }).eq("id", data.id);
    await audit(
      db,
      context.userId,
      profile.name || profile.email,
      "archive_block",
      block?.page_slug ?? "",
      block ? `${block.section}.${block.field}` : "",
      "Section archived",
    );
    return { ok: true };
  });

export const listQueue = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { db } = await staff(context.userId, ["admin", "approver", "editor"]);
    const { data } = await db
      .from("cms_blocks")
      .select("*")
      .eq("proposal_state", "proposed")
      .eq("archived", false)
      .order("proposed_at", { ascending: false });
    return data ?? [];
  });

export const decideProposal = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      id: z.string().uuid(),
      decision: z.enum(["approve", "reject"]),
      note: z.string().trim().max(240),
    }),
  )
  .handler(async ({ context, data }) => {
    const { db, profile } = await staff(context.userId, ["admin", "approver"]);
    const { data: block } = await db.from("cms_blocks").select("*").eq("id", data.id).maybeSingle();
    if (!block || block.proposal_state !== "proposed")
      throw new Error("That proposal is no longer pending.");
    const now = new Date().toISOString();
    if (data.decision === "approve") {
      await db
        .from("cms_blocks")
        .update({
          value_en: block.proposed_en ?? block.value_en,
          value_fr: block.proposed_fr ?? block.value_fr,
          proposed_en: null,
          proposed_fr: null,
          proposal_state: "none",
          proposal_note: data.note,
          updated_by: context.userId,
          updated_at: now,
        })
        .eq("id", data.id);
      await db.from("cms_pages").update({ last_approved_at: now }).eq("slug", block.page_slug);
    } else {
      await db
        .from("cms_blocks")
        .update({ proposal_state: "rejected", proposal_note: data.note })
        .eq("id", data.id);
    }
    await audit(
      db,
      context.userId,
      profile.name || profile.email,
      data.decision,
      block.page_slug,
      `${block.section}.${block.field}`,
      data.note,
    );
    return { ok: true };
  });

export const setPagePublished = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ slug: z.string().trim().min(1).max(60), published: z.boolean() }))
  .handler(async ({ context, data }) => {
    const { db, profile } = await staff(context.userId, ["admin"]);
    await db.from("cms_pages").update({ published: data.published }).eq("slug", data.slug);
    await audit(
      db,
      context.userId,
      profile.name || profile.email,
      data.published ? "publish" : "unpublish",
      data.slug,
      "",
      "",
    );
    return { ok: true };
  });

export const addPage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      slug: z.string().trim().min(1).max(60),
      title: z.string().trim().min(1).max(160),
      template: z.enum(["Standard", "Modules", "Article"]),
    }),
  )
  .handler(async ({ context, data }) => {
    const { db, profile } = await staff(context.userId, ["admin"]);
    const slug = data.slug.toLowerCase().replace(/[^a-z0-9-]+/g, "-");
    const { error } = await db
      .from("cms_pages")
      .insert({ slug, title: data.title, template: data.template, published: false });
    if (error) return { ok: false, error: "That page slug already exists." };
    await audit(
      db,
      context.userId,
      profile.name || profile.email,
      "add_page",
      slug,
      "",
      data.template,
    );
    return { ok: true, error: "" };
  });

export const archivePage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ slug: z.string().trim().min(1).max(60) }))
  .handler(async ({ context, data }) => {
    const { db, profile } = await staff(context.userId, ["admin"]);
    const { data: page } = await db
      .from("cms_pages")
      .select("protected")
      .eq("slug", data.slug)
      .maybeSingle();
    if (!page) throw new Error("That page no longer exists.");
    if (page.protected)
      return { ok: false, error: "This page is part of the core site and cannot be archived." };
    await db.from("cms_pages").update({ archived: true, published: false }).eq("slug", data.slug);
    await audit(
      db,
      context.userId,
      profile.name || profile.email,
      "archive_page",
      data.slug,
      "",
      "",
    );
    return { ok: true, error: "" };
  });

export const listStaff = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { db } = await staff(context.userId, ["admin"]);
    const { data: users } = await db.from("cms_users").select("*").order("created_at");
    const { data: roles } = await db.from("cms_user_roles").select("user_id,role");
    return (users ?? []).map((user) => ({
      ...user,
      roles: (roles ?? []).filter((r) => r.user_id === user.user_id).map((r) => r.role as Role),
    }));
  });

export const addStaff = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      name: z.string().trim().min(1).max(160),
      email: z.string().trim().email().max(254),
      role: z.enum(["admin", "approver", "editor"]),
      password: z.string().min(10).max(72),
    }),
  )
  .handler(async ({ context, data }) => {
    const { db, profile } = await staff(context.userId, ["admin"]);
    const { data: created, error } = await db.auth.admin.createUser({
      email: data.email,
      password: data.password,
      email_confirm: true,
    });
    if (error || !created.user)
      return {
        ok: false,
        error: "Unable to create that account. The email may already be in use.",
      };
    await db
      .from("cms_users")
      .insert({ user_id: created.user.id, name: data.name, email: data.email });
    await db.from("cms_user_roles").insert({ user_id: created.user.id, role: data.role });
    await audit(
      db,
      context.userId,
      profile.name || profile.email,
      "add_user",
      "",
      "",
      `${data.email} · ${data.role}`,
    );
    return { ok: true, error: "" };
  });

export const setStaffRole = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({ userId: z.string().uuid(), role: z.enum(["admin", "approver", "editor"]) }),
  )
  .handler(async ({ context, data }) => {
    const { db, profile } = await staff(context.userId, ["admin"]);
    await db.from("cms_user_roles").delete().eq("user_id", data.userId);
    await db.from("cms_user_roles").insert({ user_id: data.userId, role: data.role });
    await audit(
      db,
      context.userId,
      profile.name || profile.email,
      "set_role",
      "",
      "",
      `${data.userId} → ${data.role}`,
    );
    return { ok: true };
  });

export const setStaffActive = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ userId: z.string().uuid(), active: z.boolean() }))
  .handler(async ({ context, data }) => {
    const { db, profile } = await staff(context.userId, ["admin"]);
    await db.from("cms_users").update({ active: data.active }).eq("user_id", data.userId);
    await audit(
      db,
      context.userId,
      profile.name || profile.email,
      data.active ? "activate_user" : "deactivate_user",
      "",
      "",
      data.userId,
    );
    return { ok: true };
  });

export const resetStaffPassword = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ userId: z.string().uuid(), password: z.string().min(10).max(72) }))
  .handler(async ({ context, data }) => {
    const { db, profile } = await staff(context.userId, ["admin"]);
    const { error } = await db.auth.admin.updateUserById(data.userId, { password: data.password });
    if (error) return { ok: false, error: "Unable to reset that password." };
    await audit(
      db,
      context.userId,
      profile.name || profile.email,
      "reset_password",
      "",
      "",
      data.userId,
    );
    return { ok: true, error: "" };
  });

export const listAudit = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { db } = await staff(context.userId, ["admin"]);
    const { data } = await db
      .from("cms_audit")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200);
    return data ?? [];
  });

export const getProposedContent = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ pageSlug: z.string().trim().min(1).max(60) }))
  .handler(async ({ context, data }) => {
    const { db } = await staff(context.userId, ["admin", "approver", "editor"]);
    const { data: rows } = await db
      .from("cms_blocks")
      .select(
        "page_slug,section,field,value_en,value_fr,proposed_en,proposed_fr,proposal_state,hidden",
      )
      .eq("archived", false)
      .eq("hidden", false);
    return (rows ?? []).map((row) => ({
      page_slug: row.page_slug,
      section: row.section,
      field: row.field,
      value_en:
        (row.page_slug === data.pageSlug && row.proposal_state === "proposed"
          ? row.proposed_en
          : null) ?? row.value_en,
      value_fr:
        (row.page_slug === data.pageSlug && row.proposal_state === "proposed"
          ? row.proposed_fr
          : null) ?? row.value_fr,
    })) as ContentRow[];
  });
