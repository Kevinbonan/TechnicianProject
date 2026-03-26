import { AdminActionType, Role, UserStatus } from "@prisma/client";
import { NextResponse } from "next/server";

import { apiError, requireApiSession } from "@/lib/api";
import { logAdminAction } from "@/lib/audit";
import { prisma } from "@/lib/db";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const session = await requireApiSession([Role.ADMIN]);
    const professional = await prisma.professionalProfile.findUnique({
      where: { id },
      select: { userId: true },
    });

    if (!professional) {
      return NextResponse.json({ error: "Professionnel introuvable." }, { status: 404 });
    }

    await prisma.user.update({
      where: { id: professional.userId },
      data: { status: UserStatus.SUSPENDED },
    });

    await logAdminAction({
      adminId: session.user.id,
      actionType: AdminActionType.SUSPEND_USER,
      targetUserId: professional.userId,
      metadata: { professionalId: id },
    });

    const referer = request.headers.get("referer") ?? "/admin/professionnels";
    return NextResponse.redirect(new URL(referer, request.url));
  } catch (error) {
    return apiError(error);
  }
}
