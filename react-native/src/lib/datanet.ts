import { DataNet } from '@datanet/core';
import type { SavedConfig } from './storage';

export const DATANET_API_URL = 'https://api.datanet.art';
export const DATANET_WS_URL = 'wss://ws.datanet.art';

export function createRoomClient(config: SavedConfig, deviceId: string): DataNet {
  return new DataNet({
    apiKey: config.apiKey,
    deviceId,
    clientId: 'datanet-live-room-react-native',
    deviceName: config.displayName,
    apiUrl: DATANET_API_URL,
    wsUrl: DATANET_WS_URL,
  });
}
