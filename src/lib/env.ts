import "server-only";

import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  APP_NAME: z.string().default("Artisans Connect"),
  NEXTAUTH_URL: z.string().url().default("http://localhost:3000"),
  NEXTAUTH_SECRET: z.string().min(16).default("change-me-in-production-secret"),
  DATABASE_URL: z
    .string()
    .default("postgresql://postgres:postgres@localhost:5432/artisans?schema=public"),
  RESEND_API_KEY: z.string().optional(),
  EMAIL_FROM: z.string().default("Artisans Connect <noreply@example.com>"),
  PUSHER_APP_ID: z.string().optional(),
  PUSHER_KEY: z.string().optional(),
  PUSHER_SECRET: z.string().optional(),
  PUSHER_CLUSTER: z.string().default("eu"),
  STORAGE_DRIVER: z.enum(["local", "s3"]).default("local"),
  STORAGE_BASE_URL: z.string().default("http://localhost:3000"),
  S3_REGION: z.string().default("auto"),
  S3_BUCKET: z.string().optional(),
  S3_ACCESS_KEY_ID: z.string().optional(),
  S3_SECRET_ACCESS_KEY: z.string().optional(),
  S3_ENDPOINT: z.string().optional(),
  NEXT_PUBLIC_APP_URL: z.string().url().default("http://localhost:3000"),
});

export const env = envSchema.parse(process.env);

export const isProduction = env.NODE_ENV === "production";
