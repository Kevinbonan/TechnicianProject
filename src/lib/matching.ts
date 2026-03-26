import { MatchMode, ProfessionalApprovalStatus, RecipientStatus, ServiceRequestVisibility } from "@prisma/client";

import { prisma } from "@/lib/db";

export async function findMatchingProfessionals(params: {
  categoryId: string;
  postalCode: string;
  city: string;
  targetProfessionalId?: string | null;
  visibility: ServiceRequestVisibility;
}) {
  if (params.visibility === ServiceRequestVisibility.DIRECT && params.targetProfessionalId) {
    const direct = await prisma.professionalProfile.findFirst({
      where: {
        id: params.targetProfessionalId,
        approvalStatus: ProfessionalApprovalStatus.APPROVED,
        availableForNewRequests: true,
      },
      select: { id: true },
    });

    return direct ? [{ professionalId: direct.id, matchedBy: MatchMode.DIRECT }] : [];
  }

  const professionals = await prisma.professionalProfile.findMany({
    where: {
      approvalStatus: ProfessionalApprovalStatus.APPROVED,
      availableForNewRequests: true,
      categories: {
        some: {
          categoryId: params.categoryId,
        },
      },
      serviceAreas: {
        some: {
          OR: [{ postalCode: params.postalCode }, { city: params.city }],
        },
      },
    },
    select: { id: true },
  });

  return professionals.map((professional) => ({
    professionalId: professional.id,
    matchedBy: MatchMode.BROADCAST,
  }));
}

export async function createRecipientsForRequest(params: {
  requestId: string;
  categoryId: string;
  postalCode: string;
  city: string;
  targetProfessionalId?: string | null;
  visibility: ServiceRequestVisibility;
}) {
  const matches = await findMatchingProfessionals(params);

  if (!matches.length) {
    return [];
  }

  await prisma.serviceRequestRecipient.createMany({
    data: matches.map((match) => ({
      requestId: params.requestId,
      professionalId: match.professionalId,
      matchedBy: match.matchedBy,
      recipientStatus: RecipientStatus.NOTIFIED,
    })),
    skipDuplicates: true,
  });

  return matches;
}
