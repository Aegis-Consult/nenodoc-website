import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { AdminShell, Field, can, useStaff } from "@/components/nenodoc/admin-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { addBlock, listBlocks, removeBlock, saveDraft, setBlockHidden } from "@/lib/cms.functions";

export const Route = createFileRoute("/editor/$pageSlug")({
  head: () => ({
    meta: [
      { title: "Edit page · Nenodoc administration" },
      { name: "robots", content: "noindex, nofollow" },
      { name: "description", content: "Edit the copy of one Nenodoc page." },
      { property: "og:title", content: "Edit page" },
      { property: "og:description", content: "Edit the copy of one page." },
    ],
  }),
  component: PageEditor,
});

const templates: Record<string, { section: string; fields: string[] }> = {
  "Heading + body": { section: "new_section", fields: ["heading", "body"] },
  "Proof strip cell": { section: "proof", fields: ["figure", "label"] },
  "Record answer script": { section: "new_script", fields: ["question", "answer", "sources"] },
  "Card (title + body)": { section: "new_card", fields: ["heading", "body"] },
  CTA: { section: "new_cta", fields: ["cta"] },
};

function PageEditor() {
  const { pageSlug } = Route.useParams();
  const { data: staff } = useStaff();
  const isAdmin = can(staff?.roles, "admin");
  const fetchBlocks = useServerFn(listBlocks);
  const save = useServerFn(saveDraft);
  const hide = useServerFn(setBlockHidden);
  const create = useServerFn(addBlock);
  const remove = useServerFn(removeBlock);
  const client = useQueryClient();
  const { data } = useQuery({
    queryKey: ["cms-blocks", pageSlug],
    queryFn: () => fetchBlocks({ data: { pageSlug } }),
    retry: false,
  });
  const [drafts, setDrafts] = useState<Record<string, { en: string; fr: string }>>({});
  const [lang, setLang] = useState<"EN" | "FR">("EN");
  const [message, setMessage] = useState("");
  const [template, setTemplate] = useState("Heading + body");
  const [sectionName, setSectionName] = useState("");

  useEffect(() => {
    if (!data) return;
    setDrafts(
      Object.fromEntries(
        data.map((block) => [
          block.id,
          { en: block.proposed_en ?? block.value_en, fr: block.proposed_fr ?? block.value_fr },
        ]),
      ),
    );
  }, [data]);

  const invalidate = () => {
    void client.invalidateQueries({ queryKey: ["cms-blocks", pageSlug] });
    void client.invalidateQueries({ queryKey: ["cms-queue"] });
  };
  const saving = useMutation({
    mutationFn: (id: string) =>
      save({ data: { id, value_en: drafts[id]?.en ?? "", value_fr: drafts[id]?.fr ?? "" } }),
    onSuccess: () => {
      setMessage("Saved as Proposed. An approver puts it live.");
      invalidate();
    },
  });
  const hiding = useMutation({
    mutationFn: (input: { id: string; hidden: boolean }) => hide({ data: input }),
    onSuccess: invalidate,
  });
  const removing = useMutation({
    mutationFn: (id: string) => remove({ data: { id } }),
    onSuccess: invalidate,
  });
  const adding = useMutation({
    mutationFn: async () => {
      const spec = templates[template];
      if (!spec) return;
      const section = (sectionName || spec.section).toLowerCase().replace(/[^a-z0-9_]+/g, "_");
      for (const field of spec.fields)
        await create({ data: { page_slug: pageSlug, section, field, value_en: "", value_fr: "" } });
    },
    onSuccess: () => {
      setMessage("Section added as Proposed.");
      setSectionName("");
      invalidate();
    },
  });

  const sections = [...new Set((data ?? []).map((block) => block.section))];

  return (
    <AdminShell title={`Editing /${pageSlug === "index" ? "" : pageSlug}`}>
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center text-xs font-bold" aria-label="Language">
          {(["EN", "FR"] as const).map((code, index) => (
            <span key={code} className="flex items-center">
              {index > 0 && <span className="mx-2 text-border">|</span>}
              <button
                onClick={() => setLang(code)}
                className={`min-h-11 min-w-11 ${lang === code ? "text-primary" : "text-muted-foreground"}`}
              >
                {code}
              </button>
            </span>
          ))}
        </div>
        <Button asChild variant="ghost" size="sm" className="min-h-11 lg:h-9">
          <Link to="/admin/preview/$pageSlug" params={{ pageSlug }}>
            Preview proposed
          </Link>
        </Button>
      </div>
      {message && <p className="mt-3 text-sm text-primary">{message}</p>}

      <div className="mt-8 space-y-10">
        {sections.map((section) => (
          <section key={section} className="border border-primary/20 p-6">
            <p className="eyebrow">{section}</p>
            <div className="mt-5 space-y-5">
              {(data ?? [])
                .filter((block) => block.section === section)
                .map((block) => {
                  const draft = drafts[block.id] ?? { en: "", fr: "" };
                  const value = lang === "EN" ? draft.en : draft.fr;
                  const long =
                    (block.value_en ?? "").length > 90 ||
                    block.field === "body" ||
                    block.field === "answer" ||
                    block.field === "focus_options";
                  return (
                    <div key={block.id} className="space-y-2">
                      <Field
                        label={`${block.field === "focus_options" ? "Focus options (one per line; reorder, add or remove lines)" : block.field}${block.proposal_state === "proposed" ? " · proposed" : ""}${block.hidden ? " · hidden" : ""}`}
                      >
                        {long ? (
                          <Textarea
                            rows={4}
                            value={value}
                            onChange={(e) =>
                              setDrafts((d) => ({
                                ...d,
                                [block.id]: {
                                  ...draft,
                                  [lang === "EN" ? "en" : "fr"]: e.target.value,
                                },
                              }))
                            }
                          />
                        ) : (
                          <Input
                            className="h-12"
                            value={value}
                            onChange={(e) =>
                              setDrafts((d) => ({
                                ...d,
                                [block.id]: {
                                  ...draft,
                                  [lang === "EN" ? "en" : "fr"]: e.target.value,
                                },
                              }))
                            }
                          />
                        )}
                      </Field>
                      <div className="flex flex-wrap gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="min-h-11 lg:h-9"
                          onClick={() => saving.mutate(block.id)}
                        >
                          Save draft
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="min-h-11 lg:h-9"
                          onClick={() => hiding.mutate({ id: block.id, hidden: !block.hidden })}
                        >
                          {block.hidden ? "Show" : "Hide"}
                        </Button>
                        {isAdmin && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="min-h-11 text-secondary lg:h-9"
                            onClick={() => {
                              if (confirm("Remove this block? It is archived, not deleted."))
                                removing.mutate(block.id);
                            }}
                          >
                            Remove
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
            </div>
          </section>
        ))}
      </div>

      <section className="mt-10 max-w-xl border border-primary/20 p-6">
        <h2 className="text-xl font-bold">Add a section</h2>
        <div className="mt-4 space-y-4">
          <Field label="Template">
            <select
              value={template}
              onChange={(e) => setTemplate(e.target.value)}
              className="h-12 w-full border border-input bg-background px-3 text-sm"
            >
              {Object.keys(templates).map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </Field>
          <Field label="Section name">
            <Input
              className="h-12"
              value={sectionName}
              onChange={(e) => setSectionName(e.target.value)}
              placeholder={templates[template]?.section}
            />
          </Field>
          <Button
            variant="outline"
            className="min-h-11"
            disabled={adding.isPending}
            onClick={() => adding.mutate()}
          >
            Add section
          </Button>
        </div>
      </section>
    </AdminShell>
  );
}
