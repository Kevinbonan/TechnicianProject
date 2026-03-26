import { Card } from "@/components/ui/card";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminQuotesPage() {
  const quotes = await prisma.quote.findMany({
    include: { request: true, professional: true },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return (
    <div className="grid gap-4">
      {quotes.map((quote) => (
        <Card key={quote.id}>
          <p className="text-xl font-semibold text-foreground">{quote.request.title}</p>
          <p className="mt-2 text-sm text-muted-foreground">
            {quote.professional.businessName} - {quote.status} - {quote.totalAmount.toString()} EUR
          </p>
        </Card>
      ))}
    </div>
  );
}
