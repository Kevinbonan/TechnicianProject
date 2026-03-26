import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { ProfessionalApprovalStatus, Role, UserStatus } from "@prisma/client";

import { prisma } from "@/lib/db";
import { slugify } from "@/lib/utils";
import { registerProfessionalSchema } from "@/lib/validations/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = registerProfessionalSchema.parse(body);

    const [existingUser, categories] = await Promise.all([
      prisma.user.findUnique({
        where: { email: parsed.email.toLowerCase() },
        select: { id: true },
      }),
      prisma.category.findMany({
        where: { slug: { in: parsed.categories } },
        select: { id: true, slug: true },
      }),
    ]);

    if (existingUser) {
      return NextResponse.json({ error: "Un compte existe deja avec cet email." }, { status: 409 });
    }

    if (!categories.length) {
      return NextResponse.json({ error: "Aucune categorie valide fournie. Lancez le seed des categories." }, { status: 400 });
    }

    const passwordHash = await bcrypt.hash(parsed.password, 12);
    const slugBase = slugify(parsed.businessName);
    const existingSlugs = await prisma.professionalProfile.count({
      where: {
        slug: {
          startsWith: slugBase,
        },
      },
    });
    const slug = existingSlugs ? `${slugBase}-${existingSlugs + 1}` : slugBase;

    const professional = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          role: Role.PROFESSIONAL,
          status: UserStatus.ACTIVE,
          email: parsed.email.toLowerCase(),
          passwordHash,
          firstName: parsed.firstName,
          lastName: parsed.lastName,
          phone: parsed.phone || null,
          professionalProfile: {
            create: {
              slug,
              businessName: parsed.businessName,
              legalName: parsed.legalName || null,
              siret: parsed.siret,
              bio: parsed.bio,
              yearsExperience: parsed.yearsExperience ?? 0,
              hourlyRate: parsed.hourlyRate ?? null,
              approvalStatus: ProfessionalApprovalStatus.PENDING,
              availableForNewRequests: false,
            },
          },
        },
        include: { professionalProfile: true },
      });

      const address = await tx.address.create({
        data: {
          userId: user.id,
          line1: parsed.line1,
          city: parsed.city,
          postalCode: parsed.postalCode,
          countryCode: "FR",
          label: "Siege",
        },
      });

      await tx.professionalProfile.update({
        where: { id: user.professionalProfile!.id },
        data: {
          businessAddressId: address.id,
          categories: {
            createMany: {
              data: categories.map((category) => ({
                categoryId: category.id,
              })),
            },
          },
          serviceAreas: {
            create: {
              city: parsed.city,
              postalCode: parsed.postalCode,
            },
          },
        },
      });

      return user.professionalProfile;
    });

    return NextResponse.json({ professional }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Impossible de creer le compte professionnel." },
      { status: 400 },
    );
  }
}
