"use client";
import { useState, useTransition } from "react";
import type { User } from "@prisma/client";
import { updateUser } from "@/actions/users";
import { DataTable } from "./DataTable";
import { ConfirmDialog } from "./ConfirmDialog";
import { Toast } from "@/components/ui/feedback";
import { Button } from "@/components/ui/button";
type Account = Pick<User, "id" | "name" | "email" | "role" | "isActive">;
export function UsersManager({
  users,
  self,
}: {
  users: Account[];
  self: string;
}) {
  const [change, setChange] = useState<Account>();
  const [notice, setNotice] = useState("");
  const [pending, start] = useTransition();
  return (
    <div className="space-y-6">
      <h1 className="section-title">Users and roles</h1>
      <DataTable
        headers={["User", "Access"]}
        rows={users.map((u) => ({
          id: u.id,
          cells: [
            <div key="user">
              <strong>{u.name}</strong>
              <p>{u.email}</p>
            </div>,
            u.id === self ? (
              "ADMIN · Your account"
            ) : (
              <form
                key={u.role + String(u.isActive)}
                className="flex items-center gap-4"
                onSubmit={(e) => {
                  e.preventDefault();
                  const form = new FormData(e.currentTarget);
                  setChange({
                    ...u,
                    role: form.get("role") as User["role"],
                    isActive: form.has("active"),
                  });
                }}
              >
                <select
                  name="role"
                  aria-label={"Role for " + u.email}
                  className="min-h-11 rounded-input border border-ink bg-white p-2"
                  defaultValue={u.role}
                >
                  {["ADMIN", "SALES", "DEVELOPER", "CLIENT"].map((role) => (
                    <option key={role}>{role}</option>
                  ))}
                </select>
                <label className="flex min-h-11 items-center gap-2">
                  <input
                    type="checkbox"
                    name="active"
                    defaultChecked={u.isActive}
                  />
                  Active
                </label>
                <Button type="submit" variant="secondary">
                  Save
                </Button>
              </form>
            ),
          ],
        }))}
      />
      {change && (
        <ConfirmDialog
          title="Change account access?"
          description={
            change.email +
            " · " +
            change.role +
            " · " +
            (change.isActive ? "Active" : "Disabled")
          }
          loading={pending}
          onCancel={() => setChange(undefined)}
          onConfirm={() =>
            start(async () => {
              const result = await updateUser(change);
              setNotice(result.error || "Account updated");
              setChange(undefined);
            })
          }
        />
      )}
      {notice && <Toast message={notice} dismiss={() => setNotice("")} />}
    </div>
  );
}
