import { DataNet } from "@datanet/core";
import type { SavedConfig } from "./storage";

export function createRoomClient(config: SavedConfig, deviceId: string): DataNet {
  return new DataNet({
    apiKey: config.apiKey,
    deviceId,
    clientId: "datanet-live-room-nextjs",
    deviceName: config.displayName,
    apiUrl: process.env.NEXT_PUBLIC_DATANET_API_URL || undefined,
    wsUrl: process.env.NEXT_PUBLIC_DATANET_WS_URL || undefined,
  });
}
