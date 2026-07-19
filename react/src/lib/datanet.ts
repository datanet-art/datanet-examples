import { DataNet } from "@datanet/core";
import type { SavedConfig } from "./storage";

export function createRoomClient(config: SavedConfig, deviceId: string): DataNet {
  return new DataNet({
    apiKey: config.apiKey,
    deviceId,
    clientId: "datanet-live-room-react",
    deviceName: config.displayName,
    apiUrl: import.meta.env.VITE_DATANET_API_URL || undefined,
    wsUrl: import.meta.env.VITE_DATANET_WS_URL || undefined,
  });
}
