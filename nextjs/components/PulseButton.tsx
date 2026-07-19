"use client";

import { useEffect, useState } from "react";
import { useDataNet } from "../lib/useDataNet";

export function PulseButton() {
  const { status, selfColor, pulseCount, remotePulse, publish } = useDataNet();
  const [ripples, setRipples] = useState<{ id: number; color: string }[]>([]);

  useEffect(() => {
    if (!remotePulse) return;
    setRipples((current) => [...current, remotePulse].slice(-4));
    const timer = window.setTimeout(() => setRipples((current) => current.filter((ripple) => ripple.id !== remotePulse.id)), 900);
    return () => window.clearTimeout(timer);
  }, [remotePulse]);

  const pulse = () => {
    if (publish({ type: "button", color: selfColor })) {
      const local = { id: Date.now(), color: selfColor };
      setRipples((current) => [...current, local].slice(-4));
      window.setTimeout(() => setRipples((current) => current.filter((ripple) => ripple.id !== local.id)), 900);
    }
  };

  return (
    <section className="panel pulse-panel">
      <div className="panel-heading"><div><span className="panel-kicker">02 · shared event</span><h2>Pulse</h2></div><strong className="pulse-count">{pulseCount}</strong></div>
      <div className="pulse-stage">
        {ripples.map((ripple) => <span key={ripple.id} className="pulse-ripple" style={{ borderColor: ripple.color }} />)}
        <button className="pulse-button" style={{ "--pulse-color": selfColor } as React.CSSProperties} onClick={pulse} disabled={status !== "connected"}>
          <span>Send</span><strong>Pulse</strong>
        </button>
      </div>
      <p className="panel-caption">Every press becomes one small event in the shared channel.</p>
    </section>
  );
}
