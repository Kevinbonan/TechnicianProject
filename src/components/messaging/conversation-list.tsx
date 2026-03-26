import Link from "next/link";

import { Card } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";

export function ConversationList({
  items,
}: {
  items: {
    id: string;
    request: { title: string };
    counterpartName: string;
    lastMessage?: string;
    updatedAt: Date;
  }[];
}) {
  return (
    <div className="grid gap-4">
      {items.map((item) => (
        <Link key={item.id} href={`#conversation-${item.id}`}>
          <Card className="transition hover:border-primary/40">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-lg font-semibold text-foreground">{item.counterpartName}</p>
                <p className="mt-1 text-sm text-muted-foreground">{item.request.title}</p>
              </div>
              <span className="text-xs text-muted-foreground">{formatDate(item.updatedAt)}</span>
            </div>
            <p className="mt-4 line-clamp-2 text-sm text-muted-foreground">{item.lastMessage ?? "Pas encore de message."}</p>
          </Card>
        </Link>
      ))}
    </div>
  );
}
