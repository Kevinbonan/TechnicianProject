import Link from "next/link";
import { notFound } from "next/navigation";

import { SectionHeading } from "@/components/shared/section-heading";
import { Card } from "@/components/ui/card";
import { getProfessionalsByCategorySlug, getSeedCategoryBySlug } from "@/lib/queries/public";

export const dynamic = "force-dynamic";

export default async function CategoryDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = getSeedCategoryBySlug(slug);
  if (!category) {
    notFound();
  }

  const professionals = await getProfessionalsByCategorySlug(slug).catch(() => []);

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-16 sm:px-6 lg:px-8">
      <SectionHeading eyebrow="Categorie" title={category.name} description={category.description} />
      <div className="grid gap-4 lg:grid-cols-3">
        {professionals.length ? (
          professionals.map((professional) => (
            <Card key={professional.id}>
              <h2 className="text-xl font-semibold text-foreground">{professional.businessName}</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                {professional.serviceAreas.map((area) => area.city).join(", ") || "Zone a definir"}
              </p>
              <p className="mt-4 line-clamp-3 text-sm leading-7 text-muted-foreground">{professional.bio ?? "Profil en cours."}</p>
              <Link href={`/professionnels/${professional.slug}`} className="mt-5 inline-block text-sm font-medium text-secondary">
                Voir le profil
              </Link>
            </Card>
          ))
        ) : (
            <Card className="lg:col-span-3">
            <h2 className="text-xl font-semibold text-foreground">Aucun profil public pour l&apos;instant</h2>
            <p className="mt-3 text-sm text-muted-foreground">
              La categorie est prete pour le SEO et les futurs profils approuves.
            </p>
          </Card>
        )}
      </div>
    </div>
  );
}
