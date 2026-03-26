import { Card } from "@/components/ui/card";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function ClientProfilePage() {
  const session = await auth();
  const user = await prisma.user.findUnique({
    where: { id: session!.user.id },
    include: { clientProfile: { include: { defaultAddress: true } }, notifications: { take: 5, orderBy: { createdAt: "desc" } } },
  });

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_.85fr]">
      <Card>
        <h2 className="text-xl font-semibold text-foreground">Informations du compte</h2>
        <div className="mt-5 space-y-3 text-sm text-muted-foreground">
          <p>Email: {user?.email}</p>
          <p>Nom: {[user?.firstName, user?.lastName].filter(Boolean).join(" ")}</p>
          <p>Telephone: {user?.phone ?? "Non renseigne"}</p>
          <p>Adresse par defaut: {user?.clientProfile?.defaultAddress?.line1 ?? "A definir"}</p>
        </div>
      </Card>
      <Card>
        <h2 className="text-xl font-semibold text-foreground">Dernieres notifications</h2>
        <div className="mt-5 space-y-3">
          {user?.notifications.length ? (
            user.notifications.map((notification) => (
              <div key={notification.id} className="rounded-2xl bg-background px-4 py-3">
                <p className="font-medium text-foreground">{notification.title}</p>
                <p className="mt-1 text-sm text-muted-foreground">{notification.body}</p>
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground">Aucune notification recente.</p>
          )}
        </div>
      </Card>
    </div>
  );
}
