import { ServiceRequestVisibility, UrgencyLevel } from "@prisma/client";
import { z } from "zod";

const uploadedAssetSchema = z.object({
  fileName: z.string(),
  mimeType: z.string(),
  size: z.number().int().positive(),
  type: z.enum(["IMAGE", "VIDEO"]),
  storageKey: z.string(),
  url: z.string().url(),
  thumbnailUrl: z.string().url().nullable().optional(),
  width: z.number().int().nullable().optional(),
  height: z.number().int().nullable().optional(),
  durationSec: z.number().int().nullable().optional(),
});

export const createRequestSchema = z
  .object({
    categoryId: z.string().min(1),
    title: z.string().min(8).max(140),
    description: z.string().min(20).max(4000),
    visibility: z.nativeEnum(ServiceRequestVisibility),
    targetProfessionalId: z.string().optional().nullable(),
    urgency: z.nativeEnum(UrgencyLevel).default(UrgencyLevel.NORMAL),
    budgetMin: z.coerce.number().min(0).optional().nullable(),
    budgetMax: z.coerce.number().min(0).optional().nullable(),
    preferredStartDate: z.string().optional().nullable(),
    preferredEndDate: z.string().optional().nullable(),
    availabilityNotes: z.string().max(1000).optional().nullable(),
    allowMediaDownload: z.boolean().default(false),
    address: z.object({
      label: z.string().max(60).optional().nullable(),
      line1: z.string().min(5),
      line2: z.string().max(120).optional().nullable(),
      city: z.string().min(2),
      postalCode: z.string().min(4).max(10),
      countryCode: z.string().default("FR"),
      instructions: z.string().max(500).optional().nullable(),
    }),
    media: z.array(uploadedAssetSchema).max(10).default([]),
  })
  .superRefine((value, ctx) => {
    if (value.visibility === ServiceRequestVisibility.DIRECT && !value.targetProfessionalId) {
      ctx.addIssue({
        path: ["targetProfessionalId"],
        code: z.ZodIssueCode.custom,
        message: "Un professionnel cible est requis pour une demande directe.",
      });
    }

    if (value.budgetMin && value.budgetMax && value.budgetMin > value.budgetMax) {
      ctx.addIssue({
        path: ["budgetMax"],
        code: z.ZodIssueCode.custom,
        message: "Le budget max doit etre superieur au budget min.",
      });
    }
  });

export const publishRequestSchema = z.object({
  requestId: z.string().min(1),
});
