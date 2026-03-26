import { EmptyState } from "@/components/shared/empty-state";
import { QuoteCard } from "@/components/quotes/quote-card";
import { auth } from "@/lib/auth";
import { getQuotesForUser } from "@/lib/queries/requests";

export const dynamic = "force-dynamic";

export default async function ProfessionalQuotesPage() {
  const session = await auth();
  const quotes = await getQuotesForUser({ userId: session!.user.id, role: session!.user.role });

  if (!quotes.length) {
    return <EmptyState title="Aucun devis envoye" description="Les devis crees depuis les demandes apparaitront ici." />;
  }

  const items = quotes as Array<any>;

  return (
    <div className="grid gap-4">
      {items.map((quote) => (
        <QuoteCard key={quote.id} quote={quote} />
      ))}
    </div>
  );
}
