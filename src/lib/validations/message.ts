import { MessageAttachmentType } from "@prisma/client";
import { z } from "zod";

export const createMessageSchema = z.object({
  conversationId: z.string().min(1),
  content: z.string().min(1).max(3000),
  attachmentUrl: z.string().url().optional().nullable(),
  attachmentType: z.nativeEnum(MessageAttachmentType).optional().nullable(),
});
