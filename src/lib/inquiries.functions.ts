import { demoCopy, parseFocusOptions } from "./demo-copy";
import { getPublishedContent } from "./cms.functions";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
async function notifyTeam(id: string, d: Record<string, string>) {
  try {
    const { sendTemplateEmail } = await import("@/lib/email-templates/send-email");
    await sendTemplateEmail("demo-request", "demo@nenodoc.com", {
      templateData: d,
      idempotencyKey: `demo-request-${id}`,
    });
  } catch (e) {
    console.error("Team notification failed", (e as { code?: string })?.code);
  }
}
const schema = z.object({
  id: z.string().uuid(),
  name: z.string().trim().min(1).max(160),
  institution: z.string().trim().min(1).max(200),
  role: z.string().trim().max(160),
  email: z.string().trim().email().max(254),
  interest: z.string().trim().min(1).max(200),
  message: z.string().trim().max(5000),
  website: z.string().max(0),
});
export const submitInquiry = createServerFn({ method: "POST" })
  .inputValidator(schema)
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const content = await getPublishedContent();
    const configured = content.find(
      (row) => row.page_slug === "demo" && row.section === "form" && row.field === "focus_options",
    );
    if (
      !parseFocusOptions(configured?.value_en ?? demoCopy.form.focus_options).includes(
        data.interest,
      )
    )
      return { ok: false, errorCode: "invalid_focus" };
    const hash = Array.from(
      new Uint8Array(
        await crypto.subtle.digest("SHA-256", new TextEncoder().encode(data.email.toLowerCase())),
      ),
    )
      .map((x) => x.toString(16).padStart(2, "0"))
      .join("");
    const { error } = await supabaseAdmin.rpc("save_demo_inquiry", {
      p_id: data.id,
      p_name: data.name,
      p_institution: data.institution,
      p_role: data.role,
      p_email: data.email,
      p_interest: data.interest,
      p_message: data.message,
      p_hash: hash,
    });
    if (error) {
      console.error("Inquiry save failed", error.code);
      return {
        ok: false,
        errorCode: error.message.includes("rate_limit") ? "rate_limit" : "save_error",
      };
    }
    await notifyTeam(data.id, {
      kind: "Demo request",
      name: data.name,
      institution: data.institution,
      role: data.role,
      email: data.email,
      interest: data.interest,
      message: data.message,
    });
    return { ok: true, errorCode: "" };
  });
export const listInquiries = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: identity, error: identityError } = await context.supabase.auth.getUser();
    if (
      identityError ||
      identity.user?.email !== "yves.kamuronsi@nenodoc.com" ||
      !identity.user.email_confirmed_at
    )
      throw new Error("Access restricted to the authorized Aegis account.");
    const { data, error } = await context.supabase
      .from("demo_inquiries")
      .select("id,created_at,name,institution,role,email,interest,message")
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) throw new Error("Unable to load inquiries. Please retry.");
    return data;
  });
export const listInquiriesAdmin = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: isAdmin } = await context.supabase.rpc("has_cms_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (!isAdmin) throw new Error("Administrators only.");
    const { data, error } = await context.supabase
      .from("demo_inquiries")
      .select("id,created_at,name,institution,role,email,interest,message")
      .order("created_at", { ascending: false })
      .limit(500);
    if (error) throw new Error("Unable to load demo requests. Please retry.");
    return data;
  });
const infoSchema = z.object({
  id: z.string().uuid(),
  name: z.string().trim().min(1).max(160),
  institution: z.string().trim().min(1).max(200),
  email: z.string().trim().email().max(254),
  need: z.string().trim().min(1).max(500),
  website: z.string().max(0),
});
/** Request information: stored as an inquiry; email to demo@nenodoc.com is sent once a sender domain is verified. */
export const submitInfoRequest = createServerFn({ method: "POST" })
  .inputValidator(infoSchema)
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const hash = Array.from(
      new Uint8Array(
        await crypto.subtle.digest("SHA-256", new TextEncoder().encode(data.email.toLowerCase())),
      ),
    )
      .map((x) => x.toString(16).padStart(2, "0"))
      .join("");
    const { error } = await supabaseAdmin.rpc("save_demo_inquiry", {
      p_id: data.id,
      p_name: data.name,
      p_institution: data.institution,
      p_role: "",
      p_email: data.email,
      p_interest: "Request information",
      p_message: data.need,
      p_hash: hash,
    });
    if (error) {
      console.error("Info request save failed", error.code);
      return {
        ok: false,
        errorCode: error.message.includes("rate_limit") ? "rate_limit" : "save_error",
      };
    }
    await notifyTeam(data.id, {
      kind: "Request information",
      name: data.name,
      institution: data.institution,
      email: data.email,
      message: data.need,
    });
    return { ok: true, errorCode: "" };
  });
