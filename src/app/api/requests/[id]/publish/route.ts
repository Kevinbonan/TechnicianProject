import { Role, ServiceRequestStatus } from "@prisma/client";
import { NextResponse } from "next/server";

import { apiError, requireApiSession } from "@/lib/api";
import { prisma } from "@/lib/db";
import { createRecipientsForRequest } from "@/lib/matching";
import { notifyProfessionalsForRequest } from "@/lib/notifications";

export async function POST(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const session = await requireApiSession([Role.CLIENT]);
    const existing = await prisma.serviceRequest.findUnique({
      where: { id },
      include: { address: true },
    });

    if (!existing || existing.clientId !== session.user.id) {
      return NextResponse.json({ error: "Demande introuvable." }, { status: 404 });
    }

    await prisma.serviceRequest.update({
      where: { id },
      data: {
        status: ServiceRequestStatus.PUBLISHED,
        publishedAt: new Date(),
      },
    });

    await createRecipientsForRequest({
      requestId: id,
      categoryId: existing.categoryId,
      city: existing.address.city,
      postalCode: existing.address.postalCode,
      targetProfessionalId: existing.targetProfessionalId,
      visibility: existing.visibility,
    });

    await notifyProfessionalsForRequest(id);

    return NextResponse.json({ success: true });
  } catch (error) {
    return apiError(error);
  }
}
