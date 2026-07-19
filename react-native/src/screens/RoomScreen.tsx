import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ActiveDevices } from '../components/ActiveDevices';
import { Console } from '../components/Console';
import { DrawCanvas } from '../components/DrawCanvas';
import { Footer } from '../components/Footer';
import { PulseButton } from '../components/PulseButton';
import { StatusBadge } from '../components/StatusBadge';
import { useDataNet } from '../lib/useDataNet';
import { theme } from '../theme';

export function RoomScreen({ displayName, onLeave }: { displayName: string; onLeave: () => void }) {
  const { status, channel, errorMessage } = useDataNet();
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View style={styles.brandLine}><Text style={styles.wordmark}>DataNet</Text><Text style={styles.roomName}>Live Room</Text></View>
        <Text style={styles.displayName}>{displayName}</Text>
        <View style={styles.actions}>
          <StatusBadge status={status} channel={channel} error={errorMessage} />
          <Pressable onPress={onLeave} hitSlop={10}><Text style={styles.leave}>Leave</Text></Pressable>
        </View>
      </View>
      <View style={styles.grid}>
        <DrawCanvas />
        <PulseButton />
        <ActiveDevices />
        <Console />
      </View>
      <Footer />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.bg },
  content: { paddingHorizontal: 16 },
  header: { paddingVertical: 20, gap: 12, borderBottomWidth: 1, borderBottomColor: theme.border },
  brandLine: { flexDirection: 'row', alignItems: 'center' },
  wordmark: { color: theme.text, fontFamily: theme.heading, fontSize: 22, fontWeight: '700', letterSpacing: -1 },
  roomName: { marginLeft: 13, paddingLeft: 13, borderLeftWidth: 1, borderLeftColor: theme.border, color: theme.muted, fontFamily: theme.body, fontSize: 13 },
  displayName: { color: '#c9c8ce', fontFamily: theme.body, fontSize: 12 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  leave: { color: theme.muted, fontFamily: theme.body, fontSize: 12 },
  grid: { gap: 14, paddingVertical: 18 },
});
