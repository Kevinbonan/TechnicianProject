import { AdminActionType, MediaStatus, Role } from "@prisma/client";
import { NextResponse } from "next/server";

import { apiError, requireApiSession } from "@/lib/api";
import { logAdminAction } from "@/lib/audit";
import { prisma } from "@/lib/db";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const session = await requireApiSession([Role.ADMIN]);
    const body = await request.json().catch(() => ({ status: MediaStatus.REJECTED, reason: "Moderation manuelle" }));

    const media = await prisma.serviceRequestMedia.update({
      where: { id },
      data: {
        status: body.status ?? MediaStatus.REJECTED,
      },
    });

    await logAdminAction({
      adminId: session.user.id,
      actionType: AdminActionType.MODERATE_MEDIA,
      targetMediaId: media.id,
      reason: body.reason ?? "Moderation media",
    });

    return NextResponse.json({ media });
  } catch (error) {
    return apiError(error);
  }
}
