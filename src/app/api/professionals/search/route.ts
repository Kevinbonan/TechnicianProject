import { NextResponse } from "next/server";
import { ProfessionalApprovalStatus } from "@prisma/client";

import { prisma } from "@/lib/db";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") ?? "";
  const categoryId = searchParams.get("categoryId");

  const professionals = await prisma.professionalProfile.findMany({
    where: {
      approvalStatus: ProfessionalApprovalStatus.APPROVED,
      businessName: { contains: query, mode: "insensitive" },
      ...(categoryId
        ? {
            categories: {
              some: {
                categoryId,
              },
            },
          }
        : {}),
    },
    take: 15,
    include: { serviceAreas: true },
  });

  return NextResponse.json({
    professionals: professionals.map((professional) => ({
      id: professional.id,
      businessName: professional.businessName,
      city: professional.serviceAreas[0]?.city ?? null,
    })),
  });
}
