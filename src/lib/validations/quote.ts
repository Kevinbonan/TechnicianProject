import { QuoteType } from "@prisma/client";
import { z } from "zod";

export const quoteItemSchema = z.object({
  label: z.string().min(2).max(120),
  description: z.string().max(500).optional().nullable(),
  quantity: z.coerce.number().positive(),
  unit: z.string().max(20).optional().nullable(),
  unitPrice: z.coerce.number().min(0),
});

export const createQuoteSchema = z.object({
  requestId: z.string().min(1),
  type: z.nativeEnum(QuoteType),
  message: z.string().max(1500).optional().nullable(),
  travelFee: z.coerce.number().min(0).default(0),
  taxAmount: z.coerce.number().min(0).default(0),
  validUntil: z.string().optional().nullable(),
  estimatedStartDate: z.string().optional().nullable(),
  estimatedDurationHours: z.coerce.number().int().min(1).max(720).optional().nullable(),
  visitRequired: z.boolean().default(false),
  items: z.array(quoteItemSchema).min(1),
});
