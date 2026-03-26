import { SectionHeading } from "@/components/shared/section-heading";
import { Card } from "@/components/ui/card";

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-16 sm:px-6 lg:px-8">
      <SectionHeading
        eyebrow="Contact"
        title="Parlons lancement, support et moderation"
        description="Une page simple en V1, evolutive ensuite vers formulaire et support ticketise."
      />
      <Card>
        <p className="text-sm leading-7 text-muted-foreground">
          Email: support@artisans-connect.fr
          <br />
          Horaires: du lundi au vendredi, 9h00 - 18h00
          <br />
          Sujets: support client, validation professionnelle, partenariats, questions legales
        </p>
      </Card>
    </div>
  );
}
