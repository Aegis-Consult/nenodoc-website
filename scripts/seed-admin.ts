// One-off bootstrap: creates admin@nenodoc.com in Supabase Auth and grants
// the admin + approver CMS roles. Safe to re-run — if the user already
// exists, their password is updated to the one you pass and their roles
// are ensured.
//
// Usage (from the repo root, with SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY
// in your environment — read them off DEPLOY.md's env table):
//
//   SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... \
//     bun run scripts/seed-admin.ts '<password-at-least-10-chars>'
//
// The password is only passed as a CLI argument so it never lands in your
// shell history if you use `export VAR=...` for the Supabase values.
//
// After running, sign in at https://nenodoc.com/admin/login with
// admin@nenodoc.com + the password you supplied, then rotate it from
// /admin/users.

import { createClient } from "@supabase/supabase-js";

const ADMIN_EMAIL = "admin@nenodoc.com";
const ADMIN_NAME = "Administrator";
const REQUIRED_ROLES = ["admin", "approver"] as const;

type Role = (typeof REQUIRED_ROLES)[number];

// Supabase returns plain-object PostgrestError values (not Error instances),
// which stringify as "[object Object]". Wrap them so the catch handler can
// print a useful line including code/details/hint.
function wrapPgError(where: string, err: unknown): Error {
  const pg = err as { message?: string; code?: string; details?: string; hint?: string };
  const parts = [
    pg.message ?? "(no message)",
    pg.code ? `code=${pg.code}` : "",
    pg.details ? `details=${pg.details}` : "",
    pg.hint ? `hint=${pg.hint}` : "",
  ].filter(Boolean);
  return new Error(`${where}: ${parts.join(" · ")}`);
}

async function main(): Promise<void> {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_SERVICE_ROLE_KEY"];
  const password = process.argv[2];

  if (!url || !key) {
    throw new Error("Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in the environment first.");
  }
  if (!password || password.length < 10) {
    throw new Error(
      "Pass a password of at least 10 characters as the first argument: " +
        "bun run scripts/seed-admin.ts '<password>'",
    );
  }

  const admin = createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  // 1. Resolve or create the auth user for admin@nenodoc.com.
  let userId: string;
  const { data: list, error: listError } = await admin.auth.admin.listUsers({ perPage: 200 });
  if (listError) throw listError;
  const existing = list.users.find((u) => u.email === ADMIN_EMAIL);

  if (existing) {
    userId = existing.id;
    const { error } = await admin.auth.admin.updateUserById(userId, { password });
    if (error) throw error;
    console.log(`auth user ${ADMIN_EMAIL} already existed (${userId}); password updated`);
  } else {
    const { data, error } = await admin.auth.admin.createUser({
      email: ADMIN_EMAIL,
      password,
      email_confirm: true,
    });
    if (error || !data.user) throw error ?? new Error("createUser returned no user");
    userId = data.user.id;
    console.log(`created auth user ${ADMIN_EMAIL} (${userId})`);
  }

  // 2. Ensure the cms_users row is present and active.
  const { data: profile } = await admin
    .from("cms_users")
    .select("user_id,active")
    .eq("user_id", userId)
    .maybeSingle();

  if (!profile) {
    const { error } = await admin
      .from("cms_users")
      .insert({ user_id: userId, name: ADMIN_NAME, email: ADMIN_EMAIL, active: true });
    if (error) throw wrapPgError("cms_users insert", error);
    console.log("inserted cms_users row");
  } else if (!profile.active) {
    const { error } = await admin.from("cms_users").update({ active: true }).eq("user_id", userId);
    if (error) throw wrapPgError("cms_users update", error);
    console.log("re-activated cms_users row");
  } else {
    console.log("cms_users row already present and active");
  }

  // 3. Grant admin + approver roles idempotently.
  const { data: currentRoles, error: rolesReadError } = await admin
    .from("cms_user_roles")
    .select("role")
    .eq("user_id", userId);
  if (rolesReadError) throw wrapPgError("cms_user_roles select", rolesReadError);
  const held = new Set<string>((currentRoles ?? []).map((r) => r.role));
  const toAdd: Role[] = REQUIRED_ROLES.filter((r) => !held.has(r));
  if (toAdd.length) {
    const { error } = await admin
      .from("cms_user_roles")
      .insert(toAdd.map((role) => ({ user_id: userId, role })));
    if (error) throw wrapPgError("cms_user_roles insert", error);
    console.log(`granted roles: ${toAdd.join(", ")}`);
  } else {
    console.log("roles already granted");
  }

  console.log(
    `\n✓ ${ADMIN_EMAIL} is set up as admin + approver.\n` +
      `  Sign in at https://nenodoc.com/admin/login with the password you just set.`,
  );
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`seed-admin: ${message}`);
  process.exit(1);
});
