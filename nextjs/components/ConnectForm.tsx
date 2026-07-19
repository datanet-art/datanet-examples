"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import type { SavedConfig } from "../lib/storage";

const DEFAULT_CHANNEL = "project.your_project_id.live-room";

export function ConnectForm({ initial, onConnect }: { initial: SavedConfig | null; onConnect: (config: SavedConfig) => void }) {
  const [displayName, setDisplayName] = useState(initial?.displayName ?? "");
  const [channel, setChannel] = useState(initial?.channel ?? DEFAULT_CHANNEL);
  const [apiKey, setApiKey] = useState(initial?.apiKey ?? "");

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const config = { displayName: displayName.trim(), channel: channel.trim(), apiKey: apiKey.trim() };
    if (config.displayName && config.channel && config.apiKey) onConnect(config);
  };

  return (
    <main className="connect-shell">
      <section className="connect-card">
        <div className="eyebrow">@datanet/core · React</div>
        <h1>DataNet Live Room</h1>
        <p className="lede">Draw together, send a pulse, inspect the raw stream, and watch presence update across every connected device.</p>
        <form onSubmit={submit} className="connect-form">
          <label>
            <span>Display Name</span>
            <input value={displayName} onChange={(event) => setDisplayName(event.target.value)} placeholder="DataNet’s Browser" autoComplete="nickname" required />
          </label>
          <label>
            <span>Channel</span>
            <input value={channel} onChange={(event) => setChannel(event.target.value)} placeholder={DEFAULT_CHANNEL} autoCapitalize="none" spellCheck={false} required />
          </label>
          <label>
            <span>API Key</span>
            <input value={apiKey} onChange={(event) => setApiKey(event.target.value)} placeholder="ak_…" type="password" autoComplete="off" required />
          </label>
          <button className="primary-button" type="submit">Enter live room <span aria-hidden="true">→</span></button>
        </form>
        <p className="form-note">Your configuration stays in this browser’s local storage.</p>
      </section>
    </main>
  );
}
