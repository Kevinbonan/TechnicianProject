import { mkdir, writeFile } from "fs/promises";
import path from "path";

import { env } from "@/lib/env";
import { optimizeImage } from "@/lib/uploads/image";
import { validateVideoUpload } from "@/lib/uploads/video";
import { slugify } from "@/lib/utils";

const LOCAL_UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");

async function ensureLocalUploadDir() {
  await mkdir(LOCAL_UPLOAD_DIR, { recursive: true });
}

function toPublicUrl(relativePath: string) {
  return `${env.STORAGE_BASE_URL.replace(/\/$/, "")}${relativePath}`;
}

export async function storeLocalUpload(file: File) {
  await ensureLocalUploadDir();

  const originalBuffer = Buffer.from(await file.arrayBuffer());
  const fileBaseName = `${Date.now()}-${slugify(file.name.replace(/\.[^.]+$/, ""))}`;

  if (file.type.startsWith("image/")) {
    if (file.size > 10 * 1024 * 1024) {
      throw new Error("L'image depasse la limite de 10 Mo.");
    }

    const processed = await optimizeImage(originalBuffer);
    const fileName = `${fileBaseName}.webp`;
    const thumbName = `${fileBaseName}-thumb.webp`;
    const filePath = path.join(LOCAL_UPLOAD_DIR, fileName);
    const thumbPath = path.join(LOCAL_UPLOAD_DIR, thumbName);

    await writeFile(filePath, processed.buffer);
    await writeFile(thumbPath, processed.thumbnailBuffer);

    return {
      fileName,
      storageKey: `uploads/${fileName}`,
      url: toPublicUrl(`/uploads/${fileName}`),
      thumbnailUrl: toPublicUrl(`/uploads/${thumbName}`),
      mimeType: processed.mimeType,
      size: processed.buffer.byteLength,
      width: processed.width,
      height: processed.height,
      durationSec: null,
      type: "IMAGE" as const,
    };
  }

  validateVideoUpload(file.type, file.size);
  const extension = path.extname(file.name) || ".mp4";
  const fileName = `${fileBaseName}${extension}`;
  const filePath = path.join(LOCAL_UPLOAD_DIR, fileName);

  await writeFile(filePath, originalBuffer);

  return {
    fileName,
    storageKey: `uploads/${fileName}`,
    url: toPublicUrl(`/uploads/${fileName}`),
    thumbnailUrl: null,
    mimeType: file.type,
    size: file.size,
    width: null,
    height: null,
    durationSec: null,
    type: "VIDEO" as const,
  };
}
