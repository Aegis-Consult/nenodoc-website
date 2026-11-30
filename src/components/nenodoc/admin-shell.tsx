import { Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Logo } from "./brand";
import { getStaffSession, type Role } from "@/lib/cms.functions";

export function useStaff() {
  const fn = useServerFn(getStaffSession);
  const [hasSession, setHasSession] = useState<boolean | null>(null);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setHasSession(!!data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) =>
      setHasSession(!!session),
    );
    return () => sub.subscription.unsubscribe();
  }, []);
  const query = useQuery({
    queryKey: ["cms-staff"],
    queryFn: () => fn(),
    enabled: hasSession === true,
    retry: false,
  });
  return { hasSession, ...query };
}

export const can = (roles: Role[] | undefined, ...allowed: Role[]) =>
  (roles ?? []).some((r) => allowed.includes(r));

export function AdminShell({
  title,
  children,
  require: required,
}: {
  title: string;
  children: ReactNode;
  require?: Role[];
}) {
  const navigate = useNavigate();
  const { hasSession, data, isLoading } = useStaff();
  useEffect(() => {
    if (hasSession === false) void navigate({ to: "/admin/login" });
  }, [hasSession, navigate]);

  const signOut = async () => {
    await supabase.auth.signOut();
    void navigate({ to: "/admin/login" });
  };
  const roles = data?.roles;
  const blocked =
    data && (!data.profile || !data.profile.active || (required && !can(roles, ...required)));

  return (
    <div className="min-h-dvh bg-background">
      <header className="border-b border-primary/15 bg-background">
        <div className="site-container flex h-16 flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <Link to="/" aria-label="Nenodoc home">
              <Logo />
            </Link>
            <span className="eyebrow">Administration</span>
          </div>
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span className="font-mono">{data?.profile?.email ?? ""}</span>
            <Button variant="ghost" size="sm" className="min-h-11 lg:h-9" onClick={signOut}>
              Sign out
            </Button>
          </div>
        </div>
        <nav
          aria-label="Administration"
          className="site-container flex flex-wrap gap-5 pb-3 text-sm font-bold"
        >
          {(
            [
              ["Overview", "/admin"],
              ["Users", "/admin/users"],
              ["Pages", "/admin/pages"],
              ["Approval queue", "/admin/queue"],
              ["Editor", "/editor"],
            ] as const
          ).map(([l, t]) => (
            <Link
              key={t}
              to={t}
              activeOptions={{ exact: t === "/admin" }}
              activeProps={{ className: "text-primary" }}
              className="flex min-h-11 items-center text-foreground/70 lg:min-h-0 lg:hover:text-primary"
            >
              {l}
            </Link>
          ))}
        </nav>
      </header>
      <main className="site-container py-10">
        <h1 className="text-3xl font-bold md:text-4xl">{title}</h1>
        {isLoading || hasSession === null ? (
          <p className="mt-6 font-mono text-xs text-muted-foreground">Loading…</p>
        ) : blocked ? (
          <p className="mt-6 max-w-lg border border-secondary/40 bg-secondary/5 p-5 text-sm">
            This account does not have access to this part of the administration. Ask an
            administrator to adjust your role.
          </p>
        ) : (
          <div className="mt-8">{children}</div>
        )}
      </main>
    </div>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="eyebrow">{label}</span>
      <div className="mt-2">{children}</div>
    </label>
  );
}
