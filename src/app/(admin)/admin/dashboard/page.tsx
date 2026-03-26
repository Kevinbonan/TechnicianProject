import { StatCard } from "@/components/shared/stat-card";
import { Card } from "@/components/ui/card";
import { getAdminDashboardMetrics, getUserRoleSummary } from "@/lib/queries/dashboard";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const [metrics, roles] = await Promise.all([getAdminDashboardMetrics(), getUserRoleSummary()]);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Utilisateurs" value={metrics.users} hint="Tous roles confondus" />
        <StatCard label="Pros en attente" value={metrics.professionalsPending} hint="Comptes a verifier" />
        <StatCard label="Demandes actives" value={metrics.activeRequests} hint="Demandes publiees ou en cours" />
        <StatCard label="Devis envoyes" value={metrics.quotesSent} hint="Devis en attente de decision" />
        <StatCard label="Avis signales" value={metrics.reviewsFlagged} hint="Moderation recommandee" />
      </div>
      <Card>
        <h2 className="text-xl font-semibold text-foreground">Repartition des roles</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <p className="rounded-2xl bg-background px-4 py-3 text-sm text-muted-foreground">Clients: {roles.clients}</p>
          <p className="rounded-2xl bg-background px-4 py-3 text-sm text-muted-foreground">Professionnels: {roles.professionals}</p>
          <p className="rounded-2xl bg-background px-4 py-3 text-sm text-muted-foreground">Admins: {roles.admins}</p>
        </div>
      </Card>
    </div>
  );
}
