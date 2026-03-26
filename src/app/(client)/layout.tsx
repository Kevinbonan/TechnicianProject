import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { DashboardShell } from "@/components/layout/dashboard-shell";
import { auth } from "@/lib/auth";

const nav = [
  { href: "/client/dashboard", label: "Dashboard" },
  { href: "/client/demandes", label: "Mes demandes" },
  { href: "/client/devis", label: "Mes devis" },
  { href: "/client/messages", label: "Messagerie" },
  { href: "/client/avis", label: "Mes avis" },
  { href: "/client/profil", label: "Profil" },
];

export default async function ClientLayout({ children }: { children: ReactNode }) {
  const session = await auth();
  if (!session?.user) {
    redirect("/connexion");
  }

  return (
    <DashboardShell title="Espace client" subtitle="Pilotez vos demandes et comparez vos devis." nav={nav}>
      {children}
    </DashboardShell>
  );
}
