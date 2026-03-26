import type {
  MessageAttachmentType,
  NotificationType,
  QuoteStatus,
  QuoteType,
  RecipientStatus,
  ReviewStatus,
  ServiceRequestStatus,
  ServiceRequestVisibility,
  UrgencyLevel,
} from "@prisma/client";

export interface UploadedAsset {
  fileName: string;
  mimeType: string;
  size: number;
  type: "IMAGE" | "VIDEO";
  storageKey: string;
  url: string;
  thumbnailUrl?: string | null;
  width?: number | null;
  height?: number | null;
  durationSec?: number | null;
}

export interface RequestListItem {
  id: string;
  title: string;
  status: ServiceRequestStatus;
  visibility: ServiceRequestVisibility;
  urgency: UrgencyLevel;
  citySnapshot: string;
  postalCodeSnapshot: string;
  createdAt: string;
  category: {
    name: string;
    slug: string;
  };
  quotesCount: number;
}

export interface QuoteSummary {
  id: string;
  type: QuoteType;
  status: QuoteStatus;
  totalAmount: number;
  professionalName: string;
  requestTitle: string;
  createdAt: string;
}

export interface ConversationPreview {
  id: string;
  requestId: string;
  requestTitle: string;
  counterpartName: string;
  lastMessage?: string;
  unreadCount: number;
  updatedAt: string;
}

export interface DashboardMetrics {
  openRequests: number;
  pendingQuotes: number;
  acceptedQuotes: number;
  unreadMessages: number;
}

export interface NotificationPayload {
  type: NotificationType;
  title: string;
  body: string;
  link?: string;
  recipientId: string;
}

export interface RequestDetail extends RequestListItem {
  description: string;
  budgetMin?: number | null;
  budgetMax?: number | null;
  availabilityNotes?: string | null;
  preferredStartDate?: string | null;
  preferredEndDate?: string | null;
  recipients: {
    professionalId: string;
    businessName: string;
    recipientStatus: RecipientStatus;
  }[];
  media: UploadedAsset[];
}

export interface ReviewCard {
  id: string;
  rating: number;
  comment?: string | null;
  status: ReviewStatus;
  clientName: string;
  createdAt: string;
}

export interface MessageAttachmentInput {
  url: string;
  type: MessageAttachmentType;
}
