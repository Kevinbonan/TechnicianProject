import Link from "next/link";

import { SectionHeading } from "@/components/shared/section-heading";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "Devenir professionnel",
};

export default function BecomeProfessionalPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-16 sm:px-6 lg:px-8">
      <SectionHeading
        eyebrow="Pros"
        title="Recevez des demandes mieux qualifiees"
        description="Creez votre profil, renseignez vos zones d'intervention et repondez aux dossiers selon vos disponibilites."
      />
      <div className="grid gap-4 lg:grid-cols-3">
        {[
          "Moins d'appels interrompant les chantiers",
          "Devis rapides a partir de medias",
          "Messagerie et suivi de statut integres",
        ].map((item) => (
          <Card key={item}>
            <p className="text-lg font-semibold text-foreground">{item}</p>
          </Card>
        ))}
      </div>
      <Link href="/inscription/pro">
        <Button size="lg">Creer mon compte professionnel</Button>
      </Link>
    </div>
  );
}
