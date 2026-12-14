import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { UsersManager } from "@/components/admin/UsersManager";

export default async function Users() {
  const session = await requireRole(["ADMIN"]);
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    select: { id: true, name: true, email: true, role: true, isActive: true },
  });
  return <UsersManager users={users} self={session.user.id} />;
}
