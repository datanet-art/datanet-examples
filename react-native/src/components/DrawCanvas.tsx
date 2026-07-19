import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Svg, { Line, Polyline } from 'react-native-svg';
import type { Point } from '../lib/protocol';
import { useDataNet } from '../lib/useDataNet';
import { theme } from '../theme';

interface DraftStroke {
  id: string;
  points: Point[];
}

function pointsAttribute(points: Point[], width: number, height: number): string {
  return points.map(([x, y]) => `${x * width},${y * height}`).join(' ');
}

export function DrawCanvas() {
  const { status, selfColor, strokes, canvasRevision, publish, clearCanvas } = useDataNet();
  const [size, setSize] = useState({ width: 1, height: 300 });
  const [draft, setDraft] = useState<DraftStroke | null>(null);
  const draftRef = useRef<DraftStroke | null>(null);
  const pendingRef = useRef<Point[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const releaseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flush = useCallback(
    (done = false) => {
      const current = draftRef.current;
      if (!current || (!pendingRef.current.length && !done)) return;
      const points = pendingRef.current;
      pendingRef.current = [];
      publish({
        type: 'draw',
        strokeId: current.id,
        color: selfColor,
        points,
        ...(done ? { done: true } : {}),
      });
    },
    [publish, selfColor],
  );

  const cancelDraft = useCallback(() => {
    if (timerRef.current !== null) clearInterval(timerRef.current);
    if (releaseTimerRef.current !== null) clearTimeout(releaseTimerRef.current);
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

  const start = useCallback(
    (x: number, y: number) => {
      if (status !== 'connected') return;
      if (releaseTimerRef.current !== null) clearTimeout(releaseTimerRef.current);
      releaseTimerRef.current = null;
      const point: Point = [
        Math.min(1, Math.max(0, x / size.width)),
        Math.min(1, Math.max(0, y / size.height)),
      ];
      const stroke = {
        id: `rn-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        points: [point],
      };
      draftRef.current = stroke;
      pendingRef.current = [point];
      setDraft(stroke);
      timerRef.current = setInterval(() => flush(false), 60);
    },
    [flush, size.height, size.width, status],
  );

  const move = useCallback(
    (x: number, y: number) => {
      if (!draftRef.current) return;
      const point: Point = [
        Math.min(1, Math.max(0, x / size.width)),
        Math.min(1, Math.max(0, y / size.height)),
      ];
      draftRef.current = {
        ...draftRef.current,
        points: [...draftRef.current.points, point],
      };
      pendingRef.current.push(point);
      setDraft(draftRef.current);
    },
    [size.height, size.width],
  );

  const finish = useCallback(() => {
    if (!draftRef.current) return;
    if (timerRef.current !== null) clearInterval(timerRef.current);
    timerRef.current = null;
    flush(true);
    releaseTimerRef.current = setTimeout(() => {
      setDraft(null);
      releaseTimerRef.current = null;
    }, 120);
    draftRef.current = null;
  }, [flush]);

  const pan = useMemo(
    () =>
      Gesture.Pan()
        .runOnJS(true)
        .minDistance(0)
        .onBegin(event => start(event.x, event.y))
        .onUpdate(event => move(event.x, event.y))
        .onFinalize(finish),
    [finish, move, start],
  );

  const grid = [];
  for (let x = 40; x < size.width; x += 40) grid.push(<Line key={`x-${x}`} x1={x} y1={0} x2={x} y2={size.height} stroke="rgba(255,255,255,0.035)" strokeWidth={1} />);
  for (let y = 40; y < size.height; y += 40) grid.push(<Line key={`y-${y}`} x1={0} y1={y} x2={size.width} y2={y} stroke="rgba(255,255,255,0.035)" strokeWidth={1} />);

  return (
    <View style={styles.panel}>
      <View style={styles.heading}>
        <View><Text style={styles.kicker}>01 · SHARED GESTURE</Text><Text style={styles.title}>Draw</Text></View>
        <View style={styles.headingActions}>
          <Text style={styles.hint}>TOUCH</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Clear shared drawing canvas"
            disabled={status !== 'connected'}
            hitSlop={8}
            onPress={clearCanvas}
            style={({ pressed }) => [
              styles.clearButton,
              pressed && status === 'connected' && styles.clearButtonPressed,
              status !== 'connected' && styles.clearButtonDisabled,
            ]}>
            <Text style={styles.clearButtonText}>CLEAR</Text>
          </Pressable>
        </View>
      </View>
      <GestureDetector gesture={pan}>
        <View
          style={[styles.surface, status !== 'connected' && styles.disabled]}
          onLayout={event => setSize({ width: event.nativeEvent.layout.width, height: event.nativeEvent.layout.height })}>
          <Svg width="100%" height="100%">
            {grid}
            {strokes.map(stroke => (
              <Polyline
                key={stroke.id}
                points={pointsAttribute(stroke.points, size.width, size.height)}
                fill="none"
                stroke={stroke.color}
                strokeWidth={5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}
            {draft && (
              <Polyline
                points={pointsAttribute(draft.points, size.width, size.height)}
                fill="none"
                stroke={selfColor}
                strokeWidth={5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
          </Svg>
          {status !== 'connected' && <View style={styles.lock}><Text style={styles.lockText}>Drawing resumes when connected</Text></View>}
        </View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { overflow: 'hidden', borderRadius: 16, borderWidth: 1, borderColor: theme.border, backgroundColor: theme.panel },
  heading: { minHeight: 76, paddingHorizontal: 18, paddingVertical: 15, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: theme.border },
  headingActions: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  kicker: { color: theme.accent, fontFamily: theme.heading, fontSize: 10, fontWeight: '600', letterSpacing: 1.3 },
  title: { marginTop: 4, color: theme.text, fontFamily: theme.heading, fontSize: 23, letterSpacing: -0.8 },
  hint: { color: '#727582', fontFamily: theme.body, fontSize: 9, letterSpacing: 1.2 },
  clearButton: { minHeight: 31, justifyContent: 'center', paddingHorizontal: 11, borderRadius: 8, borderWidth: 1, borderColor: theme.border, backgroundColor: 'rgba(255,255,255,0.025)' },
  clearButtonPressed: { borderColor: '#41434e', backgroundColor: 'rgba(255,255,255,0.06)' },
  clearButtonDisabled: { opacity: 0.38 },
  clearButtonText: { color: '#a9abb4', fontFamily: theme.body, fontSize: 9, letterSpacing: 1.1 },
  surface: { height: 300, position: 'relative', backgroundColor: '#0e0f15' },
  disabled: { opacity: 0.58 },
  lock: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(12,13,16,0.24)' },
  lockText: { color: theme.muted, fontFamily: theme.body, fontSize: 12 },
});
