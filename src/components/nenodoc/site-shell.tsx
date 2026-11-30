import { Link } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Logo, NMark } from "./brand";
import { useCopy } from "@/lib/cms-content";

const nav = [
  ["Product", "/product"],
  ["Modules", "/modules"],
  ["Work", "/work"],
  ["Trust", "/trust"],
] as const;
export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [lang, setLang] = useState("EN");
  return (
    <header className="sticky top-0 z-50 border-b border-primary/15 bg-background/95 backdrop-blur-sm">
      <div className="site-container grid h-18 grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-2 md:flex md:justify-between md:gap-5">
        <Link to="/" aria-label="Nenodoc home" className="shrink-0 bg-transparent">
          <Logo />
        </Link>
        <nav aria-label="Primary navigation" className="hidden items-center gap-7 lg:flex">
          {nav.map(([label, to]) => (
            <Link
              key={to}
              to={to}
              activeProps={{ className: "text-primary" }}
              className="text-sm font-bold text-foreground/70 lg:hover:text-primary"
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-4 md:flex">
          <div className="flex items-center text-xs font-bold" aria-label="Language">
            <button
              onClick={() => setLang("EN")}
              className={lang === "EN" ? "text-primary" : "text-muted-foreground"}
            >
              EN
            </button>
            <span className="mx-2 text-border">|</span>
            <button
              onClick={() => setLang("FR")}
              className={lang === "FR" ? "text-primary" : "text-muted-foreground"}
            >
              FR
            </button>
          </div>
          <Button asChild size="lg">
            <Link to="/demo">
              See it on your records <span>↗</span>
            </Link>
          </Button>
        </div>
        <Button asChild size="sm" className="md:hidden">
          <Link to="/demo">See it on your records</Link>
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls="mobile-navigation"
          aria-label={open ? "Close menu" : "Open menu"}
        >
          {open ? (
            <X />
          ) : (
            <>
              <NMark />
              <Menu className="sr-only" />
            </>
          )}
        </Button>
      </div>
      {open && (
        <>
          <button
            className="fixed inset-0 top-18 z-40 bg-foreground/20 md:hidden"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
          />
          <div
            id="mobile-navigation"
            className="fixed inset-x-0 top-18 z-50 max-h-[calc(100dvh-4.5rem)] overflow-y-auto border-b border-primary/15 bg-background px-5 py-5 shadow-panel md:hidden"
          >
            <nav className="flex flex-col gap-1">
              {nav.map(([label, to]) => (
                <Link
                  key={to}
                  to={to}
                  onClick={() => setOpen(false)}
                  className="flex min-h-11 items-center border-b border-primary/10 text-lg font-bold"
                >
                  {label}
                </Link>
              ))}
              <Link
                to="/company"
                onClick={() => setOpen(false)}
                className="flex min-h-11 items-center border-b border-primary/10 text-lg font-bold"
              >
                Company
              </Link>
              <div
                className="mt-4 flex min-h-11 items-center gap-3 text-sm font-bold"
                aria-label="Language"
              >
                <button
                  onClick={() => setLang("EN")}
                  className={`min-h-11 min-w-11 ${lang === "EN" ? "text-primary" : "text-muted-foreground"}`}
                >
                  EN
                </button>
                <span className="text-border">|</span>
                <button
                  onClick={() => setLang("FR")}
                  className={`min-h-11 min-w-11 ${lang === "FR" ? "text-primary" : "text-muted-foreground"}`}
                >
                  FR
                </button>
              </div>
            </nav>
          </div>
        </>
      )}
    </header>
  );
}
export function SiteFooter() {
  return (
    <footer className="bg-foreground text-background">
      <div className="site-container py-14">
        <div className="grid gap-10 border-b border-background/20 pb-12 md:grid-cols-[1.2fr_2fr]">
          <div>
            <Logo inverse />
            <p className="mt-4 font-mono text-xs text-background/60">neno + doc</p>
            <p className="mt-5 max-w-xs text-sm text-background/70">
              A product of Aegis Consult Ltd · Kigali, Rwanda
            </p>
          </div>
          <nav className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
            {[...nav, ["Company", "/company"], ["Demo", "/demo"]].map(([l, t]) => (
              <Link
                key={t}
                to={t as "/product"}
                className="flex min-h-11 items-center font-bold lg:hover:text-secondary"
              >
                {l}
              </Link>
            ))}
            <Link
              to="/demo"
              hash="request"
              className="flex min-h-11 items-center font-bold lg:hover:text-secondary"
            >
              Request information
            </Link>
          </nav>
        </div>
        <div className="flex flex-col gap-3 pt-6 text-xs text-background/55 sm:flex-row sm:items-center sm:justify-between">
          <span>© 2026 Aegis Consult Ltd</span>
          <span>EN &nbsp;|&nbsp; FR</span>
        </div>
      </div>
    </footer>
  );
}
export function PageIntro({
  eyebrow,
  title,
  body,
  page,
}: {
  eyebrow: string;
  title: string;
  body: string;
  page?: string;
}) {
  const key = page ?? "";
  const e = useCopy(`${key}.intro.eyebrow`, eyebrow);
  const t = useCopy(`${key}.intro.heading`, title);
  const b = useCopy(`${key}.intro.body`, body);
  return (
    <section className="site-container pb-18 pt-16 md:pb-24 md:pt-24">
      <p className="eyebrow">{e}</p>
      <h1 className="mt-5 max-w-5xl text-5xl font-bold leading-[.96] md:text-7xl">{t}</h1>
      <p className="mt-7 max-w-2xl text-lg leading-relaxed text-muted-foreground">{b}</p>
    </section>
  );
}
export function GreenClose() {
  return (
    <section className="bg-primary text-primary-foreground">
      <div className="site-container py-18 md:py-24">
        <h2 className="max-w-4xl text-4xl font-bold leading-tight md:text-6xl">
          The memory exists.
          <br />
          Nenodoc puts it to work.
        </h2>
        <div className="mt-10 flex flex-wrap items-center gap-6">
          <Button asChild size="lg">
            <Link to="/demo">
              See it on your records <span>↗</span>
            </Link>
          </Button>
          <p className="max-w-sm text-sm text-primary-foreground/70">
            We show case studies on real institutional data. We do not pitch slides.
          </p>
        </div>
      </div>
    </section>
  );
}
