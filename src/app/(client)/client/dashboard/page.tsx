import Link from "next/link";

import { EmptyState } from "@/components/shared/empty-state";
import { StatCard } from "@/components/shared/stat-card";
import { RequestCard } from "@/components/requests/request-card";
import { Button } from "@/components/ui/button";
import { auth } from "@/lib/auth";
import { getClientDashboardMetrics } from "@/lib/queries/dashboard";
import { getClientRequests } from "@/lib/queries/requests";

export const dynamic = "force-dynamic";

export default async function ClientDashboardPage() {
  const session = await auth();
  const userId = session!.user.id;
  const [metrics, requests] = await Promise.all([
    getClientDashboardMetrics(userId),
    getClientRequests(userId),
  ]);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Demandes en cours" value={metrics.openRequests} hint="Demandes en diffusion ou en intervention" />
        <StatCard label="Devis a traiter" value={metrics.pendingQuotes} hint="Devis recus et encore actifs" />
        <StatCard label="Devis acceptes" value={metrics.acceptedQuotes} hint="Prestations confirmee ou en cours" />
        <StatCard label="Messages non lus" value={metrics.unreadMessages} hint="Conversations avec les professionnels" />
      </div>
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-2xl font-semibold text-foreground">Dernieres demandes</h2>
        <Link href="/client/demandes/nouvelle">
          <Button>Nouvelle demande</Button>
        </Link>
      </div>
      <div className="grid gap-4">
        {requests.length ? (
          requests.slice(0, 4).map((request) => (
            <RequestCard
              key={request.id}
              request={request}
              quotesCount={request._count.quotes}
              href={`/client/demandes/${request.id}`}
            />
          ))
        ) : (
          <EmptyState
            title="Aucune demande pour le moment"
            description="Creez votre premiere demande pour commencer a recevoir des reponses qualifiees."
            ctaLabel="Creer une demande"
            ctaHref="/client/demandes/nouvelle"
          />
        )}
      </div>
    </div>
  );
}
