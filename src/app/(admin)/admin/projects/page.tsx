import { ProjectStatus, Role } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminProjectsPage() {
  await requireRole([Role.ADMIN, Role.SALES, Role.DEVELOPER]);

  const [projects, clients] = await Promise.all([
    prisma.project.findMany({ include: { client: true }, orderBy: { createdAt: "desc" } }),
    prisma.user.findMany({ where: { role: "CLIENT" }, orderBy: { name: "asc" } }),
  ]);

  async function createProject(formData: FormData) {
    "use server";
    await requireRole([Role.ADMIN, Role.SALES, Role.DEVELOPER]);
    const title = String(formData.get("title") || "").trim();
    const clientId = String(formData.get("clientId") || "");
    if (!title || !clientId) return;
    await prisma.project.create({ data: { title, clientId } });
    revalidatePath("/admin/projects");
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-navy">Projects</h1>

      <form action={createProject} className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 shadow-sm">
        <h2 className="text-lg font-semibold text-navy">Assign New Project</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <input name="title" required placeholder="Project Title" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          <select name="clientId" required className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
            <option value="">Select client...</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>{c.name} ({c.email})</option>
            ))}
          </select>
        </div>
        <button type="submit" className="rounded-lg bg-electric px-4 py-2 text-sm font-medium text-white">
          Create Project
        </button>
      </form>

      <div className="space-y-3">
        {projects.map((p) => (
          <div key={p.id} className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="font-semibold text-navy">{p.title}</h3>
              <p className="text-xs text-slate-500">Client: {p.client.name} ({p.client.email})</p>
            </div>
            <form
              action={async (formData: FormData) => {
                "use server";
                await requireRole([Role.ADMIN, Role.SALES, Role.DEVELOPER]);
                await prisma.project.update({
                  where: { id: p.id },
                  data: {
                    status: formData.get("status") as ProjectStatus,
                    progress: Number(formData.get("progress") || 0),
                  },
                });
                revalidatePath("/admin/projects");
              }}
              className="flex items-center gap-2"
            >
              <select name="status" defaultValue={p.status} className="rounded border border-slate-300 px-2 py-1 text-xs">
                <option value="DISCOVERY">DISCOVERY</option>
                <option value="IN_PROGRESS">IN_PROGRESS</option>
                <option value="REVIEW">REVIEW</option>
                <option value="COMPLETED">COMPLETED</option>
                <option value="ON_HOLD">ON_HOLD</option>
              </select>
              <input name="progress" type="number" min={0} max={100} defaultValue={p.progress} className="w-16 rounded border border-slate-300 px-2 py-1 text-xs" />
              <button type="submit" className="text-xs font-medium text-electric hover:underline">Update</button>
            </form>
          </div>
        ))}
      </div>
    </div>
  );
}
