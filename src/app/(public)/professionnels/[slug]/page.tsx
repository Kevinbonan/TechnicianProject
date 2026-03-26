import { notFound } from "next/navigation";

import { SectionHeading } from "@/components/shared/section-heading";
import { Card } from "@/components/ui/card";
import { getProfessionalBySlug } from "@/lib/queries/public";

export const dynamic = "force-dynamic";

export default async function ProfessionalProfilePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const professional = await getProfessionalBySlug(slug).catch(() => null);
  if (!professional) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-16 sm:px-6 lg:px-8">
      <SectionHeading
        eyebrow="Profil professionnel"
        title={professional.businessName}
        description={professional.bio ?? "Profil professionnel verifie et disponible via la plateforme."}
      />
      <div className="grid gap-6 lg:grid-cols-[1fr_.7fr]">
        <Card>
          <h2 className="text-xl font-semibold text-foreground">Informations clefs</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-secondary">Metiers</p>
              <p className="mt-2 text-sm text-foreground">
                {professional.categories.map((item) => item.category.name).join(", ")}
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-secondary">Zones</p>
              <p className="mt-2 text-sm text-foreground">{professional.serviceAreas.map((item) => item.city).join(", ")}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-secondary">Experience</p>
              <p className="mt-2 text-sm text-foreground">{professional.yearsExperience ?? 0} ans</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-secondary">Tarif indicatif</p>
              <p className="mt-2 text-sm text-foreground">
                {professional.hourlyRate ? `${professional.hourlyRate.toString()} EUR / h` : "A discuter"}
              </p>
            </div>
          </div>
        </Card>
        <Card>
          <h2 className="text-xl font-semibold text-foreground">Avis recents</h2>
          <div className="mt-5 space-y-4">
            {professional.reviews.length ? (
              professional.reviews.map((review) => (
                <div key={review.id} className="rounded-3xl bg-background p-4">
                  <p className="font-medium text-foreground">{review.rating}/5</p>
                  <p className="mt-2 text-sm text-muted-foreground">{review.comment ?? "Aucun commentaire detaille."}</p>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">Aucun avis public pour le moment.</p>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
