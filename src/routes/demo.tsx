import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { submitInfoRequest } from "@/lib/inquiries.functions";
import { demoCopy } from "@/lib/demo-copy";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { NMark } from "@/components/nenodoc/brand";

/** Real Calendly event link — swap "your-name" for the actual Calendly username when known. */
const CALENDLY_EVENT_URL = "https://calendly.com/your-name/nenodoc-demo";
// Ready only when the link points at a real event (no placeholder account name).
const calendlyReady = /^https:\/\/calendly\.com\/(?!your-name)[^\s]+\/nenodoc-demo\/?$/.test(CALENDLY_EVENT_URL);

export const Route = createFileRoute("/demo")({
  head: () => ({ meta: [{ title: "Book a demo — Nenodoc" }, { name: "description", content: "Thirty minutes. We use a public example, not your files." }, { property: "og:title", content: "Book a demo — Nenodoc" }, { property: "og:description", content: "Thirty minutes. We use a public example, not your files." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Demo,
});

function CalendlyInline() {
  const [booked, setBooked] = useState(false);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    const s = document.createElement("script");
    s.src = "https://assets.calendly.com/assets/external/widget.js"; s.async = true;
    document.body.appendChild(s);
    // The fallback line stays until Calendly actually mounts its iframe.
    const poll = setInterval(() => {
      if (document.querySelector(".calendly-inline-widget iframe")) { setLoaded(true); clearInterval(poll); }
    }, 500);
    const stop = setTimeout(() => clearInterval(poll), 15000);
    const onMsg = (e: MessageEvent) => { if (e.origin === "https://calendly.com" && e.data?.event === "calendly.event_scheduled") setBooked(true); };
    window.addEventListener("message", onMsg);
    return () => { window.removeEventListener("message", onMsg); clearInterval(poll); clearTimeout(stop); s.remove(); };
  }, []);
  return <>
    <div className="calendly-inline-widget min-h-[44rem] w-full" data-url={`${CALENDLY_EVENT_URL}?hide_gdpr_banner=1`} />
    {!loaded && <p className="text-lg">Booking opens shortly. Use the form below.</p>}
    {booked && <p role="status" className="mt-4 font-bold text-primary">The time is held. A note is on its way.</p>}
  </>;
}

function Demo() {
  const send = useServerFn(submitInfoRequest);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [requestId, setRequestId] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const v = (k: string) => String(f.get(k) || "").trim();
    const next: Record<string, string> = {};
    for (const k of ["name", "institution", "email", "need"]) if (!v(k)) next[k] = demoCopy.validation.required;
    if (v("email") && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v("email"))) next["email"] = demoCopy.validation.email;
    setErrors(next);
    if (Object.keys(next).length || sending) return;
    setSending(true);
    const id = requestId || crypto.randomUUID(); setRequestId(id);
    try {
      const r = await send({ data: { id, name: v("name"), institution: v("institution"), email: v("email"), need: v("need"), website: String(f.get("website") || "") } });
      if (r.ok) { setDone(true); setRequestId(""); } else setErrors({ submit: (demoCopy.validation as Record<string, string>)[r.errorCode] ?? demoCopy.validation.save_error });
    } catch { setErrors({ submit: demoCopy.validation.send_error }); } finally { setSending(false); }
  }
  return (
    <section className="site-container py-12 lg:py-24">
      <p className="eyebrow">Demo</p>
      <h1 className="mt-5 text-5xl font-bold leading-none md:text-6xl lg:text-[4rem]">Book a demo.</h1>
      <p className="mt-6 max-w-xl text-xl leading-relaxed text-muted-foreground">Thirty minutes. We use a public example, not your files.</p>

      <div className="mt-12 border border-primary/20 bg-card p-6 md:p-10">
        {calendlyReady ? <CalendlyInline /> : <p className="text-lg">Booking opens shortly. Use the form below.</p>}
      </div>

      <div id="request" className="mt-16 scroll-mt-24 border border-primary/20 bg-card p-6 shadow-panel md:p-10">
        <h2 className="text-3xl font-bold">Request information</h2>
        {done ? (
          <div className="mt-8 flex items-center gap-4" role="status"><NMark className="size-8" /><p className="text-lg font-bold">Received. We reply to the work address.</p></div>
        ) : (
          <form onSubmit={submit} noValidate className="mt-8 grid gap-6 lg:grid-cols-2">
            {([["name", "Name"], ["institution", "Institution"], ["email", "Work email"]] as const).map(([id, label]) => (
              <div key={id}><Label htmlFor={id}>{label} *</Label><Input id={id} name={id} type={id === "email" ? "email" : "text"} aria-invalid={!!errors[id]} className="mt-2 h-12" /><p className="mt-1 min-h-4 text-xs text-secondary">{errors[id]}</p></div>
            ))}
            <div className="lg:col-span-2"><Label htmlFor="need">What you need *</Label><Textarea id="need" name="need" maxLength={500} aria-invalid={!!errors["need"]} className="mt-2 min-h-24" /><p className="mt-1 min-h-4 text-xs text-secondary">{errors["need"]}</p></div>
            <div className="lg:col-span-2"><input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" /><p role="alert" className="mb-3 text-sm text-secondary">{errors["submit"]}</p><Button disabled={sending} type="submit" size="lg">{sending ? "Sending…" : "Send request"}</Button></div>
          </form>
        )}
      </div>
    </section>
  );
}
