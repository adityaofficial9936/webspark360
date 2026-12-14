import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function PortalProjectsPage() {
  const session = await requireRole([Role.CLIENT]);
  const projects = await prisma.project.findMany({
    where: { clientId: session.user.id },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-navy">My Projects</h1>
      {projects.length === 0 ? (
        <p className="text-sm text-slate-600">No projects assigned yet.</p>
      ) : (
        <div className="space-y-4">
          {projects.map((p) => (
            <div key={p.id} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-navy">{p.title}</h2>
                <span className="rounded-full bg-electric/10 px-3 py-1 text-xs font-semibold text-electric">
                  {p.status}
                </span>
              </div>
              <div className="mt-4">
                <div className="flex justify-between text-xs text-slate-600 mb-1">
                  <span>Progress</span>
                  <span>{p.progress}%</span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-100">
                  <div className="h-2 rounded-full bg-electric" style={{ width: `${p.progress}%` }} />
                </div>
              </div>
              {p.notes && <p className="mt-4 text-sm text-slate-600">{p.notes}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
