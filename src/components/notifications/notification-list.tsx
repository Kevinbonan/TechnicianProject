import Link from "next/link";

import { Card } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";

export function NotificationList({
  items,
}: {
  items: {
    id: string;
    title: string;
    body: string;
    link?: string | null;
    createdAt: Date;
    isRead: boolean;
  }[];
}) {
  return (
    <div className="space-y-4">
      {items.map((item) => (
        <Card key={item.id} className={item.isRead ? "opacity-80" : ""}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-lg font-semibold text-foreground">{item.title}</p>
              <p className="mt-2 text-sm text-muted-foreground">{item.body}</p>
              {item.link ? (
                <Link href={item.link} className="mt-3 inline-block text-sm font-medium text-secondary">
                  Ouvrir
                </Link>
              ) : null}
            </div>
            <span className="text-xs text-muted-foreground">{formatDate(item.createdAt)}</span>
          </div>
        </Card>
      ))}
    </div>
  );
}
