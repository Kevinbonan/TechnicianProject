import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { Role, UserStatus } from "@prisma/client";

import { prisma } from "@/lib/db";
import { registerClientSchema } from "@/lib/validations/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = registerClientSchema.parse(body);

    const existingUser = await prisma.user.findUnique({
      where: { email: parsed.email.toLowerCase() },
      select: { id: true },
    });

    if (existingUser) {
      return NextResponse.json({ error: "Un compte existe deja avec cet email." }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(parsed.password, 12);

    const user = await prisma.user.create({
      data: {
        role: Role.CLIENT,
        status: UserStatus.ACTIVE,
        email: parsed.email.toLowerCase(),
        passwordHash,
        firstName: parsed.firstName,
        lastName: parsed.lastName,
        phone: parsed.phone || null,
        isEmailVerified: false,
        clientProfile: {
          create: {},
        },
      },
      select: { id: true, email: true },
    });

    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Impossible de creer le compte client." },
      { status: 400 },
    );
  }
}
