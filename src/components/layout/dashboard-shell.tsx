import Link from "next/link";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function DashboardShell({
  title,
  subtitle,
  nav,
  children,
}: {
  title: string;
  subtitle: string;
  nav: { href: string; label: string; active?: boolean }[];
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 lg:grid-cols-[260px_1fr] lg:px-8">
        <aside className="rounded-[28px] border border-border bg-card p-5 shadow-soft">
          <div className="mb-8">
            <p className="text-lg font-semibold text-foreground">Artisans Connect</p>
            <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
          </div>
          <nav className="space-y-2">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "block rounded-2xl px-4 py-3 text-sm transition",
                  item.active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </aside>
        <main className="space-y-6">
          <div className="rounded-[28px] border border-border bg-card p-6 shadow-soft">
            <h1 className="text-3xl font-semibold text-foreground">{title}</h1>
            <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}
