import type { Metadata } from "next";
import { Role } from "@prisma/client";
import { requireRole } from "@/lib/auth";
import { SalesSidebar } from "@/components/layout/SalesSidebar";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function SalesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireRole([Role.SALES, Role.ADMIN]);

  return (
    <div className="min-h-screen bg-bg-soft lg:flex">
      <SalesSidebar
        role={session.user.role}
        userName={session.user.name || session.user.email || "Sales Team"}
      />
      <main className="min-w-0 flex-1 p-4 sm:p-8">{children}</main>
    </div>
  );
}
