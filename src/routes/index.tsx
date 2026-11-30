import { createFileRoute, Link } from "@tanstack/react-router";
import { canonicalLink, ogUrl } from "@/lib/seo";
import { Button } from "@/components/ui/button";
import { ArrowLink, NMark } from "@/components/nenodoc/brand";
import { GreenClose } from "@/components/nenodoc/site-shell";
import { ProductPanel } from "@/components/nenodoc/product-panel";
import { useCopy } from "@/lib/cms-content";
import { askNenodoc, askQuestions } from "@/components/nenodoc/ask-nenodoc";
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Nenodoc — The memory exists." },
      {
        name: "description",
        content:
          "Nenodoc is sovereign document intelligence for institutions: cited answers from your records, with human approval, a full audit trail and in-country hosting.",
      },
      { property: "og:title", content: "Nenodoc — The memory exists." },
      {
        property: "og:description",
        content:
          "Nenodoc is sovereign document intelligence for institutions: cited answers from your records, with human approval, a full audit trail and in-country hosting.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      ogUrl("/"),
    ],
    links: [canonicalLink("/")],
  }),
  component: Home,
});
const modules = [
  ["core", "Records intelligence"],
  ["correspondence", "Correspondence & mail"],
  ["agreements", "Agreements"],
  ["compliance", "Compliance & regulation"],
  ["services", "Services & API"],
] as const;
const changes = [
  ["Find a document", "Hours → seconds, with sources."],
  ["Mail", "Hand to hand → numbered, assigned, traced."],
  ["Before a meeting", "Guesswork → last position and open actions."],
  ["Before filing", "Several counters → cited checklist."],
  [
    "On the desk",
    "Reread the rule on every file → pre-analysis, flags with sources, summary, proposed next step. Officer decides.",
  ],
  ["Midnight answer", "Guidance, not a permit."],
] as const;
function Home() {
  const heroEyebrow = useCopy("index.hero.eyebrow", "Sovereign document intelligence");
  const heroHeading = useCopy("index.hero.heading", "The memory exists.");
  const heroAccent = useCopy("index.hero.heading_accent", "Nenodoc puts it to work.");
  const heroBody = useCopy(
    "index.hero.body",
    "Documents become working memory. Old files and the file that arrived today are asked together.",
  );
  const heroCta = useCopy("index.hero.cta", "See it on your records");
  const heroCtaSecondary = useCopy("index.hero.cta_secondary", "See a live answer ↓");
  const proof: [string, string][] = [
    [useCopy("index.proof.figure_1", "100M+"), useCopy("index.proof.label_1", "pages")],
    [useCopy("index.proof.figure_2", "50,000+"), useCopy("index.proof.label_2", "hours AV")],
    [useCopy("index.proof.figure_3", "15+"), useCopy("index.proof.label_3", "years")],
    [
      useCopy("index.proof.figure_4", "A team on the files"),
      useCopy("index.proof.label_4", "across the work"),
    ],
    [useCopy("index.proof.figure_5", "In-country"), useCopy("index.proof.label_5", "")],
  ];
  const servedHeading = useCopy("index.served.heading", "25M+ records now served in Nenodoc");
  const servedBody = useCopy(
    "index.served.body",
    "Correspondence, agreements, older files and rules. Intelligence runs on that collection.",
  );
  return (
    <>
      <section className="hero-container grid items-center gap-8 py-10 lg:min-h-[calc(100vh-4.5rem)] lg:grid-cols-[minmax(0,.88fr)_minmax(35rem,1.12fr)] lg:gap-12 lg:py-20">
        <div className="min-w-0">
          <p className="eyebrow">{heroEyebrow}</p>
          <h1 className="mt-6 max-w-3xl text-5xl font-bold leading-[.94] md:text-6xl lg:text-[4rem]">
            {heroHeading}
            <br />
            <span className="text-primary">{heroAccent}</span>
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-relaxed text-muted-foreground">{heroBody}</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link to="/demo">
                {heroCta} <span>↗</span>
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <a href="#live-answer">{heroCtaSecondary}</a>
            </Button>
          </div>
        </div>
        <div className="w-full min-w-0 lg:ml-auto lg:max-w-[40rem]">
          <ProductPanel />
        </div>
      </section>
      <section aria-label="Questions about Nenodoc" className="site-container pb-12 md:pb-16">
        <p className="eyebrow">Ask Nenodoc</p>
        <ul className="mt-5 grid border-t border-primary/15 md:grid-cols-2">
          {askQuestions.map((q) => (
            <li key={q} className="border-b border-primary/15">
              <button
                type="button"
                onClick={() => askNenodoc(q)}
                className="flex min-h-14 w-full items-center justify-between gap-4 py-3 text-left font-bold focus-visible:ring-2 focus-visible:ring-ring lg:hover:text-primary md:pr-8"
              >
                {q}
                <span aria-hidden className="text-secondary">
                  →
                </span>
              </button>
            </li>
          ))}
        </ul>
        <p className="mt-3 font-mono text-[10px] uppercase text-muted-foreground">
          Public explanation. Not an official file.
        </p>
      </section>
      <section className="border-y border-primary/15">
        <div className="site-container py-14 md:py-18">
          <p className="eyebrow">One memory</p>
          <h2 className="mt-5 max-w-3xl text-3xl font-bold md:text-5xl">
            Today’s document is next year’s archive.
          </h2>
          <p className="mt-6 max-w-3xl font-serif text-xl leading-relaxed md:text-2xl">
            The letter, the scan, the broadcast and the file in the inbox are one memory. Nenodoc
            holds it from the day it is written.
          </p>
          <p className="mt-5 max-w-3xl text-sm text-muted-foreground">
            Paper that was digitised and files that were born digital sit on the same Core.
          </p>
        </div>
      </section>
      <section aria-label="Nenodoc in figures" className="bg-primary text-primary-foreground">
        <div className="site-container py-8 lg:py-12">
          <div className="grid grid-cols-2 lg:grid-cols-5">
            {proof.map(([figure, label], i) => (
              <div
                className={`flex min-h-36 flex-col items-center justify-center px-4 py-7 text-center ${i % 2 === 1 ? "border-l border-primary-foreground/40" : ""} ${i > 1 ? "border-t border-primary-foreground/40 lg:border-t-0" : ""} ${i > 0 ? "lg:border-l lg:border-primary-foreground/40" : ""} ${i === 4 ? "col-span-2 lg:col-span-1" : ""}`}
                key={i}
              >
                <p className="text-[1.75rem] font-semibold leading-tight lg:text-4xl">{figure}</p>
                {label && (
                  <p className="mt-3 font-mono text-xs text-primary-foreground/75">{label}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="site-container py-12 md:py-16">
        <p className="text-xl font-bold md:text-2xl">{servedHeading}</p>
        <p className="mt-2 max-w-2xl font-serif text-lg text-muted-foreground md:text-xl">
          {servedBody}
        </p>
      </section>
      <section className="site-container pb-18 md:pb-24">
        <p className="eyebrow">Operational proof</p>
        <div className="mt-8 grid border-t border-primary/20 md:grid-cols-2">
          {[
            ["Diplomatic correspondence · EN/FR", "Live"],
            ["Broadcast archive · archivist review", "Live"],
            ["Bank regulatory submissions", "Launched"],
            ["Requirements review", "In development"],
            ["Loan files", "In development"],
            ["Retrieval API", "In development"],
          ].map(([a, b]) => (
            <div className="flex justify-between border-b border-primary/20 py-5 md:px-4" key={a}>
              <span className="font-bold">{a}</span>
              <span className={b === "In development" ? "text-muted-foreground" : "text-secondary"}>
                {b}
              </span>
            </div>
          ))}
        </div>
      </section>
      <section className="bg-muted">
        <div className="site-container py-18 md:py-24">
          <p className="eyebrow">What changes</p>
          <p className="mt-6 max-w-3xl text-lg text-muted-foreground">
            People search folders and inboxes. Mail loses an owner. When someone leaves, the history
            leaves. Notes are handmade. Files arrive incomplete. Officers reread the same rules.
          </p>
          <div className="mt-10 divide-y divide-primary/15 border-y border-primary/15">
            {changes.map(([a, b]) => (
              <div key={a} className="grid gap-2 py-6 md:grid-cols-[16rem_1fr] md:gap-6">
                <span className="text-lg font-bold">{a}</span>
                <p className="font-serif text-xl text-primary md:text-2xl">→ {b}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 space-y-2 text-sm text-muted-foreground">
            <p>
              See the register — a spreadsheet of deadlines → a live dashboard on the same files.
            </p>
            <p>One report for the head — pieces from the field → one cited file, approved.</p>
          </div>
        </div>
      </section>
      <section className="site-container py-18 md:py-24">
        <p className="eyebrow">Core · Modules · Intelligence</p>
        <h2 className="mt-5 text-4xl font-bold md:text-6xl">One core. The work it takes on.</h2>
        <div className="mt-12 grid border-l border-t border-primary/20 md:grid-cols-2 lg:grid-cols-5">
          {modules.map(([hash, x], i) => (
            <Link
              to="/modules"
              hash={hash}
              key={hash}
              className="group min-h-56 border-b border-r border-primary/20 p-6 lg:hover:bg-primary lg:hover:text-primary-foreground"
            >
              <span className="font-mono text-xs text-secondary">0{i + 1}</span>
              <h3 className="mt-14 text-xl font-bold leading-tight">{x}</h3>
              <span className="mt-5 block">↗</span>
            </Link>
          ))}
        </div>
        <div className="bg-primary px-5 py-6 font-mono text-xs text-primary-foreground md:text-center">
          Nenodoc Core · SaaS or self-hosted · old files and today’s files · English & French · API
        </div>
      </section>
      <section className="border-y border-primary/15">
        <div className="site-container grid py-16 md:grid-cols-3 md:divide-x md:divide-primary/15">
          <div className="py-4 md:px-8">
            <span className="font-serif text-5xl">neno</span>
            <p className="mt-2 text-muted-foreground">a word</p>
          </div>
          <div className="py-4 md:px-8">
            <span className="font-serif text-5xl">doc</span>
            <p className="mt-2 text-muted-foreground">the document it was written on</p>
          </div>
          <div className="py-4 md:px-8">
            <span className="font-serif text-5xl text-primary">nenodoc</span>
            <p className="mt-2 text-muted-foreground">keep both, and put them to work</p>
          </div>
        </div>
      </section>
      <section className="site-container py-18 md:py-24">
        <p className="eyebrow">Built from practice</p>
        <h2 className="mt-5 max-w-2xl text-4xl font-bold">
          Designed around the realities of institutional records.
        </h2>
        <div className="mt-12 grid gap-px bg-primary/20 md:grid-cols-2">
          {[
            ["Sensitive records stay in-country.", "Multi-tenant SaaS or fully self-hosted."],
            ["Knowledge lives in old files and new ones at once.", "All of it in one place."],
            [
              "Records mix English and French, often on one page.",
              "English and French, read together, cited line by line.",
            ],
            [
              "A wrong answer on an official record has consequences.",
              "AI proposes. People approve. Every answer cites its source.",
            ],
          ].map(([a, b]) => (
            <div className="bg-background p-7 md:p-9" key={a}>
              <NMark className="size-7" />
              <p className="mt-8 text-lg font-bold">{a}</p>
              <p className="mt-3 font-serif text-xl text-primary">→ {b}</p>
            </div>
          ))}
        </div>
      </section>
      <GreenClose />
    </>
  );
}
