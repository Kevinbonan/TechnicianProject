import { SectionHeading } from "@/components/shared/section-heading";
import { Card } from "@/components/ui/card";
import { howItWorksSteps } from "@/lib/data";

export const metadata = {
  title: "Comment ca marche",
};

export default function HowItWorksPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-16 sm:px-6 lg:px-8">
      <SectionHeading
        eyebrow="Processus"
        title="Comment la plateforme fluidifie les demandes de travaux"
        description="Chaque etape reduit les aller-retours inutiles et structure la prise de decision."
      />
      <div className="grid gap-4 lg:grid-cols-3">
        {howItWorksSteps.map((step) => (
          <Card key={step.title}>
            <h2 className="text-xl font-semibold text-foreground">{step.title}</h2>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">{step.description}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
