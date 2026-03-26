import {
  QuoteStatus,
  RecipientStatus,
  ReviewStatus,
  ServiceRequestStatus,
  UrgencyLevel,
} from "@prisma/client";

import { Badge } from "@/components/ui/badge";

const statusToneMap: Record<string, "neutral" | "success" | "warning" | "danger" | "info"> = {
  DRAFT: "neutral",
  PUBLISHED: "info",
  UNDER_ANALYSIS: "warning",
  QUOTES_RECEIVED: "info",
  QUOTE_ACCEPTED: "success",
  IN_PROGRESS: "warning",
  COMPLETED: "success",
  CANCELLED: "danger",
  EXPIRED: "danger",
  SENT: "info",
  VIEWED: "info",
  ACCEPTED: "success",
  DECLINED: "danger",
  WITHDRAWN: "neutral",
  NOTIFIED: "info",
  RESPONDED: "success",
  FLAGGED: "warning",
  HIDDEN: "danger",
  LOW: "neutral",
  NORMAL: "warning",
  URGENT: "danger",
};

export function StatusBadge({
  status,
}: {
  status: ServiceRequestStatus | QuoteStatus | RecipientStatus | ReviewStatus | UrgencyLevel;
}) {
  return <Badge tone={statusToneMap[status] ?? "neutral"}>{status.replaceAll("_", " ")}</Badge>;
}
