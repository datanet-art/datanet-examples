import { DataNet } from "@datanet/core";
import type { MessageMeta } from "@datanet/core";
import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";

type ConnectionStatus = "idle" | "connecting" | "connected" | "error";

interface ReceivedMessage {
  id: number;
  from: string;
  timestamp: number;
  value: unknown;
}

const DEFAULT_CHANNEL = "project.your_project_id.react-basic";

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export function App() {
  const [apiKey, setApiKey] = useState("");
  const [channel, setChannel] = useState(DEFAULT_CHANNEL);
  const [message, setMessage] = useState("Hello from React!");
  const [status, setStatus] = useState<ConnectionStatus>("idle");
  const [error, setError] = useState("");
  const [received, setReceived] = useState<ReceivedMessage[]>([]);
  const clientRef = useRef<DataNet | null>(null);
  const messageIdRef = useRef(0);

  useEffect(() => () => clientRef.current?.disconnect(), []);

  const connect = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanApiKey = apiKey.trim();
    const cleanChannel = channel.trim();
    if (!cleanApiKey || !cleanChannel) return;

    clientRef.current?.disconnect();
    setError("");
    setReceived([]);
    setStatus("connecting");

    const client = new DataNet({
      apiKey: cleanApiKey,
      deviceId: `react-basic-${globalThis.crypto?.randomUUID?.() ?? Date.now()}`,
      deviceName: "DataNet’s Browser",
      apiUrl: import.meta.env.VITE_DATANET_API_URL || undefined,
      wsUrl: import.meta.env.VITE_DATANET_WS_URL || undefined,
    });
    clientRef.current = client;

    client.subscribe(cleanChannel, (value: unknown, meta: MessageMeta) => {
      if (clientRef.current !== client) return;
      messageIdRef.current += 1;
      setReceived((current) => [...current, {
        id: messageIdRef.current,
        from: meta.from || "unknown",
        timestamp: meta.timestamp,
        value,
      }].slice(-20));
    });
    client.on("connect", () => {
      if (clientRef.current === client) setStatus("connected");
    });
    client.on("disconnect", () => {
      if (clientRef.current === client) setStatus("idle");
    });
    client.on("error", (connectionError: unknown) => {
      if (clientRef.current !== client) return;
      setError(errorText(connectionError));
      setStatus("error");
    });

    void client.connect().catch((connectionError: unknown) => {
      if (clientRef.current !== client) return;
      setError(errorText(connectionError));
      setStatus("error");
    });
  };

  const disconnect = () => {
    const client = clientRef.current;
    clientRef.current = null;
    client?.disconnect();
    setStatus("idle");
  };

  const publish = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanMessage = message.trim();
    const client = clientRef.current;
    if (!client?.connected || !cleanMessage) return;

    client.publish(channel.trim(), { message: cleanMessage, sentAt: Date.now() });
    setMessage("");
  };

  const connected = status === "connected";
  const connectionLocked = status === "connecting" || connected;

  return (
    <main>
      <header>
        <span className="eyebrow">@datanet/core · beginner</span>
        <h1>React pub/sub</h1>
        <p>Connect to one channel, publish JSON, and render each message that comes back.</p>
      </header>

      <section aria-labelledby="connect-title">
        <div className="section-heading"><span>1</span><h2 id="connect-title">Connect</h2></div>
        <form onSubmit={connect}>
          <label>API key<input type="password" value={apiKey} onChange={(event) => setApiKey(event.target.value)} placeholder="ak_…" autoComplete="off" disabled={connectionLocked} required /></label>
          <label>Channel<input value={channel} onChange={(event) => setChannel(event.target.value)} placeholder={DEFAULT_CHANNEL} autoCapitalize="none" spellCheck={false} disabled={connectionLocked} required /></label>
          <div className="actions">
            <button type="submit" disabled={connectionLocked}>Connect</button>
            <button type="button" className="secondary" onClick={disconnect} disabled={status === "idle"}>Disconnect</button>
          </div>
        </form>
        <p className={`status status-${status}`} role="status">Status: {status}{error ? ` — ${error}` : ""}</p>
      </section>

      <section aria-labelledby="publish-title">
        <div className="section-heading"><span>2</span><h2 id="publish-title">Publish</h2></div>
        <form className="publish-form" onSubmit={publish}>
          <label>Message<input value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Hello from React!" disabled={!connected} required /></label>
          <button type="submit" disabled={!connected || !message.trim()}>Send JSON</button>
        </form>
        <pre>{JSON.stringify({ message: message || "Hello from React!", sentAt: "current timestamp" }, null, 2)}</pre>
      </section>

      <section aria-labelledby="messages-title">
        <div className="section-heading"><span>3</span><h2 id="messages-title">Received messages</h2></div>
        <div className="messages" role="log" aria-live="polite">
          {received.length === 0
            ? <p className="empty">Connect and publish to see your first message.</p>
            : received.map((item) => (
              <article key={item.id}>
                <small>{new Date(item.timestamp).toLocaleTimeString()} · {item.from}</small>
                <code>{JSON.stringify(item.value)}</code>
              </article>
            ))}
        </div>
      </section>

      <footer>Next: explore the <a href="https://github.com/datanet-art/datanet-examples/tree/main/react">advanced React Live Room</a>.</footer>
    </main>
  );
}
