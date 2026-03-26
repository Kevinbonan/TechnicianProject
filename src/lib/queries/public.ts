import { ProfessionalApprovalStatus, ReviewStatus } from "@prisma/client";

import { categoriesSeed } from "@/lib/data";
import { prisma } from "@/lib/db";

export function getSeedCategoryBySlug(slug: string) {
  return categoriesSeed.find((category) => category.slug === slug);
}

export async function getFeaturedProfessionals(limit = 6) {
  return prisma.professionalProfile.findMany({
    where: {
      approvalStatus: ProfessionalApprovalStatus.APPROVED,
    },
    include: {
      categories: {
        include: { category: true },
      },
      serviceAreas: true,
      user: true,
    },
    orderBy: [{ featuredRank: "asc" }, { reviewCount: "desc" }, { createdAt: "desc" }],
    take: limit,
  });
}

export async function getProfessionalsByCategorySlug(slug: string) {
  return prisma.professionalProfile.findMany({
    where: {
      approvalStatus: ProfessionalApprovalStatus.APPROVED,
      categories: {
        some: {
          category: { slug },
        },
      },
    },
    include: {
      categories: { include: { category: true } },
      serviceAreas: true,
      user: true,
    },
    orderBy: [{ featuredRank: "asc" }, { reviewCount: "desc" }],
  });
}

export async function getProfessionalBySlug(slug: string) {
  return prisma.professionalProfile.findUnique({
    where: { slug },
    include: {
      categories: { include: { category: true } },
      serviceAreas: true,
      portfolioItems: true,
      user: true,
      reviews: {
        where: { status: ReviewStatus.PUBLISHED },
        orderBy: { createdAt: "desc" },
        take: 10,
      },
    },
  });
}
