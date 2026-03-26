import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

import { env } from "@/lib/env";
import { slugify } from "@/lib/utils";

function createClient() {
  if (!env.S3_BUCKET || !env.S3_ACCESS_KEY_ID || !env.S3_SECRET_ACCESS_KEY || !env.S3_ENDPOINT) {
    throw new Error("Configuration S3 incomplete.");
  }

  return new S3Client({
    region: env.S3_REGION,
    endpoint: env.S3_ENDPOINT,
    forcePathStyle: true,
    credentials: {
      accessKeyId: env.S3_ACCESS_KEY_ID,
      secretAccessKey: env.S3_SECRET_ACCESS_KEY,
    },
  });
}

export async function createPresignedUpload(params: {
  fileName: string;
  mimeType: string;
  folder?: string;
}) {
  const client = createClient();
  const extension = params.fileName.split(".").pop() ?? "bin";
  const key = `${params.folder ?? "requests"}/${Date.now()}-${slugify(
    params.fileName.replace(/\.[^.]+$/, ""),
  )}.${extension}`;

  const command = new PutObjectCommand({
    Bucket: env.S3_BUCKET,
    Key: key,
    ContentType: params.mimeType,
  });

  const uploadUrl = await getSignedUrl(client, command, { expiresIn: 300 });
  const assetUrl = env.S3_ENDPOINT
    ? `${env.S3_ENDPOINT.replace(/\/$/, "")}/${env.S3_BUCKET}/${key}`
    : key;

  return {
    uploadUrl,
    storageKey: key,
    url: assetUrl,
  };
}
