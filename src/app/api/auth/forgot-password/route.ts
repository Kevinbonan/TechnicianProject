import crypto from "crypto";
import { NextResponse } from "next/server";

import { getRequestOrigin } from "@/lib/api";
import { prisma } from "@/lib/db";
import { passwordResetTemplate } from "@/lib/email/templates/password-reset";
import { sendEmail } from "@/lib/email/resend";
import { forgotPasswordSchema } from "@/lib/validations/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = forgotPasswordSchema.parse(body);
    const user = await prisma.user.findUnique({
      where: { email: parsed.email.toLowerCase() },
      select: { id: true, email: true },
    });

    if (!user) {
      return NextResponse.json({ success: true });
    }

    const token = crypto.randomBytes(32).toString("hex");
    const expires = new Date(Date.now() + 1000 * 60 * 30);
    const resetUrl = `${getRequestOrigin(request)}/reinitialiser-mot-de-passe/${token}`;

    await prisma.verificationToken.create({
      data: {
        identifier: user.email,
        token,
        expires,
      },
    });

    const template = passwordResetTemplate({ resetUrl });
    await sendEmail({
      to: user.email,
      subject: template.subject,
      html: template.html,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Impossible d'envoyer l'email de reinitialisation." },
      { status: 400 },
    );
  }
}
