import { NotificationType, Role } from "@prisma/client";
import { NextResponse } from "next/server";

import { apiError, requireApiSession } from "@/lib/api";
import { prisma } from "@/lib/db";
import { notifyUser } from "@/lib/notifications";

export async function GET() {
  try {
    const session = await requireApiSession();

    if (session.user.role === Role.CLIENT) {
      const conversations = await prisma.conversation.findMany({
        where: { clientId: session.user.id },
        include: {
          request: true,
          professional: true,
          messages: { take: 20, orderBy: { createdAt: "asc" }, include: { sender: true } },
        },
        orderBy: { updatedAt: "desc" },
      });

      return NextResponse.json({ conversations });
    }

    const professional = await prisma.professionalProfile.findUnique({
      where: { userId: session.user.id },
      select: { id: true },
    });

    const conversations = await prisma.conversation.findMany({
      where: { professionalId: professional?.id ?? "" },
      include: {
        request: true,
        client: true,
        messages: { take: 20, orderBy: { createdAt: "asc" }, include: { sender: true } },
      },
      orderBy: { updatedAt: "desc" },
    });

    return NextResponse.json({ conversations });
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireApiSession();
    const body = await request.json();
    const professionalProfile =
      session.user.role === Role.PROFESSIONAL
        ? await prisma.professionalProfile.findUnique({
            where: { userId: session.user.id },
            select: { id: true },
          })
        : null;

    const clientId = session.user.role === Role.CLIENT ? session.user.id : body.clientId;
    const professionalId = session.user.role === Role.PROFESSIONAL ? professionalProfile?.id : body.professionalId;

    if (!clientId || !professionalId) {
      return NextResponse.json({ error: "Participants invalides." }, { status: 400 });
    }

    const conversation = await prisma.conversation.upsert({
      where: {
        requestId_clientId_professionalId: {
          requestId: body.requestId,
          clientId,
          professionalId,
        },
      },
      update: {},
      create: {
        requestId: body.requestId,
        clientId,
        professionalId,
      },
    });

    const requestData = await prisma.serviceRequest.findUnique({
      where: { id: body.requestId },
      include: { client: true, targetProfessional: { include: { user: true } } },
    });

    if (requestData && session.user.role === Role.PROFESSIONAL) {
      await notifyUser({
        userId: requestData.clientId,
        type: NotificationType.NEW_MESSAGE,
        title: "Nouvelle conversation ouverte",
        body: `Un professionnel a commence la discussion sur "${requestData.title}".`,
        link: `/client/demandes/${requestData.id}`,
        email: requestData.client.email,
      });
    }

    return NextResponse.json({ conversation }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
