import { Card } from "@/components/ui/card";
import { ReviewForm } from "@/components/reviews/review-form";
import { EmptyState } from "@/components/shared/empty-state";
import { auth } from "@/lib/auth";
import { getEligibleReviewTargets } from "@/lib/queries/requests";

export const dynamic = "force-dynamic";

export default async function ClientReviewsPage() {
  const session = await auth();
  const targets = await getEligibleReviewTargets(session!.user.id);

  if (!targets.length) {
    return <EmptyState title="Aucun avis a publier" description="Vous pourrez noter un professionnel apres une prestation terminee." />;
  }

  return (
    <div className="grid gap-4">
      {targets.map((request) => (
        <Card key={request.id}>
          <h2 className="text-xl font-semibold text-foreground">{request.title}</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Professionnel: {request.acceptedQuote?.professional.businessName ?? "Non defini"}
          </p>
          {request.acceptedQuote ? (
            <div className="mt-5">
              <ReviewForm
                requestId={request.id}
                quoteId={request.acceptedQuote.id}
                professionalId={request.acceptedQuote.professionalId}
              />
            </div>
          ) : null}
        </Card>
      ))}
    </div>
  );
}
