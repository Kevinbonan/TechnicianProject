"use client";

import Pusher from "pusher-js";
import { useMemo } from "react";

export function usePusher(config: { key?: string | null; cluster?: string | null }) {
  return useMemo(() => {
    if (!config.key || !config.cluster) {
      return null;
    }

    return new Pusher(config.key, {
      cluster: config.cluster,
      authEndpoint: "/api/realtime/auth",
    });
  }, [config.cluster, config.key]);
}
