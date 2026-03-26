import { notFound } from "next/navigation";
import { Role } from "@prisma/client";

import { RequestDetailView } from "@/components/requests/request-detail-view";
import { ReviewForm } from "@/components/reviews/review-form";
import { Card } from "@/components/ui/card";
import { auth } from "@/lib/auth";
import { getRequestDetailForUser } from "@/lib/queries/requests";

export const dynamic = "force-dynamic";

export default async function ClientRequestDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  const request = await getRequestDetailForUser({
    requestId: id,
    userId: session!.user.id,
    role: Role.CLIENT,
  });

  if (!request) {
    notFound();
  }

  const acceptedQuote = request.quotes.find((quote) => quote.id === request.acceptedQuoteId);

  return (
    <div className="space-y-6">
      <RequestDetailView request={request as never} role={Role.CLIENT} />
      {request.status === "COMPLETED" && acceptedQuote && !request.reviews.length ? (
        <Card>
          <h2 className="text-xl font-semibold text-foreground">Laisser un avis</h2>
          <div className="mt-5">
            <ReviewForm requestId={request.id} quoteId={acceptedQuote.id} professionalId={acceptedQuote.professionalId} />
          </div>
        </Card>
      ) : null}
    </div>
  );
}
