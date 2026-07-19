import type { MessageMeta } from '@datanet/core';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { PropsWithChildren } from 'react';
import { colorForDevice } from './colors';
import { createRoomClient } from './datanet';
import { isRoomMessage } from './protocol';
import type { Point, RoomMessage } from './protocol';
import type { SavedConfig } from './storage';

export type ConnectionStatus =
  | 'idle'
  | 'connecting'
  | 'connected'
  | 'reconnecting'
  | 'disconnected'
  | 'error';

export interface RoomMember {
  deviceId: string;
  name: string;
  color: string;
  lastSeen: number;
  isSelf: boolean;
}

export interface RoomStroke {
  id: string;
  color: string;
  points: Point[];
  done: boolean;
}

export interface ConsoleEntry {
  id: string;
  timestamp: number;
  from: string;
  message: RoomMessage;
}

export interface RemotePulse {
  id: number;
  color: string;
}

interface DataNetContextValue {
  status: ConnectionStatus;
  errorMessage: string;
  channel: string;
  deviceId: string;
  selfColor: string;
  members: RoomMember[];
  serverOccupancy: number | null;
  strokes: RoomStroke[];
  canvasRevision: number;
  consoleEntries: ConsoleEntry[];
  pulseCount: number;
  remotePulse: RemotePulse | null;
  publish: (message: RoomMessage) => boolean;
  clearCanvas: () => boolean;
}

const DataNetContext = createContext<DataNetContextValue | null>(null);

function errorText(error: unknown): string {
  if (error instanceof Error) return error.message.replace(/^DataNet:\s*/, '');
  return 'Unknown connection error';
}

