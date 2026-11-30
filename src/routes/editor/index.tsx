import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { AdminShell } from "@/components/nenodoc/admin-shell";
import { listPages } from "@/lib/cms.functions";

export const Route = createFileRoute("/editor/")({
  head: () => ({
    meta: [
      { title: "Editor · Nenodoc administration" },
      { name: "robots", content: "noindex, nofollow" },
      { name: "description", content: "Edit Nenodoc site copy. Saving creates a proposal." },
      { property: "og:title", content: "Nenodoc editor" },
      { property: "og:description", content: "Edit site copy." },
    ],
  }),
  component: EditorHome,
});

function EditorHome() {
  const fetchPages = useServerFn(listPages);
  const { data } = useQuery({ queryKey: ["cms-pages"], queryFn: () => fetchPages(), retry: false });
  return (
    <AdminShell title="Editor">
      <p className="max-w-xl text-sm text-muted-foreground">
        Choose a page. Saving a field stores it as Proposed. An approver puts it live.
      </p>
      <ul className="mt-8 divide-y divide-primary/15 border-y border-primary/15">
        {(data ?? [])
          .filter((page) => !page.archived)
          .map((page) => (
            <li key={page.slug}>
              <Link
                to="/editor/$pageSlug"
                params={{ pageSlug: page.slug }}
                className="flex min-h-14 items-center justify-between gap-4 py-3 lg:hover:text-primary"
              >
                <span className="font-bold">{page.title}</span>
                <span className="font-mono text-xs text-muted-foreground">
                  /{page.slug === "index" ? "" : page.slug}
                </span>
              </Link>
            </li>
          ))}
      </ul>
    </AdminShell>
  );
}
