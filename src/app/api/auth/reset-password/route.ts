import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";

import { prisma } from "@/lib/db";
import { resetPasswordSchema } from "@/lib/validations/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = resetPasswordSchema.parse(body);

    const tokenRecord = await prisma.verificationToken.findUnique({
      where: { token: parsed.token },
    });

    if (!tokenRecord || tokenRecord.expires < new Date()) {
      return NextResponse.json({ error: "Token invalide ou expire." }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { email: tokenRecord.identifier },
      select: { id: true },
    });

    if (!user) {
      return NextResponse.json({ error: "Utilisateur introuvable." }, { status: 404 });
    }

    await prisma.$transaction([
      prisma.user.update({
        where: { id: user.id },
        data: { passwordHash: await bcrypt.hash(parsed.password, 12) },
      }),
      prisma.verificationToken.delete({
        where: { token: parsed.token },
      }),
    ]);

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Impossible de reinitialiser le mot de passe." },
      { status: 400 },
    );
  }
}
