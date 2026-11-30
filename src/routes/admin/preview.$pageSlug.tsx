import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { PREVIEW_KEY, toContentMap } from "@/lib/cms-content";
import { getProposedContent } from "@/lib/cms.functions";

export const Route = createFileRoute("/admin/preview/$pageSlug")({
  head: () => ({
    meta: [
      { title: "Preview · Nenodoc administration" },
      { name: "robots", content: "noindex, nofollow" },
      { name: "description", content: "Preview proposed Nenodoc copy before approval." },
      { property: "og:title", content: "Preview" },
      { property: "og:description", content: "Preview proposed copy before approval." },
    ],
  }),
  component: PreviewPage,
});

function PreviewPage() {
  const { pageSlug } = Route.useParams();
  const fetchProposed = useServerFn(getProposedContent);
  const { data } = useQuery({
    queryKey: ["cms-proposed", pageSlug],
    queryFn: () => fetchProposed({ data: { pageSlug } }),
    retry: false,
  });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!data) return;
    sessionStorage.setItem(PREVIEW_KEY, JSON.stringify(toContentMap(data)));
    setReady(true);
    return () => sessionStorage.removeItem(PREVIEW_KEY);
  }, [data]);

  const path = pageSlug === "index" ? "/" : `/${pageSlug}`;
  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-secondary/40 bg-secondary/10 px-5 py-3">
        <p className="text-sm font-bold">Preview — not live. Approve to publish.</p>
        <div className="flex gap-2">
          <Button asChild variant="ghost" size="sm" className="min-h-11 lg:h-9">
            <Link to="/editor/$pageSlug" params={{ pageSlug }}>
              Back to editor
            </Link>
          </Button>
          <Button asChild variant="outline" size="sm" className="min-h-11 lg:h-9">
            <Link to="/admin/queue">Approval queue</Link>
          </Button>
        </div>
      </div>
      {ready ? (
        <iframe title={`Preview of ${path}`} src={path} className="min-h-[80vh] flex-1 border-0" />
      ) : (
        <p className="p-8 font-mono text-xs text-muted-foreground">Loading preview…</p>
      )}
    </div>
  );
}
