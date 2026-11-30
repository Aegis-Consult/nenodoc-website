import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NMark } from "./brand";

export const askQuestions = [
  "What does Nenodoc do?",
  "How was it created?",
  "How do we get it?",
  "Does a file leave our system?",
];
export const ASK_EVENT = "nenodoc-ask";
const sourceLinks: Record<string, "/product" | "/modules" | "/trust" | "/company" | "/work"> = {
  Product: "/product",
  Modules: "/modules",
  Trust: "/trust",
  Company: "/company",
  Work: "/work",
};

export function askNenodoc(question: string) {
  window.dispatchEvent(new CustomEvent(ASK_EVENT, { detail: question }));
  document.getElementById("live-answer")?.scrollIntoView({ behavior: "smooth", block: "center" });
}

export function AskNenodocBody({
  compact,
  pending,
  onPendingDone,
}: {
  compact: boolean;
  pending: string | null;
  onPendingDone: () => void;
}) {
  const [query, setQuery] = useState("");
  const [phase, setPhase] = useState<"idle" | "opening" | "streaming" | "done" | "error">("idle");
  const [sources, setSources] = useState<string[]>([]);
  const [answer, setAnswer] = useState("");
  const abort = useRef<AbortController | null>(null);
  useEffect(() => () => abort.current?.abort(), []);

  const ask = async (question: string) => {
    const q = question.trim();
    if (!q) return;
    setQuery(q);
    abort.current?.abort();
    const controller = new AbortController();
    abort.current = controller;
    setPhase("opening");
    setSources([]);
    setAnswer("");
    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q }),
        signal: controller.signal,
      });
      if (!res.ok || !res.body) throw new Error("failed");
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let text = "";
      let finished = false;
      while (!finished) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        let split;
        while ((split = buffer.indexOf("\n\n")) !== -1) {
          const raw = buffer.slice(0, split);
          buffer = buffer.slice(split + 2);
          const event = /^event: (.*)$/m.exec(raw)?.[1];
          const data = JSON.parse(/^data: (.*)$/m.exec(raw)?.[1] ?? "null");
          if (event === "sources") {
            setSources(data);
            setPhase("streaming");
          } else if (event === "delta") {
            text += data;
            setAnswer(text);
          } else if (event === "error") throw new Error("failed");
          else if (event === "done") finished = true;
        }
      }
      if (!finished) throw new Error("failed");
      setPhase("done");
    } catch {
      if (controller.signal.aborted) return;
      setSources([]);
      setAnswer("");
      setPhase("error");
    }
  };

  useEffect(() => {
    if (pending) {
      void ask(pending);
      onPendingDone();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pending]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    void ask(query);
  };
  const paragraphs = answer
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
    .slice(0, 2);
  const size = compact ? "text-base md:text-lg" : "text-lg md:text-2xl";

  return (
    <>
      <div className="flex gap-2 overflow-x-auto pb-2">
        {askQuestions.map((q) => (
          <Button
            variant="ghost"
            type="button"
            key={q}
            onClick={() => void ask(q)}
            className={`min-h-11 shrink-0 rounded-full border px-3 text-xs font-bold ${query === q ? "border-primary bg-primary text-primary-foreground" : "border-primary/15 bg-background text-muted-foreground lg:hover:border-primary/40"}`}
          >
            {q}
          </Button>
        ))}
      </div>
      <form
        onSubmit={submit}
        className="mt-5 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-md border border-primary/15 bg-background p-3"
      >
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          maxLength={500}
          placeholder="Ask about Nenodoc"
          aria-label="Ask Nenodoc"
          className="min-h-11 min-w-0 bg-transparent text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        <Button
          type="submit"
          size="icon"
          disabled={phase === "opening" || phase === "streaming"}
          className="shrink-0 bg-primary text-primary-foreground lg:hover:bg-primary/90"
          aria-label="Ask"
        >
          <Send />
        </Button>
      </form>
      <p className="mt-2 font-mono text-[10px] uppercase text-muted-foreground">
        About Nenodoc — not your files.
      </p>
      <div className="mt-6 min-h-32" aria-live="polite">
        {phase === "idle" && (
          <p className="font-serif text-lg text-muted-foreground">
            Pick a question, or type your own about Nenodoc.
          </p>
        )}
        {phase === "opening" && (
          <p className="font-serif text-xl text-primary">Opening the public pages.</p>
        )}
        {phase === "error" && (
          <p className="font-serif text-lg text-foreground">
            Try a chip, or{" "}
            <Link
              to="/demo"
              className="text-primary underline decoration-secondary underline-offset-4"
            >
              book a demo
            </Link>
            .
          </p>
        )}
        {(phase === "streaming" || phase === "done") && (
          <>
            <div className="flex flex-wrap gap-2">
              {sources.map((s, i) => (
                <Link
                  key={s}
                  to={sourceLinks[s] ?? "/product"}
                  className="animate-in fade-in-0 slide-in-from-bottom-1 duration-200 inline-flex min-h-11 items-center gap-2 rounded-md border border-primary/15 bg-background px-3 font-mono text-[10px] text-primary focus-visible:ring-2 focus-visible:ring-ring lg:hover:border-primary/40"
                  style={{ animationDelay: `${i * 50}ms` }}
                >
                  <NMark className="size-4" />
                  {s}
                </Link>
              ))}
            </div>
            {paragraphs.map((p, i) => (
              <p key={i} className={`mt-4 font-serif leading-relaxed text-foreground ${size}`}>
                {p}
              </p>
            ))}
          </>
        )}
      </div>
    </>
  );
}
