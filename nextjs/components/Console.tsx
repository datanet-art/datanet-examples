"use client";

import { useEffect, useRef } from "react";
import { useDataNet } from "../lib/useDataNet";

export function Console() {
  const { consoleEntries } = useDataNet();
  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [consoleEntries]);

  return (
    <section className="panel console-panel">
      <div className="panel-heading"><div><span className="panel-kicker">03 · channel stream</span><h2>Console</h2></div><span className="live-indicator"><i />live</span></div>
      <div className="console-feed" ref={scrollRef} role="log" aria-live="polite">
        {consoleEntries.length === 0 ? <div className="empty-state">Waiting for the first channel message…</div> : consoleEntries.map((entry) => (
          <div className="console-row" key={entry.id}>
            <time>{new Date(entry.timestamp).toLocaleTimeString([], { hour12: false })}</time>
            <span className="console-from">{entry.from.slice(0, 10)}</span>
            <code>{JSON.stringify(entry.message)}</code>
          </div>
        ))}
      </div>
    </section>
  );
}
