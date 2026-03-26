import { z } from "zod";

export const updateProfessionalProfileSchema = z.object({
  businessName: z.string().min(2),
  bio: z.string().min(20).max(1500),
  phone: z.string().min(8).max(20).optional().nullable(),
  yearsExperience: z.coerce.number().int().min(0).max(60).optional().nullable(),
  hourlyRate: z.coerce.number().min(0).optional().nullable(),
  availableForNewRequests: z.boolean().default(true),
});

export const updateClientProfileSchema = z.object({
  firstName: z.string().min(2),
  lastName: z.string().min(2),
  phone: z.string().min(8).max(20).optional().nullable(),
});
