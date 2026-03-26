import { EmptyState } from "@/components/shared/empty-state";
import { RequestCard } from "@/components/requests/request-card";
import { auth } from "@/lib/auth";
import { getProfessionalRequests } from "@/lib/queries/requests";

export const dynamic = "force-dynamic";

export default async function ProfessionalRequestsPage() {
  const session = await auth();
  const recipients = await getProfessionalRequests(session!.user.id);

  if (!recipients.length) {
    return <EmptyState title="Aucune demande disponible" description="Les demandes compatibles avec vos metiers et votre zone apparaitront ici." />;
  }

  return (
    <div className="grid gap-4">
      {recipients.map((recipient) => (
        <RequestCard
          key={recipient.id}
          request={recipient.request}
          quotesCount={recipient.request._count.quotes}
          href={`/pro/demandes/${recipient.request.id}`}
        />
      ))}
    </div>
  );
}
