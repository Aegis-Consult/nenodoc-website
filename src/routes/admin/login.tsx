import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Logo } from "@/components/nenodoc/brand";
import { useStaff, Field } from "@/components/nenodoc/admin-shell";
import { claimFirstAdmin } from "@/lib/cms.functions";

export const Route = createFileRoute("/admin/login")({
  head: () => ({
    meta: [
      { title: "Sign in · Nenodoc administration" },
      { name: "robots", content: "noindex, nofollow" },
      { name: "description", content: "Private sign-in for the Nenodoc site administration." },
      { property: "og:title", content: "Nenodoc administration" },
      { property: "og:description", content: "Private sign-in." },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const { hasSession, data, refetch } = useStaff();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const claim = useServerFn(claimFirstAdmin);

  const signIn = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setBusy(false);
    if (signInError) {
      setError("That email and password did not match an account.");
      return;
    }
    const session = await refetch();
    if (session.data?.roles?.includes("editor") && !session.data.roles.includes("admin"))
      void navigate({ to: "/editor" });
    else void navigate({ to: "/admin" });
  };

  const claimAdmin = async () => {
    setBusy(true);
    setError("");
    try {
      await claim({ data: { name: name.trim() || email } });
      void navigate({ to: "/admin" });
    } catch {
      setError("Administration is already set up.");
    }
    setBusy(false);
  };

  return (
    <div className="flex min-h-dvh items-center justify-center bg-background px-5 py-16">
      <div className="w-full max-w-md">
        <Logo />
        <h1 className="mt-8 text-3xl font-bold">Site administration</h1>
        {hasSession && data?.canClaimAdmin ? (
          <div className="mt-6 space-y-4">
            <p className="text-sm text-muted-foreground">
              No administrator exists yet. Claim the first administrator account for this site.
            </p>
            <Field label="Your name">
              <Input value={name} onChange={(e) => setName(e.target.value)} className="h-12" />
            </Field>
            <Button onClick={claimAdmin} disabled={busy} className="min-h-11">
              Become administrator
            </Button>
          </div>
        ) : (
          <form onSubmit={signIn} className="mt-6 space-y-4">
            <Field label="Work email">
              <Input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-12"
                autoComplete="username"
              />
            </Field>
            <Field label="Password">
              <Input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-12"
                autoComplete="current-password"
              />
            </Field>
            <Button type="submit" disabled={busy} className="min-h-11">
              {busy ? "Signing in…" : "Sign in"}
            </Button>
          </form>
        )}
        {error && <p className="mt-4 text-sm text-secondary">{error}</p>}
        <p className="mt-8 font-mono text-xs text-muted-foreground">
          Accounts are created by an administrator. This area is not linked from the public site.
        </p>
      </div>
    </div>
  );
}
