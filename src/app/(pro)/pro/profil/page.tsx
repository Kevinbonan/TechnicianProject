import { Card } from "@/components/ui/card";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function ProfessionalProfilePage() {
  const session = await auth();
  const profile = await prisma.professionalProfile.findUnique({
    where: { userId: session!.user.id },
    include: { categories: { include: { category: true } }, serviceAreas: true, user: true },
  });

  return (
    <Card>
      <h2 className="text-xl font-semibold text-foreground">{profile?.businessName ?? "Profil professionnel"}</h2>
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <p className="text-sm text-muted-foreground">Email: {profile?.user.email}</p>
        <p className="text-sm text-muted-foreground">SIRET: {profile?.siret}</p>
        <p className="text-sm text-muted-foreground">
          Metiers: {profile?.categories.map((item) => item.category.name).join(", ") || "Aucun"}
        </p>
        <p className="text-sm text-muted-foreground">
          Zones: {profile?.serviceAreas.map((item) => item.city).join(", ") || "Aucune"}
        </p>
      </div>
      <p className="mt-5 text-sm leading-7 text-muted-foreground">{profile?.bio ?? "Ajoutez une description pour rassurer les clients."}</p>
    </Card>
  );
}
