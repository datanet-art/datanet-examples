#!/usr/bin/env node
/**
 * Arduino Serial -> DataNet bridge (Node.js)
 *
 * Reads one JSON object per line from USB serial and publishes it to DataNet.
 * See ../README.md for the complete Arduino upload and bridge setup.
 */

import "./env.mjs";
import { DataNet } from "@datanet/core";
import { ReadlineParser } from "@serialport/parser-readline";
import { SerialPort } from "serialport";

// Node 20/21 do not provide a global WebSocket. Node 22+ does.
if (!globalThis.WebSocket) {
  const { WebSocket } = await import("ws");
  globalThis.WebSocket = WebSocket;
}

const API_KEY = process.env.DATANET_API_KEY ?? "";
const CHANNEL = process.env.DATANET_CHANNEL ?? "";
const DEVICE_ID = process.env.DATANET_DEVICE_ID ?? "arduino-serial-node-bridge";
const SERIAL_PORT = process.env.SERIAL_PORT ?? "";
const BAUD_RATE = Number.parseInt(process.env.BAUD_RATE ?? "115200", 10);
const ROUTE_BY_SENSOR = process.env.ROUTE_BY_SENSOR === "1";
const DEBUG = process.env.DEBUG === "1";

if (!API_KEY || !CHANNEL || API_KEY.includes("your_api_key")) {
  console.error("Set DATANET_API_KEY and DATANET_CHANNEL in .env.");
  console.error("Copy .env.example to .env, then replace the placeholders.");
  process.exit(1);
}

async function findArduinoPort() {
  const ports = await SerialPort.list();
  if (DEBUG) console.log("[serial] available ports:", ports.map((port) => port.path));

  const arduino = ports.find((port) =>
    /arduino|ch340|ch341|ftdi|cp210|usbmodem|usbserial/i.test(
      [port.manufacturer, port.vendorId, port.productId, port.path].join(" "),
    ),
  );
  if (arduino) return arduino.path;

  return ports.find((port) => /usb|ttyusb|ttyacm|cu\.usb/i.test(port.path))?.path ?? null;
}

function targetChannel(data) {
  return ROUTE_BY_SENSOR && data.sensor ? `${CHANNEL}.${data.sensor}` : CHANNEL;
}

const client = new DataNet({
  apiKey: API_KEY,
  deviceId: DEVICE_ID,
  clientId: "datanet-serial-bridge-node",
});

client.on("connect", () => console.log("[datanet] connected"));
client.on("disconnect", () => console.log("[datanet] disconnected"));
client.on("error", (error) => console.error("[datanet] error:", error));

console.log("DataNet Arduino Serial Bridge (Node.js)");
console.log(`Channel: ${CHANNEL}${ROUTE_BY_SENSOR ? ".<sensor>" : ""}`);

try {
  await client.connect();
} catch (error) {
  console.error("[datanet] connection failed:", error instanceof Error ? error.message : error);
  process.exit(1);
}

if (!client.connected) {
  console.error("[datanet] authentication did not establish a WebSocket connection. Check DATANET_API_KEY.");
  process.exit(1);
}
console.log("[datanet] ready to publish");

const portPath = SERIAL_PORT || (await findArduinoPort());
if (!portPath) {
  console.error("No USB serial port found. Run `npm run list-ports`, then set SERIAL_PORT in .env.");
  client.disconnect();
  process.exit(1);
}

const port = new SerialPort({ path: portPath, baudRate: BAUD_RATE });
const parser = port.pipe(new ReadlineParser({ delimiter: "\n" }));
let messageCount = 0;

port.on("open", () => {
  console.log(`[serial] opened ${portPath} @ ${BAUD_RATE} baud`);
  console.log("[bridge] forwarding serial JSON to DataNet");
});

port.on("error", (error) => {
  console.error("[serial] error:", error.message);
  if (/resource busy|access denied/i.test(error.message)) {
    console.error("[serial] close Arduino Serial Monitor and any other program using this port, then retry.");
  }
  client.disconnect();
  process.exitCode = 1;
});

parser.on("data", (raw) => {
  const line = raw.trim();
  if (!line.startsWith("{")) return;

  let data;
  try {
    data = JSON.parse(line);
  } catch {
    if (DEBUG) console.warn("[serial] invalid JSON:", line);
    return;
  }

  if (data.status) {
    console.log("[serial] sketch status:", data.status);
    return;
  }

  const channel = targetChannel(data);
  client.publish(channel, data);
  messageCount += 1;
  console.log(`[publish ${messageCount}] ${channel}: ${JSON.stringify(data)}`);
});

let shuttingDown = false;
function shutdown() {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log("\n[bridge] shutting down");
  client.disconnect();
  if (port.isOpen) port.close(() => process.exit(0));
  else process.exit(0);
}

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, shutdown);
}
