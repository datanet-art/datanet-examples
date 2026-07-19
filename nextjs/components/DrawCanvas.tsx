"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import type { Point } from "../lib/protocol";
import { useDataNet } from "../lib/useDataNet";

interface DraftStroke { id: string; points: Point[] }

function pointsAttribute(points: Point[]): string {
  return points.map(([x, y]) => `${x * 1000},${y * 600}`).join(" ");
}

export function DrawCanvas() {
  const { status, selfColor, strokes, canvasRevision, publish, clearCanvas } = useDataNet();
  const [draft, setDraft] = useState<DraftStroke | null>(null);
  const draftRef = useRef<DraftStroke | null>(null);
  const pendingRef = useRef<Point[]>([]);
  const timerRef = useRef<number | null>(null);
  const releaseTimerRef = useRef<number | null>(null);

  const flush = useCallback((done = false) => {
    const current = draftRef.current;
    if (!current || (!pendingRef.current.length && !done)) return;
    const points = pendingRef.current;
    pendingRef.current = [];
    publish({ type: "draw", strokeId: current.id, color: selfColor, points, ...(done ? { done: true } : {}) });
  }, [publish, selfColor]);

  const cancelDraft = useCallback(() => {
    if (timerRef.current !== null) window.clearInterval(timerRef.current);
    if (releaseTimerRef.current !== null) window.clearTimeout(releaseTimerRef.current);
    timerRef.current = null;
    releaseTimerRef.current = null;
    draftRef.current = null;
    pendingRef.current = [];
    setDraft(null);
  }, []);

  useEffect(() => {
    cancelDraft();
  }, [canvasRevision, cancelDraft]);

  useEffect(() => cancelDraft, [cancelDraft]);

  const pointFromEvent = (event: ReactPointerEvent<SVGSVGElement>): Point => {
    const rect = event.currentTarget.getBoundingClientRect();
    return [
      Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width)),
      Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height)),
    ];
  };

  const start = (event: ReactPointerEvent<SVGSVGElement>) => {
    if (status !== "connected") return;
    if (releaseTimerRef.current !== null) window.clearTimeout(releaseTimerRef.current);
    releaseTimerRef.current = null;
    event.currentTarget.setPointerCapture(event.pointerId);
    const stroke = { id: globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`, points: [pointFromEvent(event)] };
    draftRef.current = stroke;
    pendingRef.current = [...stroke.points];
    setDraft(stroke);
    timerRef.current = window.setInterval(() => flush(false), 60);
  };

  const move = (event: ReactPointerEvent<SVGSVGElement>) => {
    if (!draftRef.current) return;
    const point = pointFromEvent(event);
    draftRef.current = { ...draftRef.current, points: [...draftRef.current.points, point] };
    pendingRef.current.push(point);
    setDraft(draftRef.current);
  };

  const finish = () => {
    if (!draftRef.current) return;
    if (timerRef.current !== null) window.clearInterval(timerRef.current);
    timerRef.current = null;
    flush(true);
    releaseTimerRef.current = window.setTimeout(() => {
      setDraft(null);
      releaseTimerRef.current = null;
    }, 120);
    draftRef.current = null;
  };

  return (
    <section className="panel draw-panel">
      <div className="panel-heading">
        <div><span className="panel-kicker">01 · shared gesture</span><h2>Draw</h2></div>
        <div className="panel-heading-actions">
          <span className="panel-hint">pointer / touch</span>
          <button className="clear-button" type="button" onClick={clearCanvas} disabled={status !== "connected"} aria-label="Clear shared drawing canvas">Clear</button>
        </div>
      </div>
      <svg
        className={`drawing-surface ${status !== "connected" ? "is-disabled" : ""}`}
        viewBox="0 0 1000 600"
        preserveAspectRatio="none"
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={finish}
        onPointerCancel={finish}
        aria-label="Shared drawing canvas"
      >
        <defs><pattern id="grid" width="50" height="50" patternUnits="userSpaceOnUse"><path d="M 50 0 L 0 0 0 50" fill="none" stroke="rgba(255,255,255,.035)" strokeWidth="1" /></pattern></defs>
        <rect width="1000" height="600" fill="url(#grid)" />
        {strokes.map((stroke) => <polyline key={stroke.id} points={pointsAttribute(stroke.points)} fill="none" stroke={stroke.color} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />)}
        {draft && <polyline points={pointsAttribute(draft.points)} fill="none" stroke={selfColor} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />}
      </svg>
      {status !== "connected" && <div className="canvas-lock">Drawing resumes when connected</div>}
    </section>
  );
}
