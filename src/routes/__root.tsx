import type { ErrorComponentProps } from "@tanstack/react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { ContentProvider, toContentMap } from "@/lib/cms-content";
import { getPublishedContent } from "@/lib/cms.functions";
import { useEffect, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { SiteFooter, SiteHeader } from "@/components/nenodoc/site-shell";
import appCss from "../styles.css?url";
import { OG_IMAGE, SITE_NAME, siteJsonLd } from "@/lib/seo";
import { reportLovableError } from "../lib/lovable-error-reporting";
function NotFoundComponent() {
  return (
    <div className="site-container flex min-h-[70vh] flex-col items-start justify-center">
      <p className="eyebrow">404 · Archive gap</p>
      <h1 className="mt-5 text-5xl font-bold">No neno found on this doc yet.</h1>
      <Button asChild className="mt-8">
        <Link to="/">Return home</Link>
      </Button>
    </div>
  );
}
function ErrorComponent({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  useEffect(() => reportLovableError(error, { boundary: "root" }), [error]);
  return (
    <div className="site-container flex min-h-[70vh] flex-col items-start justify-center">
      <h1 className="text-4xl font-bold">This record did not load.</h1>
      <Button
        className="mt-6"
        onClick={() => {
          router.invalidate();
          reset();
        }}
      >
        Try again
      </Button>
    </div>
  );
}
export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: SITE_NAME },
      { property: "og:image", content: OG_IMAGE },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: "Nenodoc" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: OG_IMAGE },
    ],
    scripts: [{ type: "application/ld+json", children: siteJsonLd }],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500&family=Source+Serif+4:opsz,wght@8..60,400;8..60,600&display=swap",
      },
      { rel: "icon", href: "/favicon-192.png", type: "image/png", sizes: "192x192" },
      { rel: "icon", href: "/favicon.png", type: "image/png", sizes: "64x64" },
      { rel: "apple-touch-icon", href: "/favicon-192.png" },
    ],
  }),
  loader: async () => toContentMap(await getPublishedContent()),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});
function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}
function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const content = Route.useLoaderData();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const internal = pathname.startsWith("/admin") || pathname.startsWith("/editor");
  return (
    <QueryClientProvider client={queryClient}>
      <ContentProvider map={content}>
        {internal ? (
          <Outlet />
        ) : (
          <>
            <SiteHeader />
            <main>
              <Outlet />
            </main>
            <SiteFooter />
          </>
        )}
      </ContentProvider>
    </QueryClientProvider>
  );
}
