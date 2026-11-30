import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { AdminShell, Field } from "@/components/nenodoc/admin-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  addStaff,
  listAudit,
  listStaff,
  resetStaffPassword,
  setStaffActive,
  setStaffRole,
  type Role,
} from "@/lib/cms.functions";

export const Route = createFileRoute("/admin/users")({
  head: () => ({
    meta: [
      { title: "Users · Nenodoc administration" },
      { name: "robots", content: "noindex, nofollow" },
      { name: "description", content: "People with access to the Nenodoc site administration." },
      { property: "og:title", content: "Users" },
      { property: "og:description", content: "People with access to the administration." },
    ],
  }),
  component: UsersAdmin,
});

const roles: Role[] = ["admin", "approver", "editor"];

function UsersAdmin() {
  const fetchStaff = useServerFn(listStaff);
  const fetchAudit = useServerFn(listAudit);
  const create = useServerFn(addStaff);
  const setRole = useServerFn(setStaffRole);
  const setActive = useServerFn(setStaffActive);
  const resetPassword = useServerFn(resetStaffPassword);
  const client = useQueryClient();
  const { data: people } = useQuery({
    queryKey: ["cms-staff-list"],
    queryFn: () => fetchStaff(),
    retry: false,
  });
  const { data: audit } = useQuery({
    queryKey: ["cms-audit"],
    queryFn: () => fetchAudit(),
    retry: false,
  });
  const [form, setForm] = useState({ name: "", email: "", role: "editor" as Role, password: "" });
  const [message, setMessage] = useState("");
  const invalidate = () => {
    void client.invalidateQueries({ queryKey: ["cms-staff-list"] });
    void client.invalidateQueries({ queryKey: ["cms-audit"] });
  };
  const creating = useMutation({
    mutationFn: () => create({ data: form }),
    onSuccess: (r) => {
      setMessage(r.error || `Account created for ${form.email}.`);
      setForm({ name: "", email: "", role: "editor", password: "" });
      invalidate();
    },
  });
  const roleChange = useMutation({
    mutationFn: (input: { userId: string; role: Role }) => setRole({ data: input }),
    onSuccess: invalidate,
  });
  const activeChange = useMutation({
    mutationFn: (input: { userId: string; active: boolean }) => setActive({ data: input }),
    onSuccess: invalidate,
  });
  const passwordChange = useMutation({
    mutationFn: (input: { userId: string; password: string }) => resetPassword({ data: input }),
    onSuccess: (r) => {
      setMessage(r.error || "Temporary password set.");
      invalidate();
    },
  });

  return (
    <AdminShell title="Users" require={["admin"]}>
      <div className="overflow-x-auto border border-primary/20">
        <table className="w-full min-w-[46rem] text-left text-sm">
          <thead className="bg-primary/5">
            <tr>
              {["Name", "Work email", "Role", "Active", "Last seen", ""].map((h) => (
                <th key={h} className="p-3 font-mono text-xs uppercase tracking-wide">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(people ?? []).map((person) => (
              <tr key={person.user_id} className="border-t border-primary/15">
                <td className="p-3 font-bold">{person.name}</td>
                <td className="p-3 font-mono text-xs">{person.email}</td>
                <td className="p-3">
                  <select
                    value={person.roles[0] ?? "editor"}
                    onChange={(e) =>
                      roleChange.mutate({ userId: person.user_id, role: e.target.value as Role })
                    }
                    className="h-11 border border-input bg-background px-2 text-sm"
                  >
                    {roles.map((role) => (
                      <option key={role} value={role}>
                        {role}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="p-3">{person.active ? "Yes" : "No"}</td>
                <td className="p-3 font-mono text-xs text-muted-foreground">
                  {person.last_seen ? new Date(person.last_seen).toLocaleString() : "—"}
                </td>
                <td className="p-3">
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="min-h-11 lg:h-9"
                      onClick={() =>
                        activeChange.mutate({ userId: person.user_id, active: !person.active })
                      }
                    >
                      {person.active ? "Deactivate" : "Reactivate"}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="min-h-11 lg:h-9"
                      onClick={() => {
                        const password = prompt("Temporary password (10 characters or more)");
                        if (password) passwordChange.mutate({ userId: person.user_id, password });
                      }}
                    >
                      Reset password
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {message && <p className="mt-4 text-sm text-secondary">{message}</p>}

      <section className="mt-10 max-w-xl border border-primary/20 p-6">
        <h2 className="text-xl font-bold">Add a user</h2>
        <div className="mt-4 space-y-4">
          <Field label="Name">
            <Input
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              className="h-12"
            />
          </Field>
          <Field label="Work email">
            <Input
              type="email"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              className="h-12"
            />
          </Field>
          <Field label="Role">
            <select
              value={form.role}
              onChange={(e) => setForm((f) => ({ ...f, role: e.target.value as Role }))}
              className="h-12 w-full border border-input bg-background px-3 text-sm"
            >
              {roles.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Temporary password">
            <Input
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
              className="h-12"
            />
          </Field>
          <Button
            variant="outline"
            className="min-h-11"
            disabled={creating.isPending || form.password.length < 10 || !form.email}
            onClick={() => creating.mutate()}
          >
            Add user
          </Button>
        </div>
      </section>

      <section className="mt-12">
        <h2 className="text-xl font-bold">Audit</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Append-only. Nobody can edit these rows.
        </p>
        <ul className="mt-5 divide-y divide-primary/15 border-t border-primary/15">
          {(audit ?? []).map((row) => (
            <li
              key={row.id}
              className="grid gap-1 py-3 font-mono text-xs sm:grid-cols-[11rem_9rem_1fr]"
            >
              <span className="text-muted-foreground">
                {new Date(row.created_at).toLocaleString()}
              </span>
              <span>{row.action}</span>
              <span className="text-muted-foreground">
                {row.actor} · {row.page_slug}
                {row.field ? ` · ${row.field}` : ""}
                {row.detail ? ` · ${row.detail}` : ""}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </AdminShell>
  );
}
