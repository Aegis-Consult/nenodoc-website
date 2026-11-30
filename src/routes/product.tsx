import { createFileRoute, Link } from "@tanstack/react-router";
import { canonicalLink, ogUrl } from "@/lib/seo";
import { Button } from "@/components/ui/button";
import { GreenClose, PageIntro } from "@/components/nenodoc/site-shell";
export const Route = createFileRoute("/product")({
  head: () => ({
    meta: [
      { title: "Product — Nenodoc" },
      {
        name: "description",
        content:
          "Core, modules and intelligence — from ingest to approved, cited answers and a complete audit log.",
      },
      { property: "og:title", content: "One intelligence layer — Nenodoc" },
      {
        property: "og:description",
        content:
          "Core, modules and intelligence — from ingest to approved, cited answers and a complete audit log.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      ogUrl("/product"),
    ],
    links: [canonicalLink("/product")],
  }),
  component: Product,
});
const flow = [
  ["01", "Ingest", "Old files and today’s files enter the same controlled Core."],
  [
    "02",
    "English and French on the same page",
    "Records mix both languages, often on one scan. Nenodoc reads both and cites the line. Approved terms come from the institution’s lexicon, not a generic dictionary.",
  ],
  [
    "03",
    "Retrieve & reason",
    "Nenodoc finds the relevant record context before forming an answer.",
  ],
  ["04", "Cite", "Every material claim stays connected to its source page, message or timestamp."],
  [
    "05",
    "Human approve",
    "The system proposes. An authorised person approves what becomes official.",
  ],
  ["06", "Audit log", "Questions, evidence, changes and approvals remain traceable."],
];
const layers = [
  [
    "Core",
    "One Core. Archives, scans, handwriting, audio, video — and what arrived this morning. Held together. English and French, including on the same page.",
  ],
  [
    "Modules",
    "Correspondence, agreements, compliance and regulation, lexicon and services—each a workflow on the same records.",
  ],
  [
    "Intelligence",
    "Extract, Answer, Synthesize, Prepare, Brief. Every step keeps its sources visible.",
  ],
];
function Product() {
  return (
    <>
      <PageIntro
        page="product"
        eyebrow="Product · Nenodoc Core"
        title="One intelligence layer."
        body="From the first scan to the final approval, Nenodoc keeps institutional memory connected, cited and accountable."
      />
      <section className="site-container py-18 md:py-24">
        <p className="eyebrow">Three layers</p>
        <h2 className="mt-5 text-4xl font-bold md:text-6xl">Core · Modules · Intelligence</h2>
        <div className="mt-12 grid border-t border-primary/20 md:grid-cols-3">
          {layers.map(([t, b], i) => (
            <div className="border-b border-primary/20 py-8 md:px-7 md:first:pl-0" key={t}>
              <span className="font-mono text-xs text-secondary">0{i + 1}</span>
              <h3 className="mt-3 text-2xl font-bold">{t}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{b}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="border-y border-primary/15">
        <div className="site-container py-16">
          <div className="grid gap-px bg-primary/20 md:grid-cols-2 lg:grid-cols-3">
            {flow.map(([n, t, b]) => (
              <article key={n} className="min-h-64 bg-background p-7">
                <span className="font-mono text-xs text-secondary">{n}</span>
                <h2 className="mt-14 text-2xl font-bold">{t}</h2>
                <p className="mt-4 leading-relaxed text-muted-foreground">{b}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="site-container py-18 md:py-24">
        <p className="eyebrow">Intelligence API</p>
        <h2 className="mt-5 text-4xl font-bold">Called from your systems.</h2>
        <p className="mt-5 max-w-2xl text-lg text-muted-foreground">
          A unified ask–cite–approve interface other systems can call. Your system of record stays
          yours; Nenodoc can sit beside it as an intelligence layer, called through an API.
        </p>
        <ul className="mt-10 divide-y divide-primary/15 border-y border-primary/15 max-w-2xl">
          {[
            "Ask from the tools staff already use",
            "Answer + sources + Proposed/Approved come back through the API",
            "The records stay in the tenant you chose (Aegis cloud, dedicated, or your servers)",
          ].map((l) => (
            <li key={l} className="py-4 text-sm">
              → &nbsp;{l}
            </li>
          ))}
        </ul>
        <p className="mt-8 max-w-2xl border-l-2 border-secondary pl-5 font-serif text-xl">
          We do not take the records away from your system. The layer is invoked. The files stay
          where you keep them.
        </p>
        <p className="mt-6 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Other applications — mail, intranet, registry, loan book — send a question and receive an
          answer with sources and an approval state. On a self-hosted or private deployment, nothing
          is copied out to a public model.
        </p>
      </section>
      <section className="site-container pb-18 md:pb-24">
        <div className="grid gap-px bg-primary/20 md:grid-cols-2">
          <div className="bg-background p-8">
            <h2 className="text-2xl font-bold">Dashboard</h2>
            <p className="mt-4 leading-relaxed text-muted-foreground">
              On any collection. You define the metrics. A library of charts. Saved views. Present
              to leadership without exporting a private file to a slide tool.
            </p>
            <p className="mt-4 text-sm text-muted-foreground">
              The dashboard reads the same records the modules already hold.
            </p>
          </div>
          <div className="bg-background p-8">
            <h2 className="text-2xl font-bold">Reports</h2>
            <p className="mt-4 leading-relaxed text-muted-foreground">
              A single repository. Field teams submit their section. Nenodoc compiles one report for
              the head of the organisation. Sources remain. Proposed, then approved.
            </p>
          </div>
        </div>
      </section>
      <section className="bg-muted">
        <div className="site-container py-18 md:py-24">
          <p className="eyebrow">Compliance & regulation</p>
          <h2 className="mt-5 text-4xl font-bold">Two sides of one desk.</h2>
          <div className="mt-10 grid gap-px bg-primary/20 md:grid-cols-2">
            {[
              [
                "Applicant",
                "What is required, how many bodies are involved, and what to fix before filing. Works when the counter is closed.",
              ],
              [
                "Officer",
                "Pre-analyse the submitted file, flag missing items with the cited article, summarise, recommend. The officer reviews.",
              ],
            ].map(([t, b]) => (
              <div className="bg-background p-8" key={t}>
                <h3 className="text-xl font-bold">{t}</h3>
                <p className="mt-3 leading-relaxed text-muted-foreground">{b}</p>
              </div>
            ))}
          </div>
          <p className="mt-8 font-mono text-xs uppercase text-secondary">
            Does not issue a licence.
          </p>
        </div>
      </section>
      <section className="site-container py-18 md:py-24">
        <p className="eyebrow">Deployment</p>
        <h2 className="mt-5 text-4xl font-bold">Your records. Your boundary.</h2>
        <div className="mt-10 grid border-t border-primary/20 md:grid-cols-3">
          {[
            ["Rwanda-hosted multi-tenant", "A managed environment with data residency in-country."],
            ["Private cloud", "A dedicated deployment aligned to institutional controls."],
            ["Self-hosted", "Nenodoc runs fully inside your own infrastructure."],
          ].map(([t, b]) => (
            <div className="border-b border-primary/20 py-8 md:px-7" key={t}>
              <h3 className="text-xl font-bold">{t}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{b}</p>
            </div>
          ))}
        </div>
        <p className="mt-10 max-w-2xl border-l-2 border-secondary pl-5 font-serif text-xl">
          Built for institutions that cannot send official records out of country.
        </p>
        <Button asChild className="mt-9">
          <Link to="/demo">See it on your records</Link>
        </Button>
      </section>
      <GreenClose />
    </>
  );
}
