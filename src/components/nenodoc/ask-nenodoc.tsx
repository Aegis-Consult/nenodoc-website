import { useEffect, useRef, useState, type FormEvent } from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NMark } from "./brand";

export const askQuestions = ["What does Nenodoc do?", "How was it created?", "How do we get it?", "Does a file leave our system?"];
export const ASK_EVENT = "nenodoc-ask";
const allowed = ["Product", "Modules", "Trust", "Company", "Work"];

export function askNenodoc(question: string) {
  window.dispatchEvent(new CustomEvent(ASK_EVENT, { detail: question }));
  document.getElementById("live-answer")?.scrollIntoView({ behavior: "smooth", block: "center" });
}

export function AskNenodocBody({ compact, pending, onPendingDone }: { compact: boolean; pending: string | null; onPendingDone: () => void }) {
  const [query, setQuery] = useState("");
  const [phase, setPhase] = useState<"idle" | "opening" | "streaming" | "done" | "error">("idle");
  const [sources, setSources] = useState<string[]>([]);
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState("");
  const abort = useRef<AbortController | null>(null);
  useEffect(() => () => abort.current?.abort(), []);

  const ask = async (question: string) => {
    const q = question.trim();
    if (!q) return;
    setQuery(q);
    abort.current?.abort();
    const controller = new AbortController();
    abort.current = controller;
    setPhase("opening"); setSources([]); setAnswer(""); setError("");
    try {
      const res = await fetch("/api/ask", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question: q }), signal: controller.signal });
      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => ({}));
        throw new Error(res.status === 429 ? "Too many questions right now. Please try again in a moment." : res.status === 402 ? "The public assistant is paused. Please try again later." : data.error || "The assistant could not answer just now.");
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let text = "";
      let headerParsed = false;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        text += decoder.decode(value, { stream: true });
        if (!headerParsed) {
          const nl = text.indexOf("\n");
          if (nl === -1) continue;
          const first = text.slice(0, nl);
          const names = first.replace(/^SOURCES:\s*/i, "").split(",").map((s) => s.trim()).filter((s) => allowed.includes(s));
          setSources(names.length ? names : ["Product"]);
          text = /^SOURCES:/i.test(first) ? text.slice(nl + 1) : text;
          headerParsed = true;
          setPhase("streaming");
        }
        setAnswer(text.replace(/\*\*/g, "").trimStart());
      }
      if (!headerParsed) { setSources(["Product"]); setAnswer(text.replace(/^SOURCES:.*$/im, "").trim()); }
      setPhase("done");
    } catch (e) {
      if (controller.signal.aborted) return;
      setError(e instanceof Error ? e.message : "The assistant could not answer just now.");
      setPhase("error");
    }
  };

  useEffect(() => {
    if (pending) { void ask(pending); onPendingDone(); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pending]);

  const submit = (event: FormEvent) => { event.preventDefault(); void ask(query); };
  const paragraphs = answer.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean).slice(0, 2);
  const size = compact ? "text-base md:text-lg" : "text-lg md:text-2xl";

  return <>
    <div className="flex gap-2 overflow-x-auto pb-2">{askQuestions.map((q) => <Button variant="ghost" type="button" key={q} onClick={() => void ask(q)} className={`min-h-11 shrink-0 rounded-full border px-3 text-xs font-bold ${query === q ? "border-primary bg-primary text-primary-foreground" : "border-primary/15 bg-background text-muted-foreground lg:hover:border-primary/40"}`}>{q}</Button>)}</div>
    <form onSubmit={submit} className="mt-5 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-md border border-primary/15 bg-background p-3"><input value={query} onChange={(e) => setQuery(e.target.value)} maxLength={500} placeholder="Ask about Nenodoc" aria-label="Ask Nenodoc" className="min-h-11 min-w-0 bg-transparent text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring" /><Button type="submit" size="icon" disabled={phase === "opening" || phase === "streaming"} className="shrink-0 bg-primary text-primary-foreground lg:hover:bg-primary/90" aria-label="Ask"><Send /></Button></form>
    <p className="mt-2 font-mono text-[10px] uppercase text-muted-foreground">About Nenodoc — not your files.</p>
    <div className="mt-6 min-h-32" aria-live="polite">
      {phase === "idle" && <p className="font-serif text-lg text-muted-foreground">Pick a question, or type your own about Nenodoc.</p>}
      {phase === "opening" && <p className="font-serif text-xl text-primary">Opening the public pages.</p>}
      {phase === "error" && <p className="font-serif text-lg text-secondary">{error}</p>}
      {(phase === "streaming" || phase === "done") && <>
        <div className="flex flex-wrap gap-2">{sources.map((s, i) => <span key={s} className="animate-in fade-in-0 slide-in-from-bottom-1 duration-200 inline-flex min-h-9 items-center gap-2 rounded-md border border-primary/15 bg-background px-3 font-mono text-[10px] text-primary" style={{ animationDelay: `${i * 50}ms` }}><NMark className="size-4" />{s} · public page</span>)}</div>
        {paragraphs.map((p, i) => <p key={i} className={`mt-4 font-serif leading-relaxed text-foreground ${size}`}>{p}</p>)}
      </>}
    </div>
  </>;
}
