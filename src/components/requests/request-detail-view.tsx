import { Role } from "@prisma/client";

import { StatusBadge } from "@/components/shared/status-badge";
import { Card } from "@/components/ui/card";
import { formatCurrency, formatDate } from "@/lib/utils";

export function RequestDetailView({
  request,
  role,
}: {
  request: {
    id: string;
    title: string;
    description: string;
    citySnapshot: string;
    postalCodeSnapshot: string;
    status: string;
    urgency: string;
    budgetMin: unknown;
    budgetMax: unknown;
    preferredStartDate: Date | null;
    preferredEndDate: Date | null;
    availabilityNotes: string | null;
    media: { id: string; fileName: string; url: string; thumbnailUrl: string | null; type: string }[];
    recipients: { id: string; recipientStatus: string; professional: { businessName: string } }[];
    quotes: {
      id: string;
      status: string;
      type: string;
      totalAmount: unknown;
      message: string | null;
      professional: { businessName: string };
    }[];
  };
  role: Role;
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-[1.25fr_.75fr]">
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-semibold text-foreground">{request.title}</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {request.citySnapshot} {request.postalCodeSnapshot}
            </p>
          </div>
          <div className="flex gap-2">
            <StatusBadge status={request.status as never} />
            <StatusBadge status={request.urgency as never} />
          </div>
        </div>
        <p className="mt-6 whitespace-pre-line text-sm leading-7 text-muted-foreground">{request.description}</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-3xl bg-background p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-secondary">Budget</p>
            <p className="mt-2 text-lg font-semibold text-foreground">
              {request.budgetMin || request.budgetMax
                ? `${formatCurrency(Number(request.budgetMin ?? 0))} - ${formatCurrency(Number(request.budgetMax ?? 0))}`
                : "Non precise"}
            </p>
          </div>
          <div className="rounded-3xl bg-background p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-secondary">Disponibilites</p>
            <p className="mt-2 text-sm text-foreground">
              {request.preferredStartDate ? formatDate(request.preferredStartDate) : "A convenir"}
              {request.preferredEndDate ? ` au ${formatDate(request.preferredEndDate)}` : ""}
            </p>
          </div>
        </div>
        {request.availabilityNotes ? (
          <div className="mt-6 rounded-3xl border border-border bg-background p-4">
            <p className="text-sm text-muted-foreground">{request.availabilityNotes}</p>
          </div>
        ) : null}
      </Card>
      <div className="space-y-6">
        <Card>
          <h3 className="text-lg font-semibold text-foreground">Medias</h3>
          <div className="mt-4 grid gap-3">
            {request.media.length ? (
              request.media.map((asset) => (
                <a
                  key={asset.id}
                  href={asset.url}
                  className="rounded-2xl border border-border bg-background px-4 py-3 text-sm text-foreground"
                  target="_blank"
                  rel="noreferrer"
                >
                  {asset.fileName} ({asset.type})
                </a>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">Aucun media joint.</p>
            )}
          </div>
        </Card>
        {role === Role.PROFESSIONAL ? (
          <Card>
            <h3 className="text-lg font-semibold text-foreground">Destinataires</h3>
            <div className="mt-4 space-y-3">
              {request.recipients.map((recipient) => (
                <div key={recipient.id} className="flex items-center justify-between rounded-2xl bg-background px-4 py-3">
                  <span className="text-sm text-foreground">{recipient.professional.businessName}</span>
                  <StatusBadge status={recipient.recipientStatus as never} />
                </div>
              ))}
            </div>
          </Card>
        ) : null}
        <Card>
          <h3 className="text-lg font-semibold text-foreground">Devis recus</h3>
          <div className="mt-4 space-y-3">
            {request.quotes.length ? (
              request.quotes.map((quote) => (
                <div key={quote.id} className="rounded-3xl border border-border bg-background p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-medium text-foreground">{quote.professional.businessName}</p>
                    <StatusBadge status={quote.status as never} />
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">{quote.type}</p>
                  <p className="mt-2 text-xl font-semibold text-foreground">{formatCurrency(Number(quote.totalAmount))}</p>
                  {quote.message ? <p className="mt-3 text-sm text-muted-foreground">{quote.message}</p> : null}
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">Aucun devis pour le moment.</p>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
