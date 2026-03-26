import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-10 text-sm text-muted-foreground sm:px-6 lg:grid-cols-3 lg:px-8">
        <div className="space-y-3">
          <p className="text-base font-semibold text-foreground">Artisans Connect</p>
          <p>Plateforme de mise en relation locale pour depanner, chiffrer et planifier des travaux sans appels inutiles.</p>
        </div>
        <div className="space-y-2">
          <p className="font-semibold text-foreground">Navigation</p>
          <Link href="/mentions-legales" className="block">
            Mentions legales
          </Link>
          <Link href="/politique-confidentialite" className="block">
            Politique de confidentialite
          </Link>
          <Link href="/cgu-cgv" className="block">
            CGU / CGV
          </Link>
        </div>
        <div className="space-y-2">
          <p className="font-semibold text-foreground">Contact</p>
          <p>support@artisans-connect.fr</p>
          <p>Paris, Lyon, Marseille et extension locale progressive.</p>
        </div>
      </div>
    </footer>
  );
}
