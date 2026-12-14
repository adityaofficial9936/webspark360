import { Role } from "@prisma/client";
import { requireRole } from "@/lib/auth";
import { PortalSidebar } from "@/components/layout/PortalSidebar";

export default async function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireRole([Role.CLIENT]);

  return (
    <div className="flex min-h-screen bg-coolgray">
      <PortalSidebar />
      <main className="flex-1 p-6 sm:p-8">{children}</main>
    </div>
  );
}
