import { AdminActionType, NotificationType, ProfessionalApprovalStatus, Role } from "@prisma/client";
import { NextResponse } from "next/server";

import { apiError, requireApiSession } from "@/lib/api";
import { logAdminAction } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { notifyUser } from "@/lib/notifications";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const session = await requireApiSession([Role.ADMIN]);
    const professional = await prisma.professionalProfile.update({
      where: { id },
      data: {
        isApproved: true,
        approvalStatus: ProfessionalApprovalStatus.APPROVED,
        availableForNewRequests: true,
      },
      include: { user: true },
    });

    await logAdminAction({
      adminId: session.user.id,
      actionType: AdminActionType.APPROVE_PRO,
      targetUserId: professional.userId,
      metadata: { professionalId: professional.id },
    });

    await notifyUser({
      userId: professional.userId,
      type: NotificationType.ADMIN_ALERT,
      title: "Compte professionnel approuve",
      body: "Votre profil est valide et peut maintenant recevoir des demandes.",
      link: "/pro/dashboard",
      email: professional.user.email,
    });

    const referer = request.headers.get("referer") ?? "/admin/professionnels";
    return NextResponse.redirect(new URL(referer, request.url));
  } catch (error) {
    return apiError(error);
  }
}
