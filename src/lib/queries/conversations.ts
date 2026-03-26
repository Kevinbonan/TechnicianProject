import { Role } from "@prisma/client";

import { prisma } from "@/lib/db";

export async function getConversationsForUser(params: { userId: string; role: Role }) {
  if (params.role === Role.CLIENT) {
    return prisma.conversation.findMany({
      where: { clientId: params.userId },
      include: {
        request: true,
        professional: true,
        messages: {
          take: 1,
          orderBy: { createdAt: "desc" },
        },
      },
      orderBy: { updatedAt: "desc" },
    });
  }

  const professional = await prisma.professionalProfile.findUnique({
    where: { userId: params.userId },
    select: { id: true },
  });

  if (!professional) {
    return [];
  }

  return prisma.conversation.findMany({
    where: { professionalId: professional.id },
    include: {
      request: true,
      client: true,
      messages: {
        take: 1,
        orderBy: { createdAt: "desc" },
      },
    },
    orderBy: { updatedAt: "desc" },
  });
}
