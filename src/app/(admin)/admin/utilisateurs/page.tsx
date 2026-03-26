import { Card } from "@/components/ui/card";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return (
    <div className="grid gap-4">
      {users.map((user) => (
        <Card key={user.id}>
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="font-semibold text-foreground">{user.email}</p>
              <p className="mt-2 text-sm text-muted-foreground">
                Role: {user.role} - Statut: {user.status}
              </p>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
