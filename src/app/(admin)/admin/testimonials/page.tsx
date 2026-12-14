import { Role } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { createTestimonial, deleteTestimonial, toggleTestimonial } from "@/actions/testimonials";

export const dynamic = "force-dynamic";

export default async function AdminTestimonialsPage() {
  await requireRole([Role.ADMIN, Role.SALES]);
  const items = await prisma.testimonial.findMany({ orderBy: { createdAt: "desc" } });

  async function addAction(formData: FormData) {
    "use server";
    await createTestimonial({
      name: String(formData.get("name") || ""),
      role: String(formData.get("role") || ""),
      company: String(formData.get("company") || ""),
      text: String(formData.get("text") || ""),
      rating: Number(formData.get("rating") || 5),
      isActive: true,
    });
    revalidatePath("/admin/testimonials");
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy">Testimonials</h1>
        <p className="text-sm text-slate-600">Manage client reviews shown on the home page.</p>
      </div>

      <form action={addAction} className="rounded-xl border border-slate-200 bg-white p-6 space-y-4 shadow-sm">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <input name="name" required placeholder="Client Name" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          <input name="role" required placeholder="Role (e.g. Founder)" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          <input name="company" required placeholder="Company" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        </div>
        <textarea name="text" required rows={3} placeholder="Testimonial quote" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        <button type="submit" className="rounded-lg bg-electric px-4 py-2 text-sm font-medium text-white hover:bg-electric/90">
          Add Testimonial
        </button>
      </form>

      <div className="space-y-3">
        {items.map((item) => (
          <div key={item.id} className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div>
              <p className="font-semibold text-navy">
                {item.name} — <span className="font-normal text-slate-600">{item.role}, {item.company}</span>
              </p>
              <p className="mt-1 text-sm text-slate-600">&ldquo;{item.text}&rdquo;</p>
            </div>
            <div className="flex items-center gap-3">
              <form
                action={async () => {
                  "use server";
                  await toggleTestimonial(item.id, !item.isActive);
                  revalidatePath("/admin/testimonials");
                }}
              >
                <button type="submit" className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-medium">
                  {item.isActive ? "Active" : "Hidden"}
                </button>
              </form>
              <form
                action={async () => {
                  "use server";
                  await deleteTestimonial(item.id);
                  revalidatePath("/admin/testimonials");
                }}
              >
                <button type="submit" className="text-xs font-medium text-red-600 hover:underline">
                  Delete
                </button>
              </form>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
