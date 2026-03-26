import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { DashboardShell } from "@/components/layout/dashboard-shell";
import { auth } from "@/lib/auth";

const nav = [
  { href: "/admin/dashboard", label: "Dashboard" },
  { href: "/admin/utilisateurs", label: "Utilisateurs" },
  { href: "/admin/professionnels", label: "Professionnels" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/demandes", label: "Demandes" },
  { href: "/admin/devis", label: "Devis" },
  { href: "/admin/avis", label: "Avis" },
  { href: "/admin/parametres", label: "Parametres" },
];

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const session = await auth();
  if (!session?.user) {
    redirect("/connexion");
  }

  return (
    <DashboardShell title="Administration" subtitle="Supervisez la qualite de la marketplace et moderez les comptes." nav={nav}>
      {children}
    </DashboardShell>
  );
}
