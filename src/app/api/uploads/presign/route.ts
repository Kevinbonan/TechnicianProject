import { NextResponse } from "next/server";

import { requireApiSession } from "@/lib/api";
import { env } from "@/lib/env";
import { createPresignedUpload } from "@/lib/uploads/s3";

export async function POST(request: Request) {
  try {
    await requireApiSession();
    const body = await request.json();
    if (env.STORAGE_DRIVER !== "s3") {
      return NextResponse.json({ mode: "local", message: "Le stockage local ne requiert pas de signature." });
    }

    const upload = await createPresignedUpload({
      fileName: body.fileName,
      mimeType: body.mimeType,
      folder: "requests",
    });

    return NextResponse.json({
      mode: "presigned",
      ...upload,
    });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Presign impossible." }, { status: 400 });
  }
}
