import { ProfessionalApprovalStatus, Role, UserStatus } from "@prisma/client";
import "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: Role;
      status: UserStatus;
      professionalApprovalStatus?: ProfessionalApprovalStatus | null;
      name?: string | null;
      email?: string | null;
      image?: string | null;
    };
  }

  interface User {
    role: Role;
    status: UserStatus;
    professionalApprovalStatus?: ProfessionalApprovalStatus | null;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role?: Role;
    status?: UserStatus;
    professionalApprovalStatus?: ProfessionalApprovalStatus | null;
  }
}
