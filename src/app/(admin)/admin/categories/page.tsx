import { Card } from "@/components/ui/card";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const categories = await prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {categories.map((category) => (
        <Card key={category.id}>
          <h2 className="text-xl font-semibold text-foreground">{category.name}</h2>
          <p className="mt-3 text-sm text-muted-foreground">{category.description ?? "Aucune description."}</p>
        </Card>
      ))}
    </div>
  );
}
