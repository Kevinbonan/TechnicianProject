import { Card } from "@/components/ui/card";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function ProfessionalSettingsPage() {
  const session = await auth();
  const profile = await prisma.professionalProfile.findUnique({
    where: { userId: session!.user.id },
  });

  return (
    <Card>
      <h2 className="text-xl font-semibold text-foreground">Parametres du compte</h2>
      <p className="mt-4 text-sm text-muted-foreground">
        Etat du compte: {profile?.approvalStatus ?? "Non defini"} - Disponible pour nouvelles demandes:{" "}
        {profile?.availableForNewRequests ? "Oui" : "Non"}
      </p>
      <p className="mt-3 text-sm text-muted-foreground">
        Les formulaires de parametrage pourront evoluer sur cette base sans changer le modele de donnees principal.
      </p>
    </Card>
  );
}
