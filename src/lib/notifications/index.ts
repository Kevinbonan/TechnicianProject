import { NotificationChannel, NotificationType } from "@prisma/client";

import { requestNotificationTemplate } from "@/lib/email/templates/request-notification";
import { prisma } from "@/lib/db";
import { sendNotificationEmail } from "@/lib/notifications/email";
import { createInAppNotification } from "@/lib/notifications/in-app";
import { triggerRealtime } from "@/lib/notifications/realtime";

export async function notifyUser(params: {
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  link?: string;
  email?: string | null;
  emailSubject?: string;
  emailHtml?: string;
  channel?: NotificationChannel;
  realtimeChannel?: string;
}) {
  const channel = params.channel ?? NotificationChannel.IN_APP;
  await createInAppNotification({
    userId: params.userId,
    type: params.type,
    title: params.title,
    body: params.body,
    link: params.link,
    channel,
  });

  if ((channel === NotificationChannel.EMAIL || channel === NotificationChannel.BOTH) && params.email) {
    await sendNotificationEmail({
      to: params.email,
      type: params.type,
      subject: params.emailSubject ?? params.title,
      html: params.emailHtml ?? `<p>${params.body}</p>`,
    });
  }

  if (params.realtimeChannel) {
    await triggerRealtime(params.realtimeChannel, "notification:new", {
      title: params.title,
      body: params.body,
      link: params.link,
      type: params.type,
    });
  }
}

export async function notifyProfessionalsForRequest(requestId: string) {
  const request = await prisma.serviceRequest.findUnique({
    where: { id: requestId },
    include: {
      recipients: {
        include: {
          professional: {
            include: { user: true },
          },
        },
      },
    },
  });

  if (!request) {
    return;
  }

  await Promise.all(
    request.recipients.map(async (recipient) => {
      const professionalUser = recipient.professional.user;
      const mail = requestNotificationTemplate({
        professionalName: recipient.professional.businessName,
        requestTitle: request.title,
        city: request.citySnapshot,
      });

      return notifyUser({
        userId: professionalUser.id,
        type: NotificationType.NEW_REQUEST,
        title: "Nouvelle demande disponible",
        body: `${request.title} - ${request.citySnapshot}`,
        link: `/pro/demandes/${request.id}`,
        email: professionalUser.email,
        emailSubject: mail.subject,
        emailHtml: mail.html,
        channel: NotificationChannel.BOTH,
        realtimeChannel: `private-user-${professionalUser.id}`,
      });
    }),
  );
}
