import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { AdminShell, can, useStaff } from "@/components/nenodoc/admin-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { decideProposal, listQueue } from "@/lib/cms.functions";

export const Route = createFileRoute("/admin/queue")({
  head: () => ({
    meta: [
      { title: "Approval queue · Nenodoc administration" },
      { name: "robots", content: "noindex, nofollow" },
      { name: "description", content: "Proposed site copy awaiting approval." },
      { property: "og:title", content: "Approval queue" },
      { property: "og:description", content: "Proposed site copy awaiting approval." },
    ],
  }),
  component: QueuePage,
});

function QueuePage() {
  const { data: staff } = useStaff();
  const approver = can(staff?.roles, "admin", "approver");
  const fetchQueue = useServerFn(listQueue);
  const decide = useServerFn(decideProposal);
  const client = useQueryClient();
  const { data } = useQuery({ queryKey: ["cms-queue"], queryFn: () => fetchQueue(), retry: false });
  const [notes, setNotes] = useState<Record<string, string>>({});
  const mutation = useMutation({
    mutationFn: (input: { id: string; decision: "approve" | "reject"; note: string }) =>
      decide({ data: input }),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ["cms-queue"] });
      void client.invalidateQueries({ queryKey: ["cms-blocks"] });
    },
  });

  return (
    <AdminShell title="Approval queue">
      {!data?.length && (
        <p className="text-sm text-muted-foreground">
          Nothing is waiting. Every block on the site is on its approved value.
        </p>
      )}
      <div className="space-y-6">
        {(data ?? []).map((block) => (
          <article key={block.id} className="border border-primary/20 p-6">
            <p className="eyebrow">
              {block.page_slug} · {block.section} · {block.field}
            </p>
            <p className="mt-2 font-mono text-xs text-muted-foreground">
              Proposed {block.proposed_at ? new Date(block.proposed_at).toLocaleString() : ""}
            </p>
            <div className="mt-5 grid gap-5 md:grid-cols-2">
              <div>
                <p className="eyebrow">Live now</p>
                <p className="mt-2 font-serif text-base">{block.value_en || "—"}</p>
                {block.value_fr && (
                  <p className="mt-2 font-serif text-sm text-muted-foreground">{block.value_fr}</p>
                )}
              </div>
              <div className="border-l-2 border-secondary pl-4">
                <p className="eyebrow">Proposed</p>
                <p className="mt-2 font-serif text-base">{block.proposed_en || "—"}</p>
                {block.proposed_fr && (
                  <p className="mt-2 font-serif text-sm text-muted-foreground">
                    {block.proposed_fr}
                  </p>
                )}
              </div>
            </div>
            {approver && (
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <Input
                  placeholder="One-line note"
                  value={notes[block.id] ?? ""}
                  onChange={(e) => setNotes((n) => ({ ...n, [block.id]: e.target.value }))}
                  className="h-12 max-w-sm"
                />
                <Button
                  className="min-h-11 bg-primary text-primary-foreground lg:hover:bg-primary/90"
                  disabled={mutation.isPending}
                  onClick={() =>
                    mutation.mutate({
                      id: block.id,
                      decision: "approve",
                      note: notes[block.id] ?? "",
                    })
                  }
                >
                  Approve
                </Button>
                <Button
                  variant="ghost"
                  className="min-h-11"
                  disabled={mutation.isPending}
                  onClick={() =>
                    mutation.mutate({
                      id: block.id,
                      decision: "reject",
                      note: notes[block.id] ?? "",
                    })
                  }
                >
                  Reject
                </Button>
              </div>
            )}
            {!approver && (
              <p className="mt-5 font-mono text-xs text-muted-foreground">
                Your role can propose changes. An approver decides.
              </p>
            )}
          </article>
        ))}
      </div>
    </AdminShell>
  );
}
