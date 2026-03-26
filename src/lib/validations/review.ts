import { z } from "zod";

export const createReviewSchema = z.object({
  requestId: z.string().min(1),
  quoteId: z.string().optional().nullable(),
  professionalId: z.string().min(1),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().min(10).max(1500).optional().nullable(),
});
