import AsyncStorage from '@react-native-async-storage/async-storage';

export interface SavedConfig {
  displayName: string;
  channel: string;
  apiKey: string;
}

const CONFIG_KEY = 'datanet-live-room:config';
const DEVICE_KEY = 'datanet-live-room:device-id';

export async function loadConfig(): Promise<SavedConfig | null> {
  try {
    const raw = await AsyncStorage.getItem(CONFIG_KEY);
    if (!raw) return null;
    const value = JSON.parse(raw) as Partial<SavedConfig>;
    if (!value.displayName || !value.channel || !value.apiKey) return null;
    return value as SavedConfig;
  } catch {
    return null;
  }
}

export async function saveConfig(config: SavedConfig): Promise<void> {
  await AsyncStorage.setItem(CONFIG_KEY, JSON.stringify(config));
}

export async function clearConfig(): Promise<void> {
  await AsyncStorage.removeItem(CONFIG_KEY);
}

export async function getOrCreateDeviceId(): Promise<string> {
  const existing = await AsyncStorage.getItem(DEVICE_KEY);
  if (existing) return existing;
  const id = `rn-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
  await AsyncStorage.setItem(DEVICE_KEY, id);
  return id;
}
