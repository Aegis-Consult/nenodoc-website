import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQueries, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AdminShell, Field } from "@/components/nenodoc/admin-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { PREVIEW_CONTENT, PREVIEW_READY, type ContentMap } from "@/lib/cms-content";
import { listBlocks, saveDraft } from "@/lib/cms.functions";

export const Route = createFileRoute("/admin/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard · Nenodoc administration" },
      { name: "robots", content: "noindex, nofollow" },
      { name: "description", content: "Edit Nenodoc site copy with a live preview." },
      { property: "og:title", content: "Nenodoc administration dashboard" },
      { property: "og:description", content: "Edit site copy with a live preview." },
    ],
  }),
  component: Dashboard,
});

type Block = {
  id: string;
  page_slug: string;
  section: string;
  field: string;
  value_en: string;
  value_fr: string;
  proposed_en: string | null;
  proposed_fr: string | null;
  proposal_state: string;
  hidden: boolean;
};

type Group = {
  id: string;
  title: string;
  hint: string;
  sources: { page: string; sections: string[] }[];
  previews: { label: string; path: string }[];
};

const groups: Group[] = [
  {
    id: "figures",
    title: "Homepage figures",
    hint: "The green strip of figures and their labels.",
    sources: [{ page: "index", sections: ["proof"] }],
    previews: [{ label: "Home", path: "/" }],
  },
  {
    id: "served",
    title: "Operational proof line",
    hint: "The records-served line under the figures and at the top of Work.",
    sources: [
      { page: "index", sections: ["served"] },
      { page: "work", sections: ["served"] },
    ],
    previews: [
      { label: "Home", path: "/" },
      { label: "Work", path: "/work" },
    ],
  },
  {
    id: "company",
    title: "Company copy",
    hint: "The origin paragraphs, figure and button on Company.",
    sources: [{ page: "company", sections: ["origin", "intro"] }],
    previews: [{ label: "Company", path: "/company" }],
  },
  {
    id: "demo",
    title: "Demo copy",
    hint: "Form labels, messages and the focus options.",
    sources: [{ page: "demo", sections: [] }],
    previews: [{ label: "Demo", path: "/demo" }],
  },
];

const pages = [...new Set(groups.flatMap((group) => group.sources.map((source) => source.page)))];

