import { ProfessionalApprovalStatus, Role, UserStatus } from "@prisma/client";
import type { Session } from "next-auth";

export function isAuthenticated(session: Session | null): session is Session {
  return Boolean(session?.user?.id);
}

export function hasRole(session: Session | null, role: Role) {
  return session?.user?.role === role;
}

export function isApprovedProfessional(session: Session | null) {
  return (
    session?.user?.role === Role.PROFESSIONAL &&
    session.user.professionalApprovalStatus === ProfessionalApprovalStatus.APPROVED &&
    session.user.status === UserStatus.ACTIVE
  );
}

export function isActiveUser(session: Session | null) {
  return session?.user?.status === UserStatus.ACTIVE;
}

export function assertRole(session: Session | null, roles: Role[]) {
  if (!session?.user || !roles.includes(session.user.role)) {
    throw new Error("Acces refuse.");
  }
}

export function canAccessAdmin(session: Session | null) {
  return session?.user?.role === Role.ADMIN && session.user.status === UserStatus.ACTIVE;
}
