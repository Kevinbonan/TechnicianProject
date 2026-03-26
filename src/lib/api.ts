import { NextResponse } from "next/server";
import { Role } from "@prisma/client";
import type { Session } from "next-auth";

import { auth } from "@/lib/auth";

export async function requireApiSession(roles?: Role[]) {
  const session = await auth();
  if (!session?.user) {
    throw new Error("UNAUTHORIZED");
  }

  if (roles?.length && !roles.includes(session.user.role)) {
    throw new Error("FORBIDDEN");
  }

  return session;
}

export function apiError(error: unknown, status = 400) {
  const message =
    error instanceof Error
      ? error.message === "UNAUTHORIZED"
        ? "Authentification requise."
        : error.message === "FORBIDDEN"
          ? "Action non autorisee."
          : error.message
      : "Une erreur est survenue.";

  const finalStatus =
    error instanceof Error && error.message === "UNAUTHORIZED"
      ? 401
      : error instanceof Error && error.message === "FORBIDDEN"
        ? 403
        : status;

  return NextResponse.json({ error: message }, { status: finalStatus });
}

export function apiSuccess<T>(data: T, init?: ResponseInit) {
  return NextResponse.json(data, init);
}

export function getRequestOrigin(request: Request) {
  return new URL(request.url).origin;
}

export function getUserDisplayName(session: Session) {
  return session.user.name ?? session.user.email ?? "Utilisateur";
}
