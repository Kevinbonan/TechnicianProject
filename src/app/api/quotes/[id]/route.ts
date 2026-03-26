import { QuoteStatus, Role } from "@prisma/client";
import { NextResponse } from "next/server";

import { apiError, requireApiSession } from "@/lib/api";
import { prisma } from "@/lib/db";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const session = await requireApiSession();
    const quote = await prisma.quote.findUnique({
      where: { id },
      include: { request: true, professional: true, items: true },
    });

    if (!quote) {
      return NextResponse.json({ error: "Devis introuvable." }, { status: 404 });
    }

    if (session.user.role === Role.CLIENT && quote.request.clientId !== session.user.id) {
      return NextResponse.json({ error: "Acces refuse." }, { status: 403 });
    }

    if (session.user.role === Role.PROFESSIONAL) {
      const profile = await prisma.professionalProfile.findUnique({
        where: { userId: session.user.id },
        select: { id: true },
      });

      if (quote.professionalId !== profile?.id) {
        return NextResponse.json({ error: "Acces refuse." }, { status: 403 });
      }
    }

    return NextResponse.json({ quote });
  } catch (error) {
    return apiError(error);
  }
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const session = await requireApiSession();
    const body = await request.json();

    const quote = await prisma.quote.findUnique({
      where: { id },
      include: { professional: true },
    });

    if (!quote) {
      return NextResponse.json({ error: "Devis introuvable." }, { status: 404 });
    }

    if (session.user.role === Role.PROFESSIONAL) {
      const profile = await prisma.professionalProfile.findUnique({
        where: { userId: session.user.id },
        select: { id: true },
      });

      if (quote.professionalId !== profile?.id) {
        return NextResponse.json({ error: "Acces refuse." }, { status: 403 });
      }
    }

    const updated = await prisma.quote.update({
      where: { id },
      data: {
        status: body.status as QuoteStatus,
      },
    });

    return NextResponse.json({ quote: updated });
  } catch (error) {
    return apiError(error);
  }
}
