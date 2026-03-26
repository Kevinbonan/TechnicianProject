import Pusher from "pusher";

import { env } from "@/lib/env";

const pusherServer =
  env.PUSHER_APP_ID && env.PUSHER_KEY && env.PUSHER_SECRET
    ? new Pusher({
        appId: env.PUSHER_APP_ID,
        key: env.PUSHER_KEY,
        secret: env.PUSHER_SECRET,
        cluster: env.PUSHER_CLUSTER,
        useTLS: true,
      })
    : null;

export async function triggerRealtime(channel: string, event: string, payload: Record<string, unknown>) {
  if (!pusherServer) {
    console.info("Realtime skipped (missing Pusher credentials)", { channel, event, payload });
    return { skipped: true };
  }

  await pusherServer.trigger(channel, event, payload);
  return { delivered: true };
}

export function getPusherClientConfig() {
  return {
    key: env.PUSHER_KEY,
    cluster: env.PUSHER_CLUSTER,
  };
}

export function getPusherServer() {
  return pusherServer;
}
