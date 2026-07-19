const PALETTE = ["#3ecf8e", "#68a7ff", "#f4b860", "#e879f9", "#ff7d7d", "#78dce8", "#c3e88d", "#a78bfa"];

export function colorForDevice(deviceId: string): string {
  let hash = 2166136261;
  for (let index = 0; index < deviceId.length; index += 1) {
    // FNV-1a intentionally uses bitwise XOR for a stable cross-platform hash.
    // eslint-disable-next-line no-bitwise
    hash ^= deviceId.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return PALETTE[Math.abs(hash) % PALETTE.length] ?? PALETTE[0];
}
