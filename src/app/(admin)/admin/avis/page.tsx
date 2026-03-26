import { Card } from "@/components/ui/card";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminReviewsPage() {
  const reviews = await prisma.review.findMany({
    include: { professional: true, client: true },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return (
    <div className="grid gap-4">
      {reviews.map((review) => (
        <Card key={review.id}>
          <p className="text-xl font-semibold text-foreground">{review.professional.businessName}</p>
          <p className="mt-2 text-sm text-muted-foreground">
            {review.rating}/5 - {review.status} - {review.client.email}
          </p>
          <p className="mt-3 text-sm text-muted-foreground">{review.comment ?? "Pas de commentaire."}</p>
        </Card>
      ))}
    </div>
  );
}
