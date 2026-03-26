import { EmptyState } from "@/components/shared/empty-state";
import { RequestCard } from "@/components/requests/request-card";
import { auth } from "@/lib/auth";
import { getClientRequests } from "@/lib/queries/requests";

export const dynamic = "force-dynamic";

export default async function ClientRequestsPage() {
  const session = await auth();
  const requests = await getClientRequests(session!.user.id);

  if (!requests.length) {
    return (
      <EmptyState
        title="Aucune demande publiee"
        description="Votre historique apparaitra ici des la premiere demande."
        ctaLabel="Creer une demande"
        ctaHref="/client/demandes/nouvelle"
      />
    );
  }

  return (
    <div className="grid gap-4">
      {requests.map((request) => (
        <RequestCard
          key={request.id}
          request={request}
          quotesCount={request._count.quotes}
          href={`/client/demandes/${request.id}`}
        />
      ))}
    </div>
  );
}
