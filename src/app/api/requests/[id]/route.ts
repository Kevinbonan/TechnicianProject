import { Role, ServiceRequestStatus } from "@prisma/client";
import { NextResponse } from "next/server";

import { apiError, requireApiSession } from "@/lib/api";
import { prisma } from "@/lib/db";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const session = await requireApiSession();
    const request = await prisma.serviceRequest.findUnique({
      where: { id },
      include: {
        category: true,
        address: true,
        media: true,
        recipients: { include: { professional: true } },
        quotes: { include: { professional: true, items: true } },
      },
    });

    if (!request) {
      return NextResponse.json({ error: "Demande introuvable." }, { status: 404 });
    }

    if (session.user.role === Role.CLIENT && request.clientId !== session.user.id) {
      return NextResponse.json({ error: "Acces refuse." }, { status: 403 });
    }

    if (session.user.role === Role.PROFESSIONAL) {
      const profile = await prisma.professionalProfile.findUnique({
        where: { userId: session.user.id },
        select: { id: true },
      });

      const canAccess =
        request.targetProfessionalId === profile?.id ||
        request.recipients.some((recipient) => recipient.professionalId === profile?.id);

      if (!canAccess) {
        return NextResponse.json({ error: "Acces refuse." }, { status: 403 });
      }
    }

    return NextResponse.json({ request });
  } catch (error) {
    return apiError(error);
  }
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const session = await requireApiSession();
    const body = await request.json();

    const existing = await prisma.serviceRequest.findUnique({
      where: { id },
      include: { recipients: true },
    });

    if (!existing) {
      return NextResponse.json({ error: "Demande introuvable." }, { status: 404 });
    }

    if (session.user.role === Role.CLIENT && existing.clientId !== session.user.id) {
      return NextResponse.json({ error: "Acces refuse." }, { status: 403 });
    }

    const updated = await prisma.serviceRequest.update({
      where: { id },
      data: {
        status: body.status as ServiceRequestStatus,
      },
    });

    return NextResponse.json({ request: updated });
  } catch (error) {
    return apiError(error);
  }
}
