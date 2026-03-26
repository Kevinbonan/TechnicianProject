import { NotificationType, QuoteStatus, Role, ServiceRequestStatus } from "@prisma/client";
import { NextResponse } from "next/server";

import { apiError, requireApiSession } from "@/lib/api";
import { prisma } from "@/lib/db";
import { notifyUser } from "@/lib/notifications";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const session = await requireApiSession([Role.CLIENT]);
    const quote = await prisma.quote.findUnique({
      where: { id },
      include: {
        request: true,
        professional: { include: { user: true } },
      },
    });

    if (!quote || quote.request.clientId !== session.user.id) {
      return NextResponse.json({ error: "Devis introuvable." }, { status: 404 });
    }

    await prisma.$transaction([
      prisma.quote.update({
        where: { id: quote.id },
        data: {
          status: QuoteStatus.ACCEPTED,
          acceptedAt: new Date(),
        },
      }),
      prisma.quote.updateMany({
        where: {
          requestId: quote.requestId,
          id: { not: quote.id },
          status: { in: [QuoteStatus.SENT, QuoteStatus.VIEWED] },
        },
        data: {
          status: QuoteStatus.DECLINED,
          declinedAt: new Date(),
        },
      }),
      prisma.serviceRequest.update({
        where: { id: quote.requestId },
        data: {
          status: ServiceRequestStatus.QUOTE_ACCEPTED,
          acceptedQuoteId: quote.id,
        },
      }),
    ]);

    await notifyUser({
      userId: quote.professional.userId,
      type: NotificationType.QUOTE_ACCEPTED,
      title: "Devis accepte",
      body: `Votre devis pour "${quote.request.title}" a ete accepte.`,
      link: `/pro/demandes/${quote.requestId}`,
      email: quote.professional.user.email,
      realtimeChannel: `private-user-${quote.professional.userId}`,
    });

    const referer = request.headers.get("referer") ?? "/client/devis";
    return NextResponse.redirect(new URL(referer, request.url));
  } catch (error) {
    return apiError(error);
  }
}
