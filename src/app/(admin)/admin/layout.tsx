import type { Metadata } from "next";
import { Role } from "@prisma/client";
import { requireRole } from "@/lib/auth";
import { AdminSidebar } from "@/components/layout/AdminSidebar";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireRole([Role.ADMIN, Role.SALES, Role.DEVELOPER]);

  return (
    <div className="min-h-screen bg-cream lg:flex">
      <AdminSidebar role={session.user.role} />
      <main className="min-w-0 flex-1 p-4 sm:p-8">{children}</main>
    </div>
  );
}
