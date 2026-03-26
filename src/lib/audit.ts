import { AdminActionType, Prisma } from "@prisma/client";

import { prisma } from "@/lib/db";

export async function logAdminAction(params: {
  adminId: string;
  actionType: AdminActionType;
  reason?: string;
  targetUserId?: string;
  targetRequestId?: string;
  targetReviewId?: string;
  targetMediaId?: string;
  metadata?: Record<string, unknown>;
}) {
  return prisma.adminAction.create({
    data: {
      adminId: params.adminId,
      actionType: params.actionType,
      reason: params.reason,
      targetUserId: params.targetUserId,
      targetRequestId: params.targetRequestId,
      targetReviewId: params.targetReviewId,
      targetMediaId: params.targetMediaId,
      metadata: params.metadata as Prisma.InputJsonValue | undefined,
    },
  });
}
