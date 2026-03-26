import {
  MediaStatus,
  MediaType,
  ProfessionalApprovalStatus,
  Role,
  ServiceRequestStatus,
  ServiceRequestVisibility,
} from "@prisma/client";
import { NextResponse } from "next/server";

import { apiError, requireApiSession } from "@/lib/api";
import { prisma } from "@/lib/db";
import { createRecipientsForRequest } from "@/lib/matching";
import { notifyProfessionalsForRequest } from "@/lib/notifications";
import { createRequestSchema } from "@/lib/validations/request";

export async function GET() {
  try {
    const session = await requireApiSession();

    if (session.user.role === Role.CLIENT) {
      const requests = await prisma.serviceRequest.findMany({
        where: { clientId: session.user.id },
        include: { category: true, _count: { select: { quotes: true } } },
        orderBy: { createdAt: "desc" },
      });

      return NextResponse.json({ requests });
    }

    if (session.user.role === Role.PROFESSIONAL) {
      const profile = await prisma.professionalProfile.findUnique({
        where: { userId: session.user.id },
        select: { id: true },
      });

      const recipients = await prisma.serviceRequestRecipient.findMany({
        where: { professionalId: profile?.id ?? "" },
        include: { request: { include: { category: true, _count: { select: { quotes: true } } } } },
        orderBy: { createdAt: "desc" },
      });

      return NextResponse.json({ recipients });
    }

    const requests = await prisma.serviceRequest.findMany({
      include: { category: true, client: true },
      orderBy: { createdAt: "desc" },
      take: 100,
    });

    return NextResponse.json({ requests });
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireApiSession([Role.CLIENT]);
    const body = await request.json();
    const parsed = createRequestSchema.parse(body);

    if (parsed.visibility === ServiceRequestVisibility.DIRECT && parsed.targetProfessionalId) {
      const targetProfessional = await prisma.professionalProfile.findFirst({
        where: {
          id: parsed.targetProfessionalId,
          approvalStatus: ProfessionalApprovalStatus.APPROVED,
          availableForNewRequests: true,
        },
        select: { id: true },
      });

      if (!targetProfessional) {
        return NextResponse.json(
          { error: "Le professionnel cible n'est pas disponible pour une demande directe." },
          { status: 400 },
        );
      }
    }

    const createdRequest = await prisma.$transaction(async (tx) => {
      const address = await tx.address.create({
        data: {
          userId: session.user.id,
          label: parsed.address.label ?? "Intervention",
          line1: parsed.address.line1,
          line2: parsed.address.line2,
          city: parsed.address.city,
          postalCode: parsed.address.postalCode,
          countryCode: parsed.address.countryCode,
          instructions: parsed.address.instructions,
        },
      });

      const newRequest = await tx.serviceRequest.create({
        data: {
          clientId: session.user.id,
          categoryId: parsed.categoryId,
          addressId: address.id,
          visibility: parsed.visibility,
          targetProfessionalId: parsed.targetProfessionalId ?? null,
          title: parsed.title,
          description: parsed.description,
          urgency: parsed.urgency,
          status: ServiceRequestStatus.PUBLISHED,
          budgetMin: parsed.budgetMin ?? null,
          budgetMax: parsed.budgetMax ?? null,
          preferredStartDate: parsed.preferredStartDate ? new Date(parsed.preferredStartDate) : null,
          preferredEndDate: parsed.preferredEndDate ? new Date(parsed.preferredEndDate) : null,
          availabilityNotes: parsed.availabilityNotes ?? null,
          citySnapshot: parsed.address.city,
          postalCodeSnapshot: parsed.address.postalCode,
          allowMediaDownload: parsed.allowMediaDownload,
          publishedAt: new Date(),
          media: {
            createMany: {
              data: parsed.media.map((asset) => ({
                uploaderId: session.user.id,
                type: asset.type === "IMAGE" ? MediaType.IMAGE : MediaType.VIDEO,
                status: MediaStatus.READY,
                storageKey: asset.storageKey,
                url: asset.url,
                thumbnailUrl: asset.thumbnailUrl ?? null,
                fileName: asset.fileName,
                mimeType: asset.mimeType,
                size: asset.size,
                width: asset.width ?? null,
                height: asset.height ?? null,
                durationSec: asset.durationSec ?? null,
              })),
            },
          },
        },
      });

      return newRequest;
    });

    await createRecipientsForRequest({
      requestId: createdRequest.id,
      categoryId: parsed.categoryId,
      city: parsed.address.city,
      postalCode: parsed.address.postalCode,
      targetProfessionalId: parsed.targetProfessionalId,
      visibility: parsed.visibility,
    });

    await notifyProfessionalsForRequest(createdRequest.id);

    return NextResponse.json({ request: createdRequest }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
