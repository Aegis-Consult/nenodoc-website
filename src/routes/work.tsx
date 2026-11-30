import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { PageIntro, GreenClose } from "@/components/nenodoc/site-shell";
import { useCopy } from "@/lib/cms-content";
import { canonicalLink, ogUrl } from "@/lib/seo";
export const Route = createFileRoute("/work")({
  head: () => ({
    meta: [
      { title: "Work — Nenodoc" },
      { name: "description", content: "Nenodoc case studies built on real institutional data." },
      { property: "og:title", content: "Work on real records — Nenodoc" },
      {
        property: "og:description",
        content: "We release a case only once it works on real institutional data.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      ogUrl("/work"),
    ],
    links: [canonicalLink("/work")],
  }),
  component: Work,
});
const live = [
  [
    "Diplomatic correspondence · EN/FR",
    "Live",
    "Old and current files become one cited, bilingual source of institutional memory, with archivist review.",
  ],
  [
    "Broadcast archive",
    "Live",
    "Historic radio and television can be searched by subject, speaker and moment, with archivist review.",
  ],
  [
    "Bank regulatory submissions",
    "Launched",
    "Evidence for returns is assembled from controlled records with an approval trail.",
  ],
];
const dev = [
  ["Requirements review", "Confirm scope, records and workflows with each institution."],
  ["Loan files", "Read complete credit folders and flag missing evidence."],
  ["Retrieval API", "Serve cited answers to approved systems. Data stays in the tenant."],
];
function Work() {
  const sub = useCopy("work.served.sub", "Product in use since 2025.");
  const servedHeading = useCopy("work.served.heading", "25M+ records now served in Nenodoc");
  const servedBody = useCopy(
    "work.served.body",
    "Correspondence, agreements, older files and rules. Intelligence runs on that collection.",
  );
  return (
    <>
      <PageIntro
        page="work"
        eyebrow="Work · Real institutional data"
        title="We release a case only once it works on real institutional data."
        body="No invented quotes. No anonymous claims. Each case begins with the records and the people accountable for them."
      />
      <section className="site-container pb-24">
        <p className="font-mono text-xs uppercase text-muted-foreground">{sub}</p>
        <div className="mt-8 border-b border-primary/15 pb-10">
          <p className="text-xl font-bold md:text-2xl">{servedHeading}</p>
          <p className="mt-2 max-w-2xl font-serif text-lg text-muted-foreground md:text-xl">
            {servedBody}
          </p>
        </div>
        <div className="mt-10 grid gap-px bg-primary/20 md:grid-cols-3">
          {live.map(([t, s, b], i) => (
            <article key={t} className="bg-background p-7">
              <div className="flex justify-between">
                <span className="font-mono text-xs text-muted-foreground">CASE 0{i + 1}</span>
                <span className="text-xs font-bold text-secondary">● {s}</span>
              </div>
              <h2 className="mt-20 text-2xl font-bold">{t}</h2>
              <p className="mt-4 leading-relaxed text-muted-foreground">{b}</p>
            </article>
          ))}
        </div>
        <ul className="mt-8 divide-y divide-primary/15 border-y border-primary/15">
          {[
            "Agreement registers with live dashboards",
            "Field reports compiled for leadership",
          ].map((l) => (
            <li key={l} className="py-4 text-sm">
              → &nbsp;{l}
            </li>
          ))}
        </ul>
        <h2 className="mt-20 text-3xl font-bold">In development</h2>
        <div className="mt-7 divide-y divide-primary/20 border-y border-primary/20">
          {dev.map(([t, b]) => (
            <div key={t} className="grid gap-3 py-7 md:grid-cols-[1fr_1.4fr]">
              <h3 className="font-bold">{t}</h3>
              <p className="text-muted-foreground">{b}</p>
            </div>
          ))}
        </div>
        <Button asChild className="mt-9">
          <Link to="/demo">See it on your records</Link>
        </Button>
      </section>
      <GreenClose />
    </>
  );
}
