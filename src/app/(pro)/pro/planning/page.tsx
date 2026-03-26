import { Card } from "@/components/ui/card";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function ProfessionalPlanningPage() {
  const session = await auth();
  const profile = await prisma.professionalProfile.findUnique({
    where: { userId: session!.user.id },
    include: { availabilities: true },
  });

  return (
    <Card>
      <h2 className="text-xl font-semibold text-foreground">Planning et disponibilites</h2>
      <div className="mt-5 space-y-3">
        {profile?.availabilities.length ? (
          profile.availabilities.map((slot) => (
            <div key={slot.id} className="rounded-2xl bg-background px-4 py-3 text-sm text-muted-foreground">
              {slot.isRecurring ? `Jour ${slot.dayOfWeek}` : slot.specificDate?.toLocaleDateString("fr-FR")} - {slot.startTime} / {slot.endTime}
            </div>
          ))
        ) : (
          <p className="text-sm text-muted-foreground">Aucune disponibilite configuree pour le moment.</p>
        )}
      </div>
    </Card>
  );
}
