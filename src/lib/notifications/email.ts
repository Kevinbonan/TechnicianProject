import { NotificationType } from "@prisma/client";

import { sendEmail } from "@/lib/email/resend";

export async function sendNotificationEmail(params: {
  to: string;
  type: NotificationType;
  subject: string;
  html: string;
}) {
  return sendEmail({
    to: params.to,
    subject: params.subject,
    html: params.html,
  });
}
