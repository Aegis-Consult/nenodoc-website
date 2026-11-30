import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { listInquiries } from "@/lib/inquiries.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
export const Route = createFileRoute("/inquiries")({
  head: () => ({
    meta: [
      { title: "Private inquiries — Nenodoc" },
      { name: "description", content: "Private Aegis Consult demo inquiry inbox." },
      { property: "og:title", content: "Private inquiries — Nenodoc" },
      { property: "og:description", content: "Authorized Aegis Consult access only." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: Inquiries,
});
function Inquiries() {
  const queryClient = useQueryClient();
  const [signed, setSigned] = useState(false);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const fetchList = useServerFn(listInquiries);
  const result = useQuery({
    queryKey: ["private-inquiries"],
    queryFn: () => fetchList(),
    enabled: signed,
    retry: false,
  });
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setSigned(!!data.user));
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setSigned(!!session));
    return () => data.subscription.unsubscribe();
  }, []);
  async function login() {
    setBusy(true);
    setNotice("");
    try {
      if (sent) {
        const { error } = await supabase.auth.verifyOtp({ email, token: code, type: "email" });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signInWithOtp({ email });
        if (error) throw error;
        setSent(true);
        setNotice("Check your email for a sign-in code or link.");
      }
    } catch {
      setNotice("Unable to sign in. Check your details and try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="site-container py-16">
      <p className="eyebrow">Aegis Consult · Private</p>
      <h1 className="mt-4 text-4xl font-bold">Demo inquiries</h1>
      {!signed ? (
        <form
          className="mt-8 max-w-md space-y-5"
          onSubmit={(e) => {
            e.preventDefault();
            void login();
          }}
        >
          <label className="block">
            Work email
            <Input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-2 h-12"
            />
          </label>
          {sent && (
            <label className="block">
              Sign-in code
              <Input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="mt-2 h-12"
                autoComplete="one-time-code"
              />
            </label>
          )}
          <Button disabled={busy}>
            {busy ? "Please wait…" : sent ? "Verify code" : "Email sign-in code"}
          </Button>
          <p role="status">{notice}</p>
        </form>
      ) : (
        <>
          <div className="my-8 flex gap-4">
            <Button variant="outline" onClick={() => void result.refetch()}>
              Refresh
            </Button>
            <Button
              variant="outline"
              onClick={async () => {
                await supabase.auth.signOut();
                queryClient.removeQueries({ queryKey: ["private-inquiries"] });
                setSigned(false);
              }}
            >
              Sign out
            </Button>
          </div>
          {result.isLoading && <p>Loading inquiries…</p>}
          {result.error && <p role="alert">{result.error.message}</p>}
          {result.data?.length === 0 && <p>No inquiries yet.</p>}
          <div className="divide-y divide-border">
            {result.data?.map((item) => (
              <article key={item.id} className="py-8">
                <p className="eyebrow">
                  {new Date(item.created_at).toLocaleString()} · {item.interest}
                </p>
                <h2 className="mt-3 text-2xl font-bold">{item.name}</h2>
                <p>
                  {item.institution}
                  {item.role && ` · ${item.role}`}
                </p>
                <a
                  className="inline-flex min-h-11 items-center text-primary underline"
                  href={`mailto:${item.email}`}
                >
                  {item.email}
                </a>
                <p className="max-w-3xl whitespace-pre-wrap break-words">
                  {item.message || "No additional message."}
                </p>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
