import { Card } from "@/components/ui/card";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminRequestsPage() {
  const requests = await prisma.serviceRequest.findMany({
    include: { client: true, category: true },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return (
    <div className="grid gap-4">
      {requests.map((request) => (
        <Card key={request.id}>
          <p className="text-xl font-semibold text-foreground">{request.title}</p>
          <p className="mt-2 text-sm text-muted-foreground">
            {request.category.name} - {request.citySnapshot} - {request.status}
          </p>
          <p className="mt-2 text-sm text-muted-foreground">Client: {request.client.email}</p>
        </Card>
      ))}
    </div>
  );
}
