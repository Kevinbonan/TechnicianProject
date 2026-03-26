const ALLOWED_VIDEO_TYPES = ["video/mp4", "video/webm", "video/quicktime"];

export function validateVideoUpload(mimeType: string, size: number) {
  if (!ALLOWED_VIDEO_TYPES.includes(mimeType)) {
    throw new Error("Format video non autorise.");
  }

  if (size > 50 * 1024 * 1024) {
    throw new Error("La video depasse la limite de 50 Mo.");
  }
}
