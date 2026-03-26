import { SectionHeading } from "@/components/shared/section-heading";
import { Card } from "@/components/ui/card";
import { faqItems } from "@/lib/data";

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-16 sm:px-6 lg:px-8">
      <SectionHeading eyebrow="FAQ" title="Questions frequentes" />
      {faqItems.map((item) => (
        <Card key={item.question}>
          <h2 className="text-xl font-semibold text-foreground">{item.question}</h2>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">{item.answer}</p>
        </Card>
      ))}
    </div>
  );
}