export function DataNetProvider({
  config,
  deviceId,
  children,
}: PropsWithChildren<{ config: SavedConfig; deviceId: string }>) {
  const selfColor = useMemo(() => colorForDevice(deviceId), [deviceId]);
  const [status, setStatus] = useState<ConnectionStatus>('connecting');
  const [errorMessage, setErrorMessage] = useState('');
  const [members, setMembers] = useState<RoomMember[]>([]);
  const [serverOccupancy, setServerOccupancy] = useState<number | null>(null);
  const [strokes, setStrokes] = useState<RoomStroke[]>([]);
  const [canvasRevision, setCanvasRevision] = useState(0);
  const [consoleEntries, setConsoleEntries] = useState<ConsoleEntry[]>([]);
  const [pulseCount, setPulseCount] = useState(0);
  const [remotePulse, setRemotePulse] = useState<RemotePulse | null>(null);
  const clientRef = useRef<ReturnType<typeof createRoomClient> | null>(null);
  const membersRef = useRef(new Map<string, RoomMember>());
  const intentionalCloseRef = useRef(false);

  const syncMembers = useCallback(() => {
    setMembers(
      [...membersRef.current.values()].sort(
        (a, b) => Number(b.isSelf) - Number(a.isSelf) || a.name.localeCompare(b.name),
      ),
    );
  }, []);

  const publish = useCallback(
    (message: RoomMessage): boolean => {
      const client = clientRef.current;
      if (!client?.connected) return false;
      client.publish(config.channel, message);
      return true;
    },
    [config.channel],
  );

  const resetCanvas = useCallback(() => {
    setStrokes([]);
    setCanvasRevision(revision => revision + 1);
  }, []);

  const clearCanvas = useCallback((): boolean => {
    if (!publish({ type: 'clear' })) return false;
    resetCanvas();
    return true;
  }, [publish, resetCanvas]);

  useEffect(() => {
    const client = createRoomClient(config, deviceId);
    const memberMap = membersRef.current;
    clientRef.current = client;
    intentionalCloseRef.current = false;

    const selfHello = (): RoomMessage => ({
      type: 'hello',
      name: config.displayName,
      color: selfColor,
      deviceId,
    });
    const upsertMember = (member: RoomMember) => {
      memberMap.set(member.deviceId, member);
      syncMembers();
    };

    const onMessage = (value: unknown, meta: MessageMeta) => {
      if (!isRoomMessage(value)) return;
      const from = meta.from || ('deviceId' in value ? value.deviceId : 'unknown');
      setConsoleEntries(entries =>
        [
          ...entries,
          {
            id: `${meta.timestamp}-${from}-${Math.random().toString(36).slice(2)}`,
            timestamp: meta.timestamp,
            from,
            message: value,
          },
        ].slice(-200),
      );

      if (value.type === 'hello') {
        const wasKnown = memberMap.has(from);
        upsertMember({
          deviceId: from,
          name: value.name,
          color: value.color || colorForDevice(from),
          lastSeen: Date.now(),
          isSelf: from === deviceId,
        });
        if (!wasKnown && from !== deviceId && client.connected) {
          client.publish(config.channel, selfHello());
        }
      } else if (value.type === 'ping') {
        const existing = memberMap.get(from);
        upsertMember(
          existing
            ? { ...existing, lastSeen: Date.now() }
            : {
                deviceId: from,
                name: `Device ${from.slice(0, 6)}`,
                color: colorForDevice(from),
                lastSeen: Date.now(),
                isSelf: from === deviceId,
              },
        );
        if (!existing && from !== deviceId && client.connected) {
          client.publish(config.channel, selfHello());
        }
      } else if (value.type === 'bye') {
        memberMap.delete(from);
        syncMembers();
      } else if (value.type === 'draw') {
        const strokeKey = `${from}:${value.strokeId}`;
        setStrokes(current => {
          const index = current.findIndex(stroke => stroke.id === strokeKey);
          if (index === -1) {
            return [
              ...current,
              {
                id: strokeKey,
                color: value.color,
                points: value.points,
                done: Boolean(value.done),
              },
            ].slice(-120);
          }
          const next = [...current];
          const existing = next[index];
          next[index] = {
            ...existing,
            points: [...existing.points, ...value.points],
            done: existing.done || Boolean(value.done),
          };
          return next;
        });
      } else if (value.type === 'clear') {
        resetCanvas();
      } else if (value.type === 'button') {
        setPulseCount(count => count + 1);
        if (from !== deviceId) setRemotePulse({ id: Date.now(), color: value.color });
      }
    };

    const onConnect = () => {
      setErrorMessage('');
      setStatus('connected');
      upsertMember({
        deviceId,
        name: config.displayName,
        color: selfColor,
        lastSeen: Date.now(),
        isSelf: true,
      });
      client.publish(config.channel, selfHello());
    };
    const onDisconnect = () =>
      setStatus(intentionalCloseRef.current ? 'disconnected' : 'reconnecting');
    const onError = (error: unknown) => {
      setErrorMessage(errorText(error));
      setStatus('error');
    };

    client.subscribe(config.channel, onMessage);
    client.on('connect', onConnect);
    client.on('disconnect', onDisconnect);
    client.on('error', onError);
    setStatus('connecting');
    client.connect().catch(onError);

    const pingTimer = setInterval(() => {
      if (client.connected) client.publish(config.channel, { type: 'ping', deviceId });
    }, 10_000);
    const sweepTimer = setInterval(() => {
      const cutoff = Date.now() - 25_000;
      let changed = false;
      memberMap.forEach((member, id) => {
        if (!member.isSelf && member.lastSeen < cutoff) {
          memberMap.delete(id);
          changed = true;
        }
      });
      if (changed) syncMembers();
    }, 5_000);
    const pollPresence = async () => {
      if (!client.connected) return;
      try {
        const result = await client.getPresence(config.channel);
        setServerOccupancy(result.occupancy);
      } catch (error) {
        setErrorMessage(errorText(error));
      }
    };
    const presenceTimer = setInterval(() => pollPresence().catch(() => {}), 10_000);
    const initialPresenceTimer = setTimeout(() => pollPresence().catch(() => {}), 800);

    return () => {
      clearInterval(pingTimer);
      clearInterval(sweepTimer);
      clearInterval(presenceTimer);
      clearTimeout(initialPresenceTimer);
      intentionalCloseRef.current = true;
      if (client.connected) client.publish(config.channel, { type: 'bye', deviceId });
      client.off('connect', onConnect);
      client.off('disconnect', onDisconnect);
      client.off('error', onError);
      client.unsubscribe(config.channel, onMessage);
      client.disconnect();
      clientRef.current = null;
      memberMap.clear();
    };
  }, [config, deviceId, resetCanvas, selfColor, syncMembers]);

  const value = useMemo<DataNetContextValue>(
    () => ({
      status,
      errorMessage,
      channel: config.channel,
      deviceId,
      selfColor,
      members,
      serverOccupancy,
      strokes,
      canvasRevision,
      consoleEntries,
      pulseCount,
      remotePulse,
      publish,
      clearCanvas,
    }),
    [
      status,
      errorMessage,
      config.channel,
      deviceId,
      selfColor,
      members,
      serverOccupancy,
      strokes,
      canvasRevision,
      consoleEntries,
      pulseCount,
      remotePulse,
      publish,
      clearCanvas,
    ],
  );

  return <DataNetContext.Provider value={value}>{children}</DataNetContext.Provider>;
}

export function useDataNet(): DataNetContextValue {
  const value = useContext(DataNetContext);
  if (!value) throw new Error('useDataNet must be used inside DataNetProvider');
  return value;
}
