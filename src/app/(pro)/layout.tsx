import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { DashboardShell } from "@/components/layout/dashboard-shell";
import { auth } from "@/lib/auth";

const nav = [
  { href: "/pro/dashboard", label: "Dashboard" },
  { href: "/pro/demandes", label: "Demandes" },
  { href: "/pro/devis", label: "Devis" },
  { href: "/pro/messages", label: "Messagerie" },
  { href: "/pro/planning", label: "Planning" },
  { href: "/pro/portfolio", label: "Portfolio" },
  { href: "/pro/profil", label: "Profil" },
  { href: "/pro/parametres", label: "Parametres" },
];

export default async function ProfessionalLayout({ children }: { children: ReactNode }) {
  const session = await auth();
  if (!session?.user) {
    redirect("/connexion");
  }

  return (
    <DashboardShell title="Espace professionnel" subtitle="Recevez, qualifiez et transformez vos demandes en chantiers." nav={nav}>
      {children}
    </DashboardShell>
  );
}
