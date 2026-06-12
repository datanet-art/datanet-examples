/**
 * Publish DMX frames to a DataNet binary channel from Node.js.
 *
 * Sends a slow rainbow sweep across 4 RGBW fixtures (16 DMX channels),
 * one frame per tick, then disconnects.
 *
 * Usage:
 *   cp .env.example .env   # add your API key + channel
 *   npm install
 *   node publish.mjs
 *
 * Optional env:
 *   DATANET_API_URL / DATANET_WS_URL  — point at a local gateway
 *   DATANET_FRAMES / DATANET_INTERVAL_MS
 */
import "./env.mjs";
import { DataNet, buildDmxFrame } from "@datanet/core";

// Node 20/21 ship without a global WebSocket; Node 22+ has one built in.
if (!globalThis.WebSocket) {
  const { WebSocket } = await import("ws");
  globalThis.WebSocket = WebSocket;
}

const API_KEY = process.env.DATANET_API_KEY;
const CHANNEL = process.env.DATANET_CHANNEL;
if (!API_KEY || !CHANNEL) {
  console.error("Set DATANET_API_KEY and DATANET_CHANNEL (get a key at https://app.datanet.art)");
  process.exit(1);
}

const API_URL     = process.env.DATANET_API_URL     ?? "https://api.datanet.art";
const WS_URL      = process.env.DATANET_WS_URL      ?? "wss://ws.datanet.art";
const FRAMES      = Number.parseInt(process.env.DATANET_FRAMES       ?? "60",  10);
const INTERVAL_MS = Number.parseInt(process.env.DATANET_INTERVAL_MS  ?? "100", 10);

const client = new DataNet({
  apiKey:   API_KEY,
  apiUrl:   API_URL,
  wsUrl:    WS_URL,
  deviceId: "node-dmx-publisher",
});

client.on("connect",    () => console.log(`[dmx] connected — publishing ${FRAMES} frames to ${CHANNEL}`));
client.on("disconnect", () => console.log("[dmx] disconnected"));
client.on("error", (err) => {
  const detail = err?.code ? ` code=${err.code}` : "";
  console.error(`[dmx] error:${detail} ${err instanceof Error ? err.message : String(err)}`);
});

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

await client.connect();

for (let i = 0; i < FRAMES; i++) {
  // Rainbow sweep: hue advances each frame, applied to 4 fixtures in a wave.
  const hue    = (i / FRAMES) * 360;
  const values = [];

  for (let fixture = 0; fixture < 4; fixture++) {
    const angle = ((hue + fixture * 30) % 360) * (Math.PI / 180);
    const dimmer = 200;
    const r = Math.round(Math.max(0, Math.sin(angle)) * 255);
    const g = Math.round(Math.max(0, Math.sin(angle + (2 * Math.PI) / 3)) * 255);
    const b = Math.round(Math.max(0, Math.sin(angle + (4 * Math.PI) / 3)) * 255);
    values.push(dimmer, r, g, b);
  }

  const frame = buildDmxFrame(values, values.length);
  client.publishBinary(CHANNEL, frame, {
    contentType: "binary/dmx",
    metadata: { universe: 0, frame: i },
  });

  if (i === 0 || (i + 1) % 10 === 0 || i === FRAMES - 1) {
    console.log(`[dmx] frame ${i + 1}/${FRAMES}  ch1-4: [${values.slice(0, 4).join(",")}]`);
  }

  if (i < FRAMES - 1) await sleep(INTERVAL_MS);
}

// Allow the last frame to flush before disconnecting.
await sleep(300);
client.disconnect();
