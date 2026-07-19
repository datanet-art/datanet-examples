"use client";

import { ActiveDevices } from "./ActiveDevices";
import { Console } from "./Console";
import { DrawCanvas } from "./DrawCanvas";
import { Footer } from "./Footer";
import { PulseButton } from "./PulseButton";
import { StatusBadge } from "./StatusBadge";
import { useDataNet } from "../lib/useDataNet";

export function Room({ displayName, onLeave }: { displayName: string; onLeave: () => void }) {
  const { status, channel, errorMessage } = useDataNet();
  return (
    <div className="room-shell">
      <header className="room-header">
        <div><span className="wordmark">DataNet</span><span className="room-name">Live Room</span></div>
        <div className="header-actions">
          <span className="display-name">{displayName}</span>
          <StatusBadge status={status} channel={channel} error={errorMessage} />
          <button className="text-button" onClick={onLeave}>Leave</button>
        </div>
      </header>
      <main className="room-grid">
        <DrawCanvas />
        <PulseButton />
        <Console />
        <ActiveDevices />
      </main>
      <Footer />
    </div>
  );
}
