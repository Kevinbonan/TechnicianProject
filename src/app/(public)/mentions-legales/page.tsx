import { SectionHeading } from "@/components/shared/section-heading";
import { Card } from "@/components/ui/card";

export default function LegalNoticePage() {
  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-16 sm:px-6 lg:px-8">
      <SectionHeading eyebrow="Legal" title="Mentions legales" />
      <Card>
        <p className="text-sm leading-7 text-muted-foreground">
          Cette page regroupe l&apos;editeur du site, l&apos;hebergeur, les contacts legaux et les obligations d&apos;information du
          service. Les champs definitifs seront completes selon la structure societaire du lancement.
        </p>
      </Card>
    </div>
  );
}
