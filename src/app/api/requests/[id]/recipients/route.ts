import { Role } from "@prisma/client";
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
        recipients: {
          include: {
            professional: true,
          },
        },
      },
    });

    if (!request) {
      return NextResponse.json({ error: "Demande introuvable." }, { status: 404 });
    }

    if (session.user.role !== Role.ADMIN && request.clientId !== session.user.id) {
      return NextResponse.json({ error: "Acces refuse." }, { status: 403 });
    }

    return NextResponse.json({ recipients: request.recipients });
  } catch (error) {
    return apiError(error);
  }
}
