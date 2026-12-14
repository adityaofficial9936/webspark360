import { Role } from "@prisma/client";
import { requireRole } from "@/lib/auth";
import { AdminSidebar } from "@/components/layout/AdminSidebar";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireRole([Role.ADMIN, Role.SALES, Role.DEVELOPER]);

  return (
    <div className="flex min-h-screen bg-coolgray">
      <AdminSidebar />
      <main className="flex-1 p-6 sm:p-8">{children}</main>
    </div>
  );
}
