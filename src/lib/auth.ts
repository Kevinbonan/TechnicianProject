import { PrismaAdapter } from "@next-auth/prisma-adapter";
import { ProfessionalApprovalStatus, Role, UserStatus } from "@prisma/client";
import bcrypt from "bcryptjs";
import { type NextAuthOptions, getServerSession } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";

import { prisma } from "@/lib/db";
import { loginSchema } from "@/lib/validations/auth";

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/connexion",
  },
  providers: [
    CredentialsProvider({
      name: "Email & password",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) {
          return null;
        }

        const user = await prisma.user.findUnique({
          where: { email: parsed.data.email.toLowerCase() },
          include: { professionalProfile: true },
        });

        if (!user || user.status === UserStatus.SUSPENDED) {
          return null;
        }

        const isValid = await bcrypt.compare(parsed.data.password, user.passwordHash);
        if (!isValid) {
          return null;
        }

        return {
          id: user.id,
          email: user.email,
          name: [user.firstName, user.lastName].filter(Boolean).join(" "),
          role: user.role,
          status: user.status,
          professionalApprovalStatus: user.professionalProfile?.approvalStatus ?? null,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.status = user.status;
        token.professionalApprovalStatus = user.professionalApprovalStatus ?? null;
      }

      if (token.sub) {
        const currentUser = await prisma.user.findUnique({
          where: { id: token.sub },
          include: { professionalProfile: true },
        });

        if (currentUser) {
          token.role = currentUser.role;
          token.status = currentUser.status;
          token.professionalApprovalStatus = currentUser.professionalProfile?.approvalStatus ?? null;
        }
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user && token.sub) {
        session.user.id = token.sub;
        session.user.role = (token.role as Role) ?? Role.CLIENT;
        session.user.status = (token.status as UserStatus) ?? UserStatus.PENDING;
        session.user.professionalApprovalStatus =
          (token.professionalApprovalStatus as ProfessionalApprovalStatus | null) ?? null;
      }

      return session;
    },
  },
};

export function auth() {
  return getServerSession(authOptions);
}

export async function requireAuth() {
  const session = await auth();
  if (!session?.user) {
    throw new Error("Authentification requise.");
  }

  return session;
}
