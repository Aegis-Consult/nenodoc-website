import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { AdminShell, Field, can, useStaff } from "@/components/nenodoc/admin-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { addPage, archivePage, listPages, setPagePublished } from "@/lib/cms.functions";

export const Route = createFileRoute("/admin/pages")({
  head: () => ({
    meta: [
      { title: "Pages and sections · Nenodoc administration" },
      { name: "robots", content: "noindex, nofollow" },
      { name: "description", content: "Public routes and their publication state." },
      { property: "og:title", content: "Pages and sections" },
      { property: "og:description", content: "Public routes and their publication state." },
    ],
  }),
  component: PagesAdmin,
});

function PagesAdmin() {
  const { data: staff } = useStaff();
  const isAdmin = can(staff?.roles, "admin");
  const fetchPages = useServerFn(listPages);
  const publish = useServerFn(setPagePublished);
  const create = useServerFn(addPage);
  const archive = useServerFn(archivePage);
  const client = useQueryClient();
  const { data } = useQuery({ queryKey: ["cms-pages"], queryFn: () => fetchPages(), retry: false });
  const [form, setForm] = useState({
    slug: "",
    title: "",
    template: "Standard" as "Standard" | "Modules" | "Article",
  });
  const [message, setMessage] = useState("");
  const invalidate = () => client.invalidateQueries({ queryKey: ["cms-pages"] });
  const publishing = useMutation({
    mutationFn: (input: { slug: string; published: boolean }) => publish({ data: input }),
    onSuccess: invalidate,
  });
  const archiving = useMutation({
    mutationFn: (slug: string) => archive({ data: { slug } }),
    onSuccess: (result) => {
      setMessage(result.error ?? "");
      void invalidate();
    },
  });
  const creating = useMutation({
    mutationFn: () => create({ data: form }),
    onSuccess: (result) => {
      setMessage(result.error || "Page added as a draft.");
      setForm({ slug: "", title: "", template: "Standard" });
      void invalidate();
    },
  });

  return (
    <AdminShell title="Pages and sections">
      <div className="overflow-x-auto border border-primary/20">
        <table className="w-full min-w-[46rem] text-left text-sm">
          <thead className="bg-primary/5">
            <tr>
              {["Page", "Slug", "Template", "Status", "Last approved", ""].map((h) => (
                <th key={h} className="p-3 font-mono text-xs uppercase tracking-wide">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(data ?? [])
              .filter((page) => !page.archived)
              .map((page) => (
                <tr key={page.slug} className="border-t border-primary/15">
                  <td className="p-3 font-bold">{page.title}</td>
                  <td className="p-3 font-mono text-xs">
                    /{page.slug === "index" ? "" : page.slug}
                  </td>
                  <td className="p-3 font-mono text-xs">{page.template}</td>
                  <td className="p-3">
                    {page.published ? (
                      <span className="text-primary">Live</span>
                    ) : (
                      <span className="text-secondary">Draft</span>
                    )}
                  </td>
                  <td className="p-3 font-mono text-xs text-muted-foreground">
                    {page.last_approved_at
                      ? new Date(page.last_approved_at).toLocaleDateString()
                      : "—"}
                  </td>
                  <td className="p-3">
                    <div className="flex flex-wrap gap-2">
                      <Button asChild variant="outline" size="sm" className="min-h-11 lg:h-9">
                        <Link to="/editor/$pageSlug" params={{ pageSlug: page.slug }}>
                          Open in Editor
                        </Link>
                      </Button>
                      <Button asChild variant="ghost" size="sm" className="min-h-11 lg:h-9">
                        <Link to="/admin/preview/$pageSlug" params={{ pageSlug: page.slug }}>
                          Preview
                        </Link>
                      </Button>
                      {isAdmin && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="min-h-11 lg:h-9"
                          onClick={() =>
                            publishing.mutate({ slug: page.slug, published: !page.published })
                          }
                        >
                          {page.published ? "Unpublish" : "Publish"}
                        </Button>
                      )}
                      {isAdmin && !page.protected && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="min-h-11 text-secondary lg:h-9"
                          onClick={() => {
                            if (
                              confirm(
                                `Archive ${page.title}? It stays in the record and can be restored.`,
                              )
                            )
                              archiving.mutate(page.slug);
                          }}
                        >
                          Remove
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
      {message && <p className="mt-4 text-sm text-secondary">{message}</p>}
      {isAdmin && (
        <section className="mt-10 max-w-xl border border-primary/20 p-6">
          <h2 className="text-xl font-bold">Add a page</h2>
          <div className="mt-4 space-y-4">
            <Field label="Slug">
              <Input
                value={form.slug}
                onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
                className="h-12"
              />
            </Field>
            <Field label="Title">
              <Input
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                className="h-12"
              />
            </Field>
            <Field label="Template">
              <select
                value={form.template}
                onChange={(e) =>
                  setForm((f) => ({ ...f, template: e.target.value as typeof form.template }))
                }
                className="h-12 w-full border border-input bg-background px-3 text-sm"
              >
                {["Standard", "Modules", "Article"].map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </Field>
            <Button
              variant="outline"
              className="min-h-11"
              disabled={!form.slug || !form.title || creating.isPending}
              onClick={() => creating.mutate()}
            >
              Add page
            </Button>
          </div>
        </section>
      )}
    </AdminShell>
  );
}
