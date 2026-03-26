import { z } from "zod";

export const passwordSchema = z
  .string()
  .min(8, "Le mot de passe doit contenir au moins 8 caracteres.")
  .max(64, "Le mot de passe est trop long.");

export const loginSchema = z.object({
  email: z.string().email("Adresse email invalide."),
  password: passwordSchema,
});

export const registerClientSchema = z.object({
  email: z.string().email(),
  password: passwordSchema,
  firstName: z.string().min(2),
  lastName: z.string().min(2),
  phone: z.string().min(8).max(20).optional().or(z.literal("")),
});

export const registerProfessionalSchema = registerClientSchema.extend({
  businessName: z.string().min(2),
  legalName: z.string().min(2).optional().or(z.literal("")),
  siret: z.string().regex(/^\d{14}$/, "Le SIRET doit contenir 14 chiffres."),
  bio: z.string().min(20).max(1000),
  yearsExperience: z.coerce.number().int().min(0).max(60).optional(),
  hourlyRate: z.coerce.number().min(0).optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  postalCode: z.string().min(4).max(10),
  city: z.string().min(2),
  line1: z.string().min(5),
  categories: z.array(z.string()).min(1),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email(),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(10),
  password: passwordSchema,
});
