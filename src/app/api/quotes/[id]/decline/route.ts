import { QuoteStatus, Role } from "@prisma/client";
import { NextResponse } from "next/server";

import { apiError, requireApiSession } from "@/lib/api";
import { prisma } from "@/lib/db";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const session = await requireApiSession([Role.CLIENT]);
    const quote = await prisma.quote.findUnique({
      where: { id },
      include: { request: true },
    });

    if (!quote || quote.request.clientId !== session.user.id) {
      return NextResponse.json({ error: "Devis introuvable." }, { status: 404 });
    }

    await prisma.quote.update({
      where: { id },
      data: {
        status: QuoteStatus.DECLINED,
        declinedAt: new Date(),
      },
    });

    const referer = request.headers.get("referer") ?? "/client/devis";
    return NextResponse.redirect(new URL(referer, request.url));
  } catch (error) {
    return apiError(error);
  }
}
