import { QuoteStatus } from "@prisma/client";

import { StatusBadge } from "@/components/shared/status-badge";
import { Card } from "@/components/ui/card";
import { formatCurrency, formatDate } from "@/lib/utils";

export function QuoteCard({
  quote,
  canAccept,
}: {
  quote: {
    id: string;
    type: string;
    status: QuoteStatus;
    totalAmount: unknown;
    message: string | null;
    createdAt: Date;
    request: { title: string };
    professional?: { businessName: string } | null;
    items?: { id: string; label: string; quantity: unknown; unit: string | null; lineTotal: unknown }[];
  };
  canAccept?: boolean;
}) {
  return (
    <Card>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-secondary">{quote.request.title}</p>
          <h3 className="mt-2 text-xl font-semibold text-foreground">{quote.professional?.businessName ?? "Votre devis"}</h3>
          <p className="mt-2 text-sm text-muted-foreground">{quote.type}</p>
        </div>
        <StatusBadge status={quote.status} />
      </div>
      <p className="mt-5 text-3xl font-semibold text-foreground">{formatCurrency(Number(quote.totalAmount))}</p>
      <p className="mt-2 text-sm text-muted-foreground">Cree le {formatDate(quote.createdAt)}</p>
      {quote.message ? <p className="mt-4 text-sm text-muted-foreground">{quote.message}</p> : null}
      {quote.items?.length ? (
        <div className="mt-5 space-y-2 rounded-3xl bg-background p-4">
          {quote.items.map((item) => (
            <div key={item.id} className="flex items-center justify-between gap-3 text-sm">
              <span className="text-foreground">
                {item.label} x{Number(item.quantity)} {item.unit ?? ""}
              </span>
              <span className="font-medium text-foreground">{formatCurrency(Number(item.lineTotal))}</span>
            </div>
          ))}
        </div>
      ) : null}
      {canAccept && quote.status === QuoteStatus.SENT ? (
        <form action={`/api/quotes/${quote.id}/accept`} method="post" className="mt-5">
          <button className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:bg-[#a14f22]">
            Accepter ce devis
          </button>
        </form>
      ) : null}
    </Card>
  );
}
