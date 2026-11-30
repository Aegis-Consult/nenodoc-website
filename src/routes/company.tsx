import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { GreenClose, PageIntro } from "@/components/nenodoc/site-shell";
import { useCopy } from "@/lib/cms-content";
import { canonicalLink, ogUrl } from "@/lib/seo";
export const Route = createFileRoute("/company")({
  head: () => ({
    meta: [
      { title: "Company — Nenodoc" },
      {
        name: "description",
        content: "Nenodoc is a product of Aegis Consult Ltd in Kigali, Rwanda.",
      },
      { property: "og:title", content: "Aegis Consult Ltd — Nenodoc" },
      {
        property: "og:description",
        content: "Fifteen years capturing institutional memory showed what was missing.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      ogUrl("/company"),
    ],
    links: [canonicalLink("/company")],
  }),
  component: Company,
});
function Company() {
  const origin = useCopy(
    "company.origin.body",
    "Fifteen years capturing institutional memory. Nenodoc launched in 2025 — the same work, now a product.",
  );
  const heading = useCopy("company.origin.heading", "Built from the work, not beside it.");
  const body1 = useCopy(
    "company.origin.body_1",
    "Aegis Consult has worked where records carry institutional decisions, public memory and operational accountability. That work made the gap visible: digitisation could preserve a record, but institutions still needed a governed way to ask across old and new knowledge together.",
  );
  const body2 = useCopy(
    "company.origin.body_2",
    "Nenodoc is that layer—developed in Kigali for organisations that need useful answers without giving up sovereignty or human judgement.",
  );
  const figure = useCopy("company.origin.figure", "15+");
  const figureLabel = useCopy("company.origin.figure_label", "years of practice");
  const cta = useCopy("company.origin.cta", "See it on your records");
  return (
    <>
      <PageIntro
        page="company"
        eyebrow="Company · Kigali, Rwanda"
        title="Nenodoc is a product of Aegis Consult Ltd."
        body="Fifteen years capturing institutional memory showed what was missing: one layer across past and present."
      />
      <div className="site-container pt-8">
        <p className="font-serif text-lg text-muted-foreground md:text-xl">{origin}</p>
      </div>
      <section className="border-y border-primary/15">
        <div className="site-container grid md:grid-cols-[.7fr_1.3fr]">
          <div className="py-14 md:border-r md:border-primary/15 md:pr-12">
            <span className="font-serif text-8xl text-primary">{figure}</span>
            <p className="mt-2 font-mono text-xs uppercase text-muted-foreground">{figureLabel}</p>
          </div>
          <div className="py-14 md:pl-12">
            <h2 className="text-3xl font-bold">{heading}</h2>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">{body1}</p>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">{body2}</p>
            <Button asChild className="mt-9">
              <Link to="/demo">{cta}</Link>
            </Button>
          </div>
        </div>
      </section>
      <GreenClose />
    </>
  );
}
