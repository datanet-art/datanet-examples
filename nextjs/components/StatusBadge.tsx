"use client";

import type { ConnectionStatus } from "../lib/useDataNet";

const LABELS: Record<ConnectionStatus, string> = {
  idle: "Not connected",
  connecting: "Connecting…",
  connected: "Connected",
  reconnecting: "Reconnecting…",
  disconnected: "Disconnected",
  error: "Error",
};

export function StatusBadge({ status, channel, error }: { status: ConnectionStatus; channel: string; error?: string }) {
  const detail = status === "connected" ? ` · ${channel}` : status === "error" && error ? ` — ${error}` : "";
  return (
    <div className={`status-badge status-${status}`} role="status" aria-live="polite">
      <span className="status-dot" aria-hidden="true" />
      <span>{LABELS[status]}{detail}</span>
    </div>
  );
}
