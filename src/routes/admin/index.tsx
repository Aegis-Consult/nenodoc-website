import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { AdminShell, useStaff } from "@/components/nenodoc/admin-shell";
import { listQueue } from "@/lib/cms.functions";

export const Route = createFileRoute("/admin/")({
  head: () => ({
    meta: [
      { title: "Site administration · Nenodoc" },
      { name: "robots", content: "noindex, nofollow" },
      { name: "description", content: "Internal administration for Nenodoc site copy." },
      { property: "og:title", content: "Nenodoc site administration" },
      { property: "og:description", content: "Internal administration." },
    ],
  }),
  component: AdminHome,
});

function AdminHome() {
  const { data: staff } = useStaff();
  const queue = useServerFn(listQueue);
  const { data } = useQuery({ queryKey: ["cms-queue"], queryFn: () => queue(), retry: false });
  const pending = data?.length ?? 0;
  const cards = [
    {
      title: "Dashboard",
      body: "Edit the homepage figures, proof line, company and demo copy with a live preview.",
      to: "/admin/dashboard" as const,
    },
    {
      title: "Users",
      body: "People with access, their role and status.",
      to: "/admin/users" as const,
    },
    {
      title: "Pages and sections",
      body: "Public routes, publication state and templates.",
      to: "/admin/pages" as const,
    },
    {
      title: `Approval queue${pending ? ` · ${pending}` : ""}`,
      body: "Proposed copy waiting for a decision.",
      to: "/admin/queue" as const,
    },
    {
      title: "Demo requests",
      body: "People who asked for a demo from the site.",
      to: "/admin/inquiries" as const,
    },
    {
      title: "Editor",
      body: "Change copy on any page. Saving creates a proposal.",
      to: "/editor" as const,
    },
  ];
  return (
    <AdminShell title="Site administration">
      <p className="max-w-xl text-sm text-muted-foreground">
        Signed in as {staff?.profile?.name}. Roles: {(staff?.roles ?? []).join(" · ") || "none"}. A
        change stays Proposed until a person approves it. The public site only shows approved copy.
      </p>
      <div className="mt-8 grid gap-px border-l border-t border-primary/20 sm:grid-cols-2">
        {cards.map((card) => (
          <Link
            key={card.title}
            to={card.to}
            className="border-b border-r border-primary/20 p-6 lg:hover:bg-primary/5"
          >
            <h2 className="text-xl font-bold">{card.title}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{card.body}</p>
          </Link>
        ))}
      </div>
    </AdminShell>
  );
}