function Dashboard() {
  const fetchBlocks = useServerFn(listBlocks);
  const save = useServerFn(saveDraft);
  const client = useQueryClient();
  const [groupId, setGroupId] = useState(groups[0]!.id);
  const [lang, setLang] = useState<"EN" | "FR">("EN");
  const [previewPath, setPreviewPath] = useState(groups[0]!.previews[0]!.path);
  const [drafts, setDrafts] = useState<Record<string, { en: string; fr: string }>>({});
  const [message, setMessage] = useState("");
  const frame = useRef<HTMLIFrameElement | null>(null);
  const frameReady = useRef(false);

  const results = useQueries({
    queries: pages.map((page) => ({
      queryKey: ["cms-blocks", page],
      queryFn: () => fetchBlocks({ data: { pageSlug: page } }),
      retry: false,
    })),
  });
  const blocks = useMemo(
    () => results.flatMap((result) => (result.data ?? []) as unknown as Block[]),
    [results],
  );
  const loading = results.some((result) => result.isLoading);
  const failed = results.find((result) => result.isError)?.error as Error | undefined;

  const group = groups.find((item) => item.id === groupId)!;
  const groupBlocks = useMemo(
    () =>
      blocks.filter((block) =>
        group.sources.some(
          (source) =>
            source.page === block.page_slug &&
            (source.sections.length === 0 || source.sections.includes(block.section)),
        ),
      ),
    [blocks, group],
  );

  useEffect(() => {
    if (blocks.length === 0) return;
    setDrafts((current) => {
      const next = { ...current };
      for (const block of blocks) {
        if (!next[block.id])
          next[block.id] = {
            en: block.proposed_en ?? block.value_en,
            fr: block.proposed_fr ?? block.value_fr,
          };
      }
      return next;
    });
  }, [blocks]);

  const overrideMap = useMemo(() => {
    const map: ContentMap = {};
    for (const block of blocks) {
      const draft = drafts[block.id];
      if (!draft) continue;
      map[`${block.page_slug}.${block.section}.${block.field}`] = { en: draft.en, fr: draft.fr };
    }
    return map;
  }, [blocks, drafts]);

  const push = useCallback(() => {
    if (!frameReady.current) return;
    frame.current?.contentWindow?.postMessage(
      { type: PREVIEW_CONTENT, map: overrideMap },
      window.location.origin,
    );
  }, [overrideMap]);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if ((event.data as { type?: string } | null)?.type !== PREVIEW_READY) return;
      frameReady.current = true;
      push();
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [push]);

  useEffect(() => {
    const timer = setTimeout(push, 250);
    return () => clearTimeout(timer);
  }, [push]);

  const saving = useMutation({
    mutationFn: async () => {
      for (const block of groupBlocks) {
        const draft = drafts[block.id];
        if (!draft) continue;
        const current = {
          en: block.proposed_en ?? block.value_en,
          fr: block.proposed_fr ?? block.value_fr,
        };
        if (draft.en === current.en && draft.fr === current.fr) continue;
        await save({ data: { id: block.id, value_en: draft.en, value_fr: draft.fr } });
      }
    },
    onSuccess: () => {
      setMessage("Saved as Proposed. An approver puts it live.");
      for (const page of pages) void client.invalidateQueries({ queryKey: ["cms-blocks", page] });
      void client.invalidateQueries({ queryKey: ["cms-queue"] });
    },
    onError: (error: Error) => setMessage(error.message),
  });

  const selectGroup = (next: Group) => {
    setGroupId(next.id);
    setPreviewPath(next.previews[0]!.path);
    setMessage("");
  };

  const label = (field: string) =>
    field === "focus_options" ? "Focus options (one per line)" : field.replace(/_/g, " ");

  return (
    <AdminShell title="Dashboard">
      <p className="max-w-2xl text-sm text-muted-foreground">
        Change copy on the left and watch the page on the right. Saving creates a proposal; the
        public site keeps the approved wording until someone approves it.
      </p>

      <div className="mt-6 flex flex-wrap gap-2">
        {groups.map((item) => (
          <button
            key={item.id}
            onClick={() => selectGroup(item)}
            className={`min-h-11 border px-4 text-sm font-bold lg:h-9 ${item.id === groupId ? "border-primary bg-primary text-primary-foreground" : "border-primary/30 lg:hover:bg-primary/5"}`}
          >
            {item.title}
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <div>
          <p className="text-sm text-muted-foreground">{group.hint}</p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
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
            <Button
              className="min-h-11 lg:h-9"
              variant="outline"
              disabled={saving.isPending}
              onClick={() => saving.mutate()}
            >
              {saving.isPending ? "Saving…" : "Save draft"}
            </Button>
            <Button asChild variant="ghost" size="sm" className="min-h-11 lg:h-9">
              <Link to="/admin/queue">Approval queue</Link>
            </Button>
          </div>
          {message && <p className="mt-3 text-sm text-primary">{message}</p>}
          {failed && <p className="mt-3 text-sm text-secondary">{failed.message}</p>}

          <div className="mt-6 space-y-5">
            {loading && <p className="font-mono text-xs text-muted-foreground">Loading copy…</p>}
            {!loading && groupBlocks.length === 0 && (
              <p className="text-sm text-muted-foreground">No editable copy in this group yet.</p>
            )}
            {groupBlocks.map((block) => {
              const draft = drafts[block.id] ?? { en: "", fr: "" };
              const value = lang === "EN" ? draft.en : draft.fr;
              const long =
                block.field === "body" ||
                block.field === "answer" ||
                block.field === "focus_options" ||
                (block.value_en ?? "").length > 90;
              const set = (next: string) =>
                setDrafts((d) => ({
                  ...d,
                  [block.id]: { ...draft, [lang === "EN" ? "en" : "fr"]: next },
                }));
              return (
                <Field
                  key={block.id}
                  label={`${block.page_slug === "index" ? "home" : block.page_slug} · ${block.section} · ${label(block.field)}${block.proposal_state === "proposed" ? " · proposed" : ""}`}
                >
                  {long ? (
                    <Textarea
                      rows={4}
                      value={value}
                      onChange={(event) => set(event.target.value)}
                    />
                  ) : (
                    <Input
                      className="h-12"
                      value={value}
                      onChange={(event) => set(event.target.value)}
                    />
                  )}
                </Field>
              );
            })}
          </div>
        </div>

        <div className="lg:sticky lg:top-6 lg:self-start">
          <div className="flex flex-wrap items-center justify-between gap-2 border border-primary/20 border-b-0 bg-primary/5 px-4 py-2">
            <p className="font-mono text-xs uppercase tracking-wide text-muted-foreground">
              Live preview — not published
            </p>
            <div className="flex gap-2">
              {group.previews.map((preview) => (
                <button
                  key={preview.path}
                  onClick={() => {
                    frameReady.current = false;
                    setPreviewPath(preview.path);
                  }}
                  className={`min-h-11 px-3 text-xs font-bold lg:min-h-0 lg:py-1 ${preview.path === previewPath ? "text-primary" : "text-muted-foreground"}`}
                >
                  {preview.label}
                </button>
              ))}
            </div>
          </div>
          <iframe
            key={previewPath}
            ref={frame}
            title={`Preview of ${previewPath}`}
            src={previewPath}
            className="h-[70vh] w-full border border-primary/20 bg-background"
            onLoad={() => push()}
          />
        </div>
      </div>
    </AdminShell>
  );
}
