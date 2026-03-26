import sharp from "sharp";

export async function optimizeImage(buffer: Buffer) {
  const image = sharp(buffer).rotate();
  const metadata = await image.metadata();

  const optimizedBuffer = await image
    .resize({ width: 1800, withoutEnlargement: true })
    .webp({ quality: 84 })
    .toBuffer();

  const thumbnailBuffer = await image
    .resize({ width: 480, withoutEnlargement: true })
    .webp({ quality: 72 })
    .toBuffer();

  return {
    buffer: optimizedBuffer,
    thumbnailBuffer,
    width: metadata.width ?? null,
    height: metadata.height ?? null,
    mimeType: "image/webp",
  };
}
