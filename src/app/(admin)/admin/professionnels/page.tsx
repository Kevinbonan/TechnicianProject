import { Card } from "@/components/ui/card";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminProfessionalsPage() {
  const professionals = await prisma.professionalProfile.findMany({
    include: { user: true, categories: { include: { category: true } }, serviceAreas: true },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return (
    <div className="grid gap-4">
      {professionals.map((professional) => (
        <Card key={professional.id}>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xl font-semibold text-foreground">{professional.businessName}</p>
              <p className="mt-2 text-sm text-muted-foreground">
                {professional.user.email} - {professional.approvalStatus}
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                Metiers: {professional.categories.map((item) => item.category.name).join(", ")}
              </p>
            </div>
            <form action={`/api/admin/professionals/${professional.id}/approve`} method="post">
              <button className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">Approuver</button>
            </form>
          </div>
        </Card>
      ))}
    </div>
  );
}
