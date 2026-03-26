import Link from "next/link";

import { Button } from "@/components/ui/button";

const publicLinks = [
  { href: "/comment-ca-marche", label: "Comment ca marche" },
  { href: "/metiers", label: "Metiers" },
  { href: "/devenir-professionnel", label: "Devenir professionnel" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 py-4 sm:px-6 lg:px-8">
        <Link href="/" className="text-lg font-semibold tracking-tight text-foreground">
          Artisans Connect
        </Link>
        <nav className="hidden items-center gap-6 md:flex">
          {publicLinks.map((link) => (
            <Link key={link.href} href={link.href} className="text-sm text-muted-foreground transition hover:text-foreground">
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <Link href="/connexion" className="text-sm font-medium text-foreground">
            Connexion
          </Link>
          <Link href="/inscription/client">
            <Button size="sm">Demarrer</Button>
          </Link>
        </div>
      </div>
    </header>
  );
}
