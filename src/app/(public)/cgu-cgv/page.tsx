import { SectionHeading } from "@/components/shared/section-heading";
import { Card } from "@/components/ui/card";

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-16 sm:px-6 lg:px-8">
      <SectionHeading eyebrow="Conditions" title="CGU / CGV" />
      <Card>
        <p className="text-sm leading-7 text-muted-foreground">
          Les CGU/CGV cadrent l&apos;usage de la plateforme, la responsabilite des utilisateurs, la diffusion des demandes,
          les regles de moderation et les futures conditions commerciales en cas d&apos;extension marketplace payante.
        </p>
      </Card>
    </div>
  );
}
