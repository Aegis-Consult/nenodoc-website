import { createFileRoute, Link } from "@tanstack/react-router";
import { canonicalLink, ogUrl } from "@/lib/seo";
import { Button } from "@/components/ui/button";
import { ProductPanel } from "@/components/nenodoc/product-panel";
import { GreenClose, PageIntro } from "@/components/nenodoc/site-shell";
export const Route = createFileRoute("/modules")({
  head: () => ({
    meta: [
      { title: "Modules — Nenodoc" },
      {
        name: "description",
        content:
          "Core, correspondence, agreements, compliance, lexicon, services and intelligence on one governed core.",
      },
      { property: "og:title", content: "Core · Modules · Intelligence — Nenodoc" },
      {
        property: "og:description",
        content: "The same governed core, applied where records drive decisions.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      ogUrl("/modules"),
    ],
    links: [canonicalLink("/modules")],
  }),
  component: Modules,
});
type Item = {
  id: string;
  title: string;
  job: string;
  bullets?: string[];
  sides?: [string, string][];
  q?: string;
  ids: string[];
  badge?: string;
  footer?: string;
};
const items: Item[] = [
  {
    id: "core",
    title: "Core",
    job: "One governed collection across handwriting, scans, radio, TV and today’s files.",
    bullets: [
      "Old files and today’s files on the same Core",
      "Search mixed English and French",
      "Page- and timestamp-level evidence",
    ],
    q: "What did we last say on this file, and what is still pending before the meeting?",
    ids: ["meeting"],
  },
  {
    id: "correspondence",
    title: "Correspondence",
    job: "Every incoming and outgoing letter numbered, assigned and traced.",
    bullets: [
      "Registered the day it arrives",
      "An owner on every letter",
      "Delays visible before they become problems",
    ],
    q: "Who owns the incoming letter of 12 March, and is the delay past due?",
    ids: ["letter"],
  },
  {
    id: "agreements",
    title: "Agreements",
    job: "Dates, owners and signatures across the agreement register.",
    bullets: [
      "Renewal and lapse dates in one view",
      "A named owner for every agreement",
      "Unsigned addenda flagged",
    ],
    q: "Which agreements lapse in the next six months, and who owns them?",
    ids: ["agreements"],
  },
  {
    id: "compliance",
    title: "Compliance & regulation",
    badge: "In development",
    job: "The rules around a file, for both sides of the counter.",
    sides: [
      [
        "Applicant",
        "What is required, how many bodies are involved, which approvals are needed, and what to fix before submitting. Guidance also works when the counter is closed.",
      ],
      [
        "Officer",
        "Pre-analyse the submitted file: flag missing items with the cited article, summarise, propose the next step. The officer reviews and decides.",
      ],
    ],
    ids: ["filing", "desk", "rules"],
    footer: "Proposed for an officer. Sources attached. Not a permit.",
  },
  {
    id: "lexicon",
    title: "Lexicon",
    job: "Institution-controlled bilingual terms. No outside vocabularies imported.",
    bullets: [
      "English and French term pairs defined by the institution",
      "Abbreviations and synonyms resolved at search time",
      "Definitions stay inside the tenant",
    ],
    q: "What is the approved term for this abbreviation?",
    ids: ["lexicon"],
  },
  {
    id: "services",
    title: "Services",
    job: "Dashboards and other systems read the same governed knowledge layer.",
    bullets: [
      "Indicators drawn from source records",
      "Cited passages in structured output",
      "Tenant data stays inside the tenant",
    ],
    q: "Which open files have no signed agreement attached?",
    ids: ["services"],
  },
  {
    id: "intelligence",
    title: "Intelligence",
    job: "Extract, Answer, Synthesize, Prepare, Brief.",
    bullets: [
      "Extract facts from mixed records",
      "Answer with cited evidence",
      "Synthesize across past and present",
      "Prepare submissions with approval trails",
      "Brief decision-makers with sources attached",
      "Called through an API so existing systems do not have to be replaced",
    ],
    q: "Prepare a brief with sources for this file.",
    ids: ["extract", "answer", "synthesize", "prepare"],
  },
  {
    id: "dashboard",
    title: "Dashboard",
    job: "See a collection as the institution measures it.",
    bullets: [
      "Metrics you define (active, expiring, expired, by sector, by counterpart, by owner)",
      "Chart library and a visual builder for the department",
      "Works on agreements and on any other collection",
      "Present mode for a meeting",
    ],
    q: "Which agreements expire in the next six months, by sector, and who owns them?",
    ids: ["dashboard"],
  },
  {
    id: "reports",
    title: "Reports",
    job: "One file for the head, built from many desks.",
    bullets: [
      "Repository of submitted sections",
      "Converge and merge from field teams",
      "One narrative, sources still visible",
      "Officer or cabinet approves before it leaves",
    ],
    q: "Compile the field notes on this matter into one report for the head, and list what is still missing.",
    ids: ["reports"],
  },
  {
    id: "pipeline",
    title: "Pipeline",
    job: "A case with an owner and a stage.",
    bullets: [
      "Received, reviewed, prepared, approved",
      "An owner at every stage",
      "On the record, audited",
    ],
    ids: ["letter"],
  },
];
function Modules() {
  return (
    <>
      <PageIntro
        page="modules"
        eyebrow="Core · Modules · Intelligence"
        title="The same core, applied where records drive decisions."
        body="Choose a workflow. The underlying discipline stays the same: read the record, cite the source, require approval."
      />
      <section className="site-container pb-24">
        <div className="sticky top-18 z-30 -mx-4 flex gap-2 overflow-x-auto border-y border-primary/15 bg-background px-4 py-3 lg:hidden">
          {items.map((x) => (
            <a
              href={`#${x.id}`}
              className="flex min-h-11 shrink-0 items-center rounded-full border border-primary/20 px-3 text-xs font-bold"
              key={x.id}
            >
              {x.title.split(" ")[0]}
            </a>
          ))}
        </div>
        <div className="grid gap-14 lg:grid-cols-[16rem_1fr]">
          <aside className="sticky top-28 hidden h-fit border-l border-primary/20 lg:block">
            {items.map((x, i) => (
              <a
                href={`#${x.id}`}
                className="block border-b border-primary/15 px-5 py-4 text-sm font-bold lg:hover:bg-primary lg:hover:text-primary-foreground"
                key={x.id}
              >
                <span className="mr-3 font-mono text-[10px] text-secondary">
                  {String(i + 1).padStart(2, "0")}
                </span>
                {x.title}
              </a>
            ))}
          </aside>
          <div>
            {items.map((x, i) => (
              <article
                id={x.id}
                key={x.id}
                className="scroll-mt-36 border-b border-primary/20 py-16 first:pt-0 lg:scroll-mt-28"
              >
                <div className="flex flex-wrap items-center gap-4">
                  <p className="eyebrow">Module {String(i + 1).padStart(2, "0")}</p>
                  {x.badge && (
                    <span className="rounded-full bg-secondary/10 px-3 py-1 font-mono text-[10px] font-bold uppercase text-secondary">
                      {x.badge}
                    </span>
                  )}
                </div>
                <h2 className="mt-5 max-w-2xl text-4xl font-bold">{x.title}</h2>
                <p className="mt-4 max-w-xl text-lg text-muted-foreground">{x.job}</p>
                <div className="mt-9 grid gap-10 xl:grid-cols-[.7fr_1.3fr]">
                  <div>
                    {x.sides ? (
                      <div className="grid gap-px bg-primary/20 sm:grid-cols-2">
                        {x.sides.map(([t, b]) => (
                          <div className="bg-background p-5" key={t}>
                            <h3 className="font-bold">{t}</h3>
                            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                              {b}
                            </p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <ul className="divide-y divide-primary/15 border-y border-primary/15">
                        {x.bullets?.map((b) => (
                          <li key={b} className="py-4 text-sm">
                            → &nbsp;{b}
                          </li>
                        ))}
                      </ul>
                    )}
                    {x.q && (
                      <>
                        <p className="mt-6 font-mono text-xs text-primary">Sample question</p>
                        <p className="mt-2 font-serif text-xl">“{x.q}”</p>
                      </>
                    )}
                    <Button asChild variant="outline" className="mt-7">
                      <Link to="/demo">See it on your records</Link>
                    </Button>
                  </div>
                  <ProductPanel
                    compact
                    initial={0}
                    ids={x.ids}
                    footer={x.footer}
                    footerCta={!x.footer}
                  />
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
      <GreenClose />
    </>
  );
}
