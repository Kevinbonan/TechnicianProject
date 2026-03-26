import { EmptyState } from "@/components/shared/empty-state";
import { StatCard } from "@/components/shared/stat-card";
import { RequestCard } from "@/components/requests/request-card";
import { auth } from "@/lib/auth";
import { getProfessionalDashboardMetrics } from "@/lib/queries/dashboard";
import { getProfessionalRequests } from "@/lib/queries/requests";

export const dynamic = "force-dynamic";

export default async function ProfessionalDashboardPage() {
  const session = await auth();
  const [metrics, recipients] = await Promise.all([
    getProfessionalDashboardMetrics(session!.user.id),
    getProfessionalRequests(session!.user.id),
  ]);

  if (!metrics) {
    return <EmptyState title="Profil professionnel manquant" description="Terminez l'onboarding du profil professionnel pour activer le dashboard." />;
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Demandes recues" value={metrics.openRequests} hint="Demandes compatibles et visibles" />
        <StatCard label="Devis envoyes" value={metrics.pendingQuotes} hint="En attente de retour client" />
        <StatCard label="Devis acceptes" value={metrics.acceptedQuotes} hint="Chantiers confirmes" />
        <StatCard label="Messages non lus" value={metrics.unreadMessages} hint="Conversations a reprendre" />
      </div>
      {!metrics.approved ? (
        <EmptyState title="Compte en validation" description="Votre compte doit etre approuve par un administrateur avant de recevoir les demandes diffusees." />
      ) : null}
      <div className="grid gap-4">
        {recipients.length ? (
          recipients.slice(0, 4).map((recipient) => (
            <RequestCard
              key={recipient.id}
              request={recipient.request}
              quotesCount={recipient.request._count.quotes}
              href={`/pro/demandes/${recipient.request.id}`}
            />
          ))
        ) : (
          <EmptyState title="Aucune demande attribuee" description="Les demandes correspondantes a vos metiers et zones apparaitront ici." />
        )}
      </div>
    </div>
  );
}
