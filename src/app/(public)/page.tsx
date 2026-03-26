import Link from "next/link";

import { SectionHeading } from "@/components/shared/section-heading";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { categoriesSeed, howItWorksSteps } from "@/lib/data";
import { getFeaturedProfessionals } from "@/lib/queries/public";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const professionals = await getFeaturedProfessionals(3).catch(() => []);

  return (
    <div className="space-y-24 pb-24">
      <section className="mx-auto max-w-7xl px-4 pb-10 pt-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.15fr_.85fr] lg:items-center">
          <div className="space-y-7">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-secondary">Devis par photos et videos</p>
            <h1 className="max-w-3xl text-5xl font-semibold leading-tight text-foreground md:text-6xl">
              Trouver le bon artisan sans interrompre votre journee.
            </h1>
            <p className="max-w-2xl text-lg leading-8 text-muted-foreground">
              Les clients decrivent leur besoin, joignent des medias et recoivent des devis qualifiés. Les professionnels
              analysent calmement, repondent vite et organisent leurs interventions sans telephone incessant.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link href="/inscription/client">
                <Button size="lg">Creer une demande</Button>
              </Link>
              <Link href="/devenir-professionnel">
                <Button variant="outline" size="lg">
                  Devenir professionnel
                </Button>
              </Link>
            </div>
          </div>
          <Card className="bg-hero">
            <div className="space-y-5">
              <div className="rounded-3xl bg-white/80 p-5">
                <p className="text-sm font-medium text-muted-foreground">Client</p>
                <p className="mt-2 font-semibold text-foreground">Fuite sous evier, besoin urgent</p>
                <p className="mt-2 text-sm text-muted-foreground">3 photos + 1 video, Paris 11e, budget indicatif 180-350 EUR</p>
              </div>
              <div className="rounded-3xl bg-white/80 p-5">
                <p className="text-sm font-medium text-muted-foreground">Professionnel</p>
                <p className="mt-2 font-semibold text-foreground">Estimation rapide: remplacement siphon et verifications</p>
                <p className="mt-2 text-sm text-muted-foreground">Disponibilite demain matin, devis detaille envoye en 4 minutes.</p>
              </div>
              <div className="rounded-3xl bg-white/80 p-5">
                <p className="text-sm font-medium text-muted-foreground">Plateforme</p>
                <p className="mt-2 font-semibold text-foreground">Messagerie integree, suivi des statuts, avis apres intervention</p>
              </div>
            </div>
          </Card>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Metiers"
          title="Categories extensibles pour le depannage et les chantiers"
          description="Une base solide pour la plomberie, l'electricite, la peinture et les autres specialites a ajouter au fil du lancement."
        />
        <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {categoriesSeed.map((category) => (
            <Card key={category.slug}>
              <h3 className="text-xl font-semibold text-foreground">{category.name}</h3>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">{category.description}</p>
              <Link href={`/metiers/${category.slug}`} className="mt-5 inline-block text-sm font-medium text-secondary">
                Explorer la categorie
              </Link>
            </Card>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Workflow"
          title="Un parcours asynchrone, clair et mobile"
          description="Le client gagne du temps, et l'artisan recoit une demande deja qualifiee avant de rappeler si necessaire."
        />
        <div className="mt-10 grid gap-4 lg:grid-cols-3">
          {howItWorksSteps.map((step) => (
            <Card key={step.title}>
              <h3 className="text-xl font-semibold text-foreground">{step.title}</h3>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">{step.description}</p>
            </Card>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Pros en avant"
          title="Des profils pensés pour inspirer confiance"
          description="Portfolio, zone d'intervention, statut de validation et specialites visibles des la fiche publique."
        />
        <div className="mt-10 grid gap-4 lg:grid-cols-3">
          {professionals.length
            ? professionals.map((professional) => (
                <Card key={professional.id}>
                  <h3 className="text-xl font-semibold text-foreground">{professional.businessName}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{professional.serviceAreas[0]?.city ?? "Zone a definir"}</p>
                  <p className="mt-4 line-clamp-3 text-sm leading-7 text-muted-foreground">{professional.bio ?? "Profil en cours de completude."}</p>
                  <Link href={`/professionnels/${professional.slug}`} className="mt-5 inline-block text-sm font-medium text-secondary">
                    Voir le profil
                  </Link>
                </Card>
              ))
            : Array.from({ length: 3 }).map((_, index) => (
                <Card key={index}>
                  <h3 className="text-xl font-semibold text-foreground">Professionnel en vedette</h3>
                  <p className="mt-2 text-sm text-muted-foreground">Profil visible apres seed et premiere moderation.</p>
                </Card>
              ))}
        </div>
      </section>
    </div>
  );
}
