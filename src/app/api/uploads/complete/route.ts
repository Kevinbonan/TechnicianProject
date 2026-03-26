import { NextResponse } from "next/server";

import { requireApiSession } from "@/lib/api";
import { env } from "@/lib/env";
import { storeLocalUpload } from "@/lib/uploads/local";

export async function POST(request: Request) {
  try {
    await requireApiSession();
    const contentType = request.headers.get("content-type") ?? "";

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const file = formData.get("file");

      if (!(file instanceof File)) {
        return NextResponse.json({ error: "Aucun fichier fourni." }, { status: 400 });
      }

      const asset = await storeLocalUpload(file);
      return NextResponse.json({ asset });
    }

    const body = await request.json();
    if (env.STORAGE_DRIVER !== "s3") {
      return NextResponse.json({ error: "Le mode local attend un upload multipart." }, { status: 400 });
    }

    return NextResponse.json({
      asset: {
        fileName: body.fileName,
        mimeType: body.mimeType,
        size: body.size,
        type: body.type,
        storageKey: body.storageKey,
        url: body.url,
        thumbnailUrl: body.thumbnailUrl ?? null,
        width: body.width ?? null,
        height: body.height ?? null,
        durationSec: body.durationSec ?? null,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Impossible de finaliser l'upload." },
      { status: 400 },
    );
  }
}
