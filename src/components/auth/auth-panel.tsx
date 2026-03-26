import type { ReactNode } from "react";

import { Card } from "@/components/ui/card";

export function AuthPanel({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <Card className="mx-auto max-w-2xl">
      <div className="mb-8">
        <h1 className="text-3xl font-semibold text-foreground">{title}</h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">{subtitle}</p>
      </div>
      {children}
    </Card>
  );
}
