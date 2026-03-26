import { env } from "@/lib/env";
import { storeLocalUpload } from "@/lib/uploads/local";
import { createPresignedUpload } from "@/lib/uploads/s3";

export async function uploadFile(file: File) {
  if (env.STORAGE_DRIVER === "s3") {
    const presigned = await createPresignedUpload({
      fileName: file.name,
      mimeType: file.type,
    });

    return {
      mode: "presigned" as const,
      ...presigned,
    };
  }

  const asset = await storeLocalUpload(file);
  return {
    mode: "local" as const,
    ...asset,
  };
}
