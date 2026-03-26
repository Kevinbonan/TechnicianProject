import { QuoteStatus, Role, ServiceRequestStatus } from "@prisma/client";

import { prisma } from "@/lib/db";

export async function getClientRequests(userId: string) {
  return prisma.serviceRequest.findMany({
    where: { clientId: userId },
    include: {
      category: true,
      _count: {
        select: { quotes: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function getProfessionalRequests(userId: string) {
  const professional = await prisma.professionalProfile.findUnique({
    where: { userId },
    select: { id: true },
  });

  if (!professional) {
    return [];
  }

  return prisma.serviceRequestRecipient.findMany({
    where: { professionalId: professional.id },
    include: {
      request: {
        include: {
          category: true,
          client: true,
          media: true,
          _count: { select: { quotes: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function getRequestDetailForUser(params: { requestId: string; userId: string; role: Role }) {
  const request = await prisma.serviceRequest.findUnique({
    where: { id: params.requestId },
    include: {
      category: true,
      address: true,
      client: true,
      targetProfessional: true,
      media: true,
      recipients: {
        include: {
          professional: true,
        },
      },
      quotes: {
        include: {
          professional: true,
          items: true,
        },
        orderBy: { createdAt: "desc" },
      },
      conversations: {
        include: {
          messages: {
            take: 20,
            orderBy: { createdAt: "asc" },
            include: { sender: true },
          },
          professional: true,
        },
      },
      reviews: true,
    },
  });

  if (!request) {
    return null;
  }

  if (params.role === Role.CLIENT && request.clientId !== params.userId) {
    return null;
  }

  if (params.role === Role.PROFESSIONAL) {
    const profile = await prisma.professionalProfile.findUnique({
      where: { userId: params.userId },
      select: { id: true },
    });

    if (!profile) {
      return null;
    }

    const isTargeted = request.targetProfessionalId === profile.id;
    const isRecipient = request.recipients.some((recipient) => recipient.professionalId === profile.id);

    if (!isTargeted && !isRecipient) {
      return null;
    }
  }

  return request;
}

export async function getQuotesForUser(params: { userId: string; role: Role }) {
  if (params.role === Role.CLIENT) {
    return prisma.quote.findMany({
      where: { request: { clientId: params.userId } },
      include: {
        request: true,
        professional: true,
        items: true,
      },
      orderBy: { createdAt: "desc" },
    });
  }

  const professional = await prisma.professionalProfile.findUnique({
    where: { userId: params.userId },
    select: { id: true },
  });

  if (!professional) {
    return [];
  }

  return prisma.quote.findMany({
    where: { professionalId: professional.id },
    include: {
      request: true,
      items: true,
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function getEligibleReviewTargets(userId: string) {
  return prisma.serviceRequest.findMany({
    where: {
      clientId: userId,
      status: ServiceRequestStatus.COMPLETED,
      acceptedQuoteId: { not: null },
      reviews: { none: {} },
    },
    include: {
      acceptedQuote: {
        include: { professional: true },
      },
    },
  });
}
