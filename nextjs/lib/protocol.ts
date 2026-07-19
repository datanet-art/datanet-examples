export type Point = [number, number];

export type RoomMessage =
  | { type: "draw"; strokeId: string; color: string; points: Point[]; done?: boolean }
  | { type: "clear" }
  | { type: "button"; color: string }
  | { type: "hello"; name: string; color: string; deviceId: string }
  | { type: "ping"; deviceId: string }
  | { type: "bye"; deviceId: string };

export function isRoomMessage(value: unknown): value is RoomMessage {
  if (!value || typeof value !== "object" || !("type" in value)) return false;
  const type = (value as { type?: unknown }).type;
  return type === "draw" || type === "clear" || type === "button" || type === "hello" || type === "ping" || type === "bye";
}
