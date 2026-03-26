import { Card } from "@/components/ui/card";
import { RequestForm } from "@/components/requests/request-form";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function NewRequestPage() {
  const [categories, professionals] = await Promise.all([
    prisma.category.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      select: { id: true, name: true },
    }),
    prisma.professionalProfile.findMany({
      where: { isApproved: true },
      take: 30,
      include: { serviceAreas: true },
      orderBy: { reviewCount: "desc" },
    }),
  ]);

  return (
    <Card>
      <RequestForm
        categories={categories}
        professionals={professionals.map((professional) => ({
          id: professional.id,
          businessName: professional.businessName,
          city: professional.serviceAreas[0]?.city ?? null,
        }))}
      />
    </Card>
  );
}
