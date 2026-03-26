import { NotificationChannel, NotificationType, Prisma } from "@prisma/client";

import { prisma } from "@/lib/db";

export async function createInAppNotification(params: {
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  link?: string;
  data?: Record<string, unknown>;
  channel?: NotificationChannel;
}) {
  return prisma.notification.create({
    data: {
      userId: params.userId,
      type: params.type,
      title: params.title,
      body: params.body,
      link: params.link,
      data: params.data as Prisma.InputJsonValue | undefined,
      channel: params.channel ?? NotificationChannel.IN_APP,
      sentAt: new Date(),
    },
  });
}
