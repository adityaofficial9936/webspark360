import type { Metadata } from "next";
import { requireRole } from "@/lib/auth";
import { PortalSidebar } from "@/components/layout/PortalSidebar";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireRole(["CLIENT"]);
  return (
    <div className="bg-cream min-h-screen md:flex">
      <PortalSidebar />
      <main className="min-w-0 max-w-6xl flex-1 p-4 sm:p-8 [overflow-wrap:anywhere]">
        {children}
      </main>
    </div>
  );
}
