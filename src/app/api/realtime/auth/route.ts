import { NextResponse } from "next/server";

import { requireApiSession } from "@/lib/api";
import { getPusherServer } from "@/lib/notifications/realtime";

export async function POST(request: Request) {
  try {
    await requireApiSession();
    const pusher = getPusherServer();

    if (!pusher) {
      return NextResponse.json({ error: "Pusher n'est pas configure." }, { status: 501 });
    }

    const formData = await request.formData();
    const socketId = String(formData.get("socket_id") ?? "");
    const channelName = String(formData.get("channel_name") ?? "");

    const authResponse = pusher.authorizeChannel(socketId, channelName);
    return NextResponse.json(authResponse);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Authentification realtime impossible." },
      { status: 400 },
    );
  }
}
