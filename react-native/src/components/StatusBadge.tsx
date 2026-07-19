import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import type { ConnectionStatus } from '../lib/useDataNet';
import { theme } from '../theme';

const LABELS: Record<ConnectionStatus, string> = {
  idle: 'Not connected',
  connecting: 'Connecting…',
  connected: 'Connected',
  reconnecting: 'Reconnecting…',
  disconnected: 'Disconnected',
  error: 'Error',
};

export function StatusBadge({
  status,
  channel,
  error,
}: {
  status: ConnectionStatus;
  channel: string;
  error?: string;
}) {
  const color =
    status === 'connected'
      ? theme.accent
      : status === 'connecting' || status === 'reconnecting'
        ? theme.amber
        : status === 'error'
          ? theme.red
          : theme.muted;
  const detail = status === 'connected' ? ` · ${channel}` : status === 'error' && error ? ` — ${error}` : '';
  const loading = status === 'connecting' || status === 'reconnecting';

  return (
    <View style={styles.badge} accessibilityLiveRegion="polite">
      {loading ? (
        <ActivityIndicator size={9} color={color} />
      ) : (
        <View style={[styles.dot, { borderColor: color }, status === 'connected' || status === 'error' ? { backgroundColor: color } : null]} />
      )}
      <Text style={[styles.text, { color }]} numberOfLines={1}>
        {LABELS[status]}{detail}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    minHeight: 34,
    maxWidth: 290,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: theme.border,
    backgroundColor: 'rgba(255,255,255,0.025)',
  },
  dot: { width: 8, height: 8, borderRadius: 4, borderWidth: 1 },
  text: { flexShrink: 1, fontFamily: theme.body, fontSize: 12 },
});
