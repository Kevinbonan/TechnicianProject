import { Card } from "@/components/ui/card";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function ProfessionalPortfolioPage() {
  const session = await auth();
  const profile = await prisma.professionalProfile.findUnique({
    where: { userId: session!.user.id },
    include: { portfolioItems: true },
  });

  return (
    <div className="grid gap-4">
      {profile?.portfolioItems.length ? (
        profile.portfolioItems.map((item) => (
          <Card key={item.id}>
            <h2 className="text-xl font-semibold text-foreground">{item.title}</h2>
            <p className="mt-3 text-sm text-muted-foreground">{item.description ?? "Aucune description."}</p>
          </Card>
        ))
      ) : (
        <Card>
          <h2 className="text-xl font-semibold text-foreground">Portfolio vide</h2>
          <p className="mt-3 text-sm text-muted-foreground">Ajoutez des realisations apres la mise en service du back-office portfolio.</p>
        </Card>
      )}
    </div>
  );
}
