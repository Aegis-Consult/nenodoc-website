import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { AdminShell } from "@/components/nenodoc/admin-shell";
import { Button } from "@/components/ui/button";
import { listInquiriesAdmin } from "@/lib/inquiries.functions";

export const Route = createFileRoute("/admin/inquiries")({
  head: () => ({
    meta: [
      { title: "Demo requests · Nenodoc administration" },
      { name: "robots", content: "noindex, nofollow" },
      { name: "description", content: "Demo requests sent from the public site." },
      { property: "og:title", content: "Demo requests" },
      { property: "og:description", content: "Demo requests sent from the public site." },
    ],
  }),
  component: InquiriesPage,
});

function InquiriesPage() {
  const fetchList = useServerFn(listInquiriesAdmin);
  const result = useQuery({
    queryKey: ["admin-inquiries"],
    queryFn: () => fetchList(),
    retry: false,
  });
  return (
    <AdminShell title="Demo requests">
      <div className="flex items-center gap-4">
        <Button variant="outline" onClick={() => void result.refetch()}>
          Refresh
        </Button>
        <p className="text-sm text-muted-foreground">
          {result.data
            ? `${result.data.length} request${result.data.length === 1 ? "" : "s"}, newest first.`
            : ""}
        </p>
      </div>
      {result.isLoading && <p className="mt-6 text-sm">Loading requests…</p>}
      {result.error && (
        <p role="alert" className="mt-6 text-sm text-destructive">
          {result.error.message}
        </p>
      )}
      {result.data?.length === 0 && (
        <p className="mt-6 text-sm text-muted-foreground">No demo requests yet.</p>
      )}
      <div className="mt-6 divide-y divide-primary/20 border-y border-primary/20">
        {result.data?.map((item) => (
          <article key={item.id} className="py-6">
            <p className="eyebrow">
              {new Date(item.created_at).toLocaleString()} · {item.interest}
            </p>
            <h2 className="mt-2 text-xl font-bold">{item.name}</h2>
            <p className="text-sm">
              {item.institution}
              {item.role && ` · ${item.role}`}
            </p>
            <a
              className="inline-flex min-h-11 items-center text-sm text-primary underline"
              href={`mailto:${item.email}`}
            >
              {item.email}
            </a>
            <p className="max-w-3xl whitespace-pre-wrap break-words text-sm text-muted-foreground">
              {item.message || "No additional message."}
            </p>
          </article>
        ))}
      </div>
    </AdminShell>
  );
}
