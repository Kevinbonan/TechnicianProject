import { NotificationType, Role } from "@prisma/client";
import { NextResponse } from "next/server";

import { apiError, requireApiSession } from "@/lib/api";
import { prisma } from "@/lib/db";
import { notifyUser } from "@/lib/notifications";
import { triggerRealtime } from "@/lib/notifications/realtime";
import { createMessageSchema } from "@/lib/validations/message";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const session = await requireApiSession();
    const conversation = await prisma.conversation.findUnique({
      where: { id },
      include: {
        messages: {
          orderBy: { createdAt: "asc" },
          include: { sender: true },
        },
      },
    });

    if (!conversation) {
      return NextResponse.json({ error: "Conversation introuvable." }, { status: 404 });
    }

    if (session.user.role === Role.CLIENT && conversation.clientId !== session.user.id) {
      return NextResponse.json({ error: "Acces refuse." }, { status: 403 });
    }

    if (session.user.role === Role.PROFESSIONAL) {
      const profile = await prisma.professionalProfile.findUnique({
        where: { userId: session.user.id },
        select: { id: true },
      });

      if (conversation.professionalId !== profile?.id) {
        return NextResponse.json({ error: "Acces refuse." }, { status: 403 });
      }
    }

    return NextResponse.json({ messages: conversation.messages });
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const session = await requireApiSession();
    const body = await request.json();
    const parsed = createMessageSchema.parse({ ...body, conversationId: id });

    const conversation = await prisma.conversation.findUnique({
      where: { id },
      include: {
        request: true,
        client: true,
        professional: { include: { user: true } },
      },
    });

    if (!conversation) {
      return NextResponse.json({ error: "Conversation introuvable." }, { status: 404 });
    }

    const professionalUserId = conversation.professional.userId;
    const canAccess =
      session.user.role === Role.ADMIN ||
      conversation.clientId === session.user.id ||
      professionalUserId === session.user.id;

    if (!canAccess) {
      return NextResponse.json({ error: "Acces refuse." }, { status: 403 });
    }

    const message = await prisma.message.create({
      data: {
        conversationId: id,
        senderId: session.user.id,
        content: parsed.content,
        attachmentUrl: parsed.attachmentUrl ?? null,
        attachmentType: parsed.attachmentType ?? null,
      },
      include: { sender: true },
    });

    const recipientId = session.user.id === conversation.clientId ? professionalUserId : conversation.clientId;
    const recipientEmail = session.user.id === conversation.clientId ? conversation.professional.user.email : conversation.client.email;
    const link =
      session.user.id === conversation.clientId ? `/pro/demandes/${conversation.requestId}` : `/client/demandes/${conversation.requestId}`;

    await notifyUser({
      userId: recipientId,
      type: NotificationType.NEW_MESSAGE,
      title: "Nouveau message",
      body: `Nouveau message sur "${conversation.request.title}".`,
      link,
      email: recipientEmail,
      realtimeChannel: `private-user-${recipientId}`,
    });

    await triggerRealtime(`private-conversation-${id}`, "message:new", {
      id: message.id,
      content: message.content,
      senderId: message.senderId,
      createdAt: message.createdAt.toISOString(),
    });

    return NextResponse.json({ message }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
