import { Role } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { toggleUserActive, updateUserRole } from "@/actions/users";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  await requireRole([Role.ADMIN]);
  const users = await prisma.user.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy">Users</h1>
        <p className="text-sm text-slate-600">Manage team roles and client accounts (ADMIN only).</p>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-coolgray text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="px-4 py-3 font-medium text-navy">{u.name}</td>
                <td className="px-4 py-3 text-slate-600">{u.email}</td>
                <td className="px-4 py-3">
                  <form
                    action={async (formData: FormData) => {
                      "use server";
                      const role = formData.get("role") as Role;
                      await updateUserRole(u.id, role);
                      revalidatePath("/admin/users");
                    }}
                    className="flex items-center gap-2"
                  >
                    <select name="role" defaultValue={u.role} className="rounded border border-slate-300 px-2 py-1 text-xs">
                      <option value="ADMIN">ADMIN</option>
                      <option value="SALES">SALES</option>
                      <option value="DEVELOPER">DEVELOPER</option>
                      <option value="CLIENT">CLIENT</option>
                    </select>
                    <button type="submit" className="text-xs font-medium text-electric hover:underline">
                      Save
                    </button>
                  </form>
                </td>
                <td className="px-4 py-3">
                  <form
                    action={async () => {
                      "use server";
                      await toggleUserActive(u.id, !u.isActive);
                      revalidatePath("/admin/users");
                    }}
                  >
                    <button
                      type="submit"
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        u.isActive ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"
                      }`}
                    >
                      {u.isActive ? "Active" : "Inactive"}
                    </button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
