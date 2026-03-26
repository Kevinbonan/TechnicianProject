import { NotificationType, QuoteStatus, RecipientStatus, Role, ServiceRequestStatus } from "@prisma/client";
import { NextResponse } from "next/server";

import { apiError, requireApiSession } from "@/lib/api";
import { prisma } from "@/lib/db";
import { notifyUser } from "@/lib/notifications";
import { createQuoteSchema } from "@/lib/validations/quote";

export async function GET() {
  try {
    const session = await requireApiSession();

    if (session.user.role === Role.CLIENT) {
      const quotes = await prisma.quote.findMany({
        where: { request: { clientId: session.user.id } },
        include: { request: true, professional: true, items: true },
        orderBy: { createdAt: "desc" },
      });

      return NextResponse.json({ quotes });
    }

    if (session.user.role === Role.PROFESSIONAL) {
      const profile = await prisma.professionalProfile.findUnique({
        where: { userId: session.user.id },
        select: { id: true },
      });

      const quotes = await prisma.quote.findMany({
        where: { professionalId: profile?.id ?? "" },
        include: { request: true, items: true },
        orderBy: { createdAt: "desc" },
      });

      return NextResponse.json({ quotes });
    }

    const quotes = await prisma.quote.findMany({
      include: { request: true, professional: true, items: true },
      orderBy: { createdAt: "desc" },
      take: 100,
    });

    return NextResponse.json({ quotes });
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireApiSession([Role.PROFESSIONAL]);
    const body = await request.json();
    const parsed = createQuoteSchema.parse(body);

    const professional = await prisma.professionalProfile.findUnique({
      where: { userId: session.user.id },
      include: { user: true },
    });

    if (!professional) {
      return NextResponse.json({ error: "Profil professionnel introuvable." }, { status: 404 });
    }

    const serviceRequest = await prisma.serviceRequest.findUnique({
      where: { id: parsed.requestId },
      include: {
        recipients: true,
        client: true,
        conversations: true,
      },
    });

    if (!serviceRequest) {
      return NextResponse.json({ error: "Demande introuvable." }, { status: 404 });
    }

    const canQuote =
      serviceRequest.targetProfessionalId === professional.id ||
      serviceRequest.recipients.some((recipient) => recipient.professionalId === professional.id);

    if (!canQuote) {
      return NextResponse.json({ error: "Cette demande n'est pas disponible pour ce professionnel." }, { status: 403 });
    }

    const existingQuote = await prisma.quote.findFirst({
      where: {
        requestId: parsed.requestId,
        professionalId: professional.id,
        status: { notIn: [QuoteStatus.DECLINED, QuoteStatus.WITHDRAWN, QuoteStatus.EXPIRED] },
      },
      select: { id: true },
    });

    if (existingQuote) {
      return NextResponse.json({ error: "Un devis existe deja pour cette demande." }, { status: 409 });
    }

    const subtotal = parsed.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
    const total = subtotal + parsed.taxAmount + parsed.travelFee;

    const quote = await prisma.$transaction(async (tx) => {
      const createdQuote = await tx.quote.create({
        data: {
          requestId: parsed.requestId,
          professionalId: professional.id,
          type: parsed.type,
          status: QuoteStatus.SENT,
          subtotalAmount: subtotal,
          taxAmount: parsed.taxAmount,
          travelFee: parsed.travelFee,
          totalAmount: total,
          message: parsed.message ?? null,
          validUntil: parsed.validUntil ? new Date(parsed.validUntil) : null,
          estimatedStartDate: parsed.estimatedStartDate ? new Date(parsed.estimatedStartDate) : null,
          estimatedDurationHours: parsed.estimatedDurationHours ?? null,
          visitRequired: parsed.visitRequired,
          sentAt: new Date(),
          items: {
            createMany: {
              data: parsed.items.map((item, index) => ({
                label: item.label,
                description: item.description ?? null,
                quantity: item.quantity,
                unit: item.unit ?? null,
                unitPrice: item.unitPrice,
                lineTotal: item.quantity * item.unitPrice,
                sortOrder: index,
              })),
            },
          },
        },
      });

      await tx.serviceRequest.update({
        where: { id: parsed.requestId },
        data: { status: ServiceRequestStatus.QUOTES_RECEIVED },
      });

      await tx.conversation.upsert({
        where: {
          requestId_clientId_professionalId: {
            requestId: parsed.requestId,
            clientId: serviceRequest.clientId,
            professionalId: professional.id,
          },
        },
        update: {},
        create: {
          requestId: parsed.requestId,
          clientId: serviceRequest.clientId,
          professionalId: professional.id,
        },
      });

      await tx.serviceRequestRecipient.updateMany({
        where: {
          requestId: parsed.requestId,
          professionalId: professional.id,
        },
        data: {
          recipientStatus: RecipientStatus.RESPONDED,
          respondedAt: new Date(),
        },
      });

      return createdQuote;
    });

    await notifyUser({
      userId: serviceRequest.clientId,
      type: NotificationType.NEW_QUOTE,
      title: "Nouveau devis recu",
      body: `${professional.businessName} a repondu a votre demande "${serviceRequest.title}".`,
      link: `/client/demandes/${serviceRequest.id}`,
      email: serviceRequest.client.email,
      realtimeChannel: `private-user-${serviceRequest.clientId}`,
    });

    return NextResponse.json({ quote }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
