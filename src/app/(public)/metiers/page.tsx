import Link from "next/link";

import { SectionHeading } from "@/components/shared/section-heading";
import { Card } from "@/components/ui/card";
import { categoriesSeed } from "@/lib/data";

export const metadata = {
  title: "Metiers",
};

export default function CategoriesPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-16 sm:px-6 lg:px-8">
      <SectionHeading
        eyebrow="Annuaire"
        title="Les metiers disponibles sur la plateforme"
        description="Chaque categorie ouvre vers une page indexable et un futur listing de profils locaux."
      />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {categoriesSeed.map((category) => (
          <Link key={category.slug} href={`/metiers/${category.slug}`}>
            <Card className="transition hover:border-primary/40">
              <h2 className="text-xl font-semibold text-foreground">{category.name}</h2>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">{category.description}</p>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
