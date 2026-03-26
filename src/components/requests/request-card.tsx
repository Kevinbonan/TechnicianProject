import Link from "next/link";
import type { Category, ServiceRequest, ServiceRequestStatus } from "@prisma/client";

import { StatusBadge } from "@/components/shared/status-badge";
import { Card } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";

export function RequestCard({
  request,
  quotesCount,
  href,
}: {
  request: ServiceRequest & { category: Category };
  quotesCount: number;
  href: string;
}) {
  return (
    <Link href={href}>
      <Card className="transition hover:-translate-y-0.5 hover:border-primary/40">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-secondary">{request.category.name}</p>
            <h3 className="text-xl font-semibold text-foreground">{request.title}</h3>
          </div>
          <StatusBadge status={request.status as ServiceRequestStatus} />
        </div>
        <p className="mt-4 line-clamp-2 text-sm text-muted-foreground">{request.description}</p>
        <div className="mt-5 flex flex-wrap gap-4 text-sm text-muted-foreground">
          <span>{request.citySnapshot}</span>
          <span>{quotesCount} devis</span>
          <span>{formatDate(request.createdAt)}</span>
        </div>
      </Card>
    </Link>
  );
}
