import { Link } from "@tanstack/react-router";
const greenLogo = { url: "/nenodoc-logo-green.png" };
const whiteLogo = { url: "/nenodoc-logo-white.png" };
const appIcon = { url: "/nenodoc-app-icon.png" };

export function Logo({
  inverse = false,
  className = "",
}: {
  inverse?: boolean;
  className?: string;
}) {
  return (
    <img
      src={(inverse ? whiteLogo : greenLogo).url}
      alt="Nenodoc"
      className={`h-9 w-auto object-contain ${className}`}
    />
  );
}
export function NMark({ className = "" }: { className?: string }) {
  return (
    <img
      src={appIcon.url}
      alt=""
      aria-hidden="true"
      className={`size-5 object-contain ${className}`}
    />
  );
}
export function ArrowLink({
  to,
  children,
  inverse = false,
}: {
  to: "/demo" | "/product" | "/modules" | "/work" | "/trust" | "/company";
  children: React.ReactNode;
  inverse?: boolean;
}) {
  return (
    <Link
      to={to}
      className={`group inline-flex min-h-11 items-center gap-3 text-sm font-bold ${inverse ? "text-primary-foreground" : "text-primary"}`}
    >
      {children}
      <span aria-hidden="true" className="transition-transform lg:group-hover:translate-x-1">
        ↗
      </span>
    </Link>
  );
}
