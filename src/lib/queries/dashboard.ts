import { ProfessionalApprovalStatus, QuoteStatus, ReviewStatus, Role, ServiceRequestStatus } from "@prisma/client";

import { prisma } from "@/lib/db";

export async function getClientDashboardMetrics(userId: string) {
  const [openRequests, pendingQuotes, acceptedQuotes, unreadMessages] = await Promise.all([
    prisma.serviceRequest.count({
      where: {
        clientId: userId,
        status: {
          in: [
            ServiceRequestStatus.PUBLISHED,
            ServiceRequestStatus.UNDER_ANALYSIS,
            ServiceRequestStatus.QUOTES_RECEIVED,
            ServiceRequestStatus.IN_PROGRESS,
          ],
        },
      },
    }),
    prisma.quote.count({
      where: {
        request: { clientId: userId },
        status: { in: [QuoteStatus.SENT, QuoteStatus.VIEWED] },
      },
    }),
    prisma.quote.count({
      where: {
        request: { clientId: userId },
        status: QuoteStatus.ACCEPTED,
      },
    }),
    prisma.message.count({
      where: {
        conversation: { clientId: userId },
        senderId: { not: userId },
        readAt: null,
      },
    }),
  ]);

  return { openRequests, pendingQuotes, acceptedQuotes, unreadMessages };
}

export async function getProfessionalDashboardMetrics(userId: string) {
  const professional = await prisma.professionalProfile.findUnique({
    where: { userId },
    select: { id: true, approvalStatus: true, businessName: true, reviewCount: true },
  });

  if (!professional) {
    return null;
  }

  const [openRequests, quotesSent, acceptedQuotes, unreadMessages] = await Promise.all([
    prisma.serviceRequestRecipient.count({
      where: {
        professionalId: professional.id,
        request: { status: { in: [ServiceRequestStatus.PUBLISHED, ServiceRequestStatus.UNDER_ANALYSIS] } },
      },
    }),
    prisma.quote.count({
      where: { professionalId: professional.id, status: QuoteStatus.SENT },
    }),
    prisma.quote.count({
      where: { professionalId: professional.id, status: QuoteStatus.ACCEPTED },
    }),
    prisma.message.count({
      where: {
        conversation: { professionalId: professional.id },
        senderId: { not: userId },
        readAt: null,
      },
    }),
  ]);

  return {
    openRequests,
    pendingQuotes: quotesSent,
    acceptedQuotes,
    unreadMessages,
    businessName: professional.businessName,
    reviewCount: professional.reviewCount,
    approved: professional.approvalStatus === ProfessionalApprovalStatus.APPROVED,
  };
}

export async function getAdminDashboardMetrics() {
  const [users, professionalsPending, activeRequests, quotesSent, reviewsFlagged] = await Promise.all([
    prisma.user.count(),
    prisma.professionalProfile.count({
      where: { approvalStatus: ProfessionalApprovalStatus.PENDING },
    }),
    prisma.serviceRequest.count({
      where: {
        status: {
          in: [ServiceRequestStatus.PUBLISHED, ServiceRequestStatus.UNDER_ANALYSIS, ServiceRequestStatus.IN_PROGRESS],
        },
      },
    }),
    prisma.quote.count({
      where: { status: QuoteStatus.SENT },
    }),
    prisma.review.count({
      where: { status: ReviewStatus.FLAGGED },
    }),
  ]);

  return { users, professionalsPending, activeRequests, quotesSent, reviewsFlagged };
}

export async function getUserRoleSummary() {
  const [clients, professionals, admins] = await Promise.all([
    prisma.user.count({ where: { role: Role.CLIENT } }),
    prisma.user.count({ where: { role: Role.PROFESSIONAL } }),
    prisma.user.count({ where: { role: Role.ADMIN } }),
  ]);

  return { clients, professionals, admins };
}
