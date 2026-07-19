export interface SavedConfig {
  displayName: string;
  channel: string;
  apiKey: string;
}

const CONFIG_KEY = "datanet-live-room:config";
const DEVICE_KEY = "datanet-live-room:device-id";

export function loadConfig(): SavedConfig | null {
  try {
    const raw = window.localStorage.getItem(CONFIG_KEY);
    if (!raw) return null;
    const value = JSON.parse(raw) as Partial<SavedConfig>;
    if (!value.displayName || !value.channel || !value.apiKey) return null;
    return value as SavedConfig;
  } catch {
    return null;
  }
}

export function saveConfig(config: SavedConfig): void {
  window.localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
}

export function clearConfig(): void {
  window.localStorage.removeItem(CONFIG_KEY);
}

export function getOrCreateDeviceId(): string {
  const existing = window.localStorage.getItem(DEVICE_KEY);
  if (existing) return existing;
  const id = globalThis.crypto?.randomUUID?.() ?? `web-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  window.localStorage.setItem(DEVICE_KEY, id);
  return id;
}
