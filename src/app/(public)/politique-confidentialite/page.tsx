import { SectionHeading } from "@/components/shared/section-heading";
import { Card } from "@/components/ui/card";

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-16 sm:px-6 lg:px-8">
      <SectionHeading eyebrow="RGPD" title="Politique de confidentialite" />
      <Card>
        <p className="text-sm leading-7 text-muted-foreground">
          La plateforme collecte les donnees necessaires a l&apos;authentification, la mise en relation, la messagerie, les
          avis et la moderation. Les medias clients sont proteges, journalises et accessibles uniquement aux parties
          autorisees.
        </p>
      </Card>
    </div>
  );
}
