import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { NMark } from "@/components/nenodoc/brand";
import { PageIntro, GreenClose } from "@/components/nenodoc/site-shell";
import { canonicalLink, ogUrl } from "@/lib/seo";
export const Route = createFileRoute("/trust")({
  head: () => ({
    meta: [
      { title: "Trust — Nenodoc" },
      {
        name: "description",
        content: "In-country hosting, cited sources, human approval and a complete audit trail.",
      },
      { property: "og:title", content: "Official answers have consequences — Nenodoc" },
      {
        property: "og:description",
        content:
          "Sovereign document intelligence with human approval and no training on institutional records.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      ogUrl("/trust"),
    ],
    links: [canonicalLink("/trust")],
  }),
  component: Trust,
});
const principles = [
  [
    "In-country by design",
    "Records can stay hosted in Rwanda or entirely inside your own environment. The API does not move official records into a public model. The tenant boundary holds.",
  ],
  ["Human approval", "Nenodoc proposes. An accountable person decides what becomes official."],
  [
    "Cited sources",
    "Every answer stays attached to the page, message or timestamp that supports it.",
  ],
  ["Full audit", "Questions, source use, revisions and approvals remain traceable."],
  ["English + French", "The same records can include both languages—even on the same page."],
  ["No public-model training", "Institutional records are not used to train public models."],
  [
    "Guidance, not a permit",
    "An answer at midnight is guidance. A pre-analysis is a proposal. A permit waits for the officer.",
  ],
];
function Trust() {
  return (
    <>
      <PageIntro
        page="trust"
        eyebrow="Trust · Sovereignty before convenience"
        title="Official answers have consequences."
        body="Nenodoc is designed for institutions where provenance, control and accountability are not optional settings."
      />
      <section className="site-container pb-18">
        <div className="grid border-l border-t border-primary/20 md:grid-cols-2 lg:grid-cols-3">
          {principles.map(([t, b]) => (
            <article
              className="min-h-64 border-b border-r border-primary/20 bg-background p-7"
              key={t}
            >
              <NMark className="size-7" />
              <h2 className="mt-14 text-2xl font-bold">{t}</h2>
              <p className="mt-4 leading-relaxed text-muted-foreground">{b}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="bg-primary text-primary-foreground">
        <div className="site-container py-16">
          <p className="max-w-5xl font-serif text-2xl leading-relaxed md:text-4xl">
            Most tools see only today’s files. Last year’s file sits somewhere else. Nenodoc reads
            both, cites both, and will not answer an official question without a person.
          </p>
          <Button asChild className="mt-9">
            <Link to="/demo">See it on your records</Link>
          </Button>
        </div>
      </section>
      <GreenClose />
    </>
  );
}
