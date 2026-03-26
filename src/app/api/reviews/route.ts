import { NotificationType, ReviewStatus, Role, ServiceRequestStatus } from "@prisma/client";
import { NextResponse } from "next/server";

import { apiError, requireApiSession } from "@/lib/api";
import { prisma } from "@/lib/db";
import { notifyUser } from "@/lib/notifications";
import { createReviewSchema } from "@/lib/validations/review";

export async function GET() {
  try {
    const session = await requireApiSession();
    const reviews =
      session.user.role === Role.ADMIN
        ? await prisma.review.findMany({
            include: { professional: true, client: true },
            orderBy: { createdAt: "desc" },
          })
        : await prisma.review.findMany({
            where: { clientId: session.user.id },
            include: { professional: true },
            orderBy: { createdAt: "desc" },
          });

    return NextResponse.json({ reviews });
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireApiSession([Role.CLIENT]);
    const body = await request.json();
    const parsed = createReviewSchema.parse(body);

    const serviceRequest = await prisma.serviceRequest.findUnique({
      where: { id: parsed.requestId },
      include: {
        quotes: true,
      },
    });

    if (!serviceRequest || serviceRequest.clientId !== session.user.id) {
      return NextResponse.json({ error: "Demande introuvable." }, { status: 404 });
    }

    if (serviceRequest.status !== ServiceRequestStatus.COMPLETED) {
      return NextResponse.json({ error: "L'avis n'est possible qu'apres une prestation terminee." }, { status: 400 });
    }

    const existingReview = await prisma.review.findFirst({
      where: {
        requestId: parsed.requestId,
        clientId: session.user.id,
        professionalId: parsed.professionalId,
      },
      select: { id: true },
    });

    if (existingReview) {
      return NextResponse.json({ error: "Un avis existe deja pour cette prestation." }, { status: 409 });
    }

    const review = await prisma.review.create({
      data: {
        requestId: parsed.requestId,
        quoteId: parsed.quoteId ?? null,
        clientId: session.user.id,
        professionalId: parsed.professionalId,
        rating: parsed.rating,
        comment: parsed.comment ?? null,
        status: ReviewStatus.PUBLISHED,
      },
    });

    const professional = await prisma.professionalProfile.findUnique({
      where: { id: parsed.professionalId },
      include: { user: true },
    });

    if (professional) {
      const aggregate = await prisma.review.aggregate({
        where: {
          professionalId: parsed.professionalId,
          status: ReviewStatus.PUBLISHED,
        },
        _avg: { rating: true },
        _count: { rating: true },
      });

      await prisma.professionalProfile.update({
        where: { id: parsed.professionalId },
        data: {
          averageRating: aggregate._avg.rating ?? undefined,
          reviewCount: aggregate._count.rating,
        },
      });

      await notifyUser({
        userId: professional.userId,
        type: NotificationType.REVIEW_RECEIVED,
        title: "Nouvel avis recu",
        body: `Un client a laisse un avis sur une prestation terminee.`,
        link: `/pro/portfolio`,
        email: professional.user.email,
      });
    }

    return NextResponse.json({ review }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
