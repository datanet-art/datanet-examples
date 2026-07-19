import { useEffect, useRef } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useDataNet } from '../lib/useDataNet';
import { theme } from '../theme';

export function Console() {
  const { consoleEntries } = useDataNet();
  const scrollRef = useRef<ScrollView>(null);
  useEffect(() => scrollRef.current?.scrollToEnd({ animated: true }), [consoleEntries]);

  return (
    <View style={styles.panel}>
      <View style={styles.heading}>
        <View><Text style={styles.kicker}>04 · CHANNEL STREAM</Text><Text style={styles.title}>Console</Text></View>
        <View style={styles.live}><View style={styles.liveDot} /><Text style={styles.liveText}>LIVE</Text></View>
      </View>
      <ScrollView ref={scrollRef} style={styles.feed} nestedScrollEnabled>
        {consoleEntries.length === 0 ? (
          <Text style={styles.empty}>Waiting for the first channel message…</Text>
        ) : (
          consoleEntries.map(entry => (
            <View style={styles.row} key={entry.id}>
              <View style={styles.meta}>
                <Text style={styles.time}>{new Date(entry.timestamp).toLocaleTimeString()}</Text>
                <Text style={styles.from}>{entry.from.slice(0, 12)}</Text>
              </View>
              <Text style={styles.code} selectable>{JSON.stringify(entry.message)}</Text>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { overflow: 'hidden', borderRadius: 16, borderWidth: 1, borderColor: theme.border, backgroundColor: theme.panel },
  heading: { minHeight: 76, paddingHorizontal: 18, paddingVertical: 15, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: theme.border },
  kicker: { color: theme.accent, fontFamily: theme.heading, fontSize: 10, fontWeight: '600', letterSpacing: 1.3 },
  title: { marginTop: 4, color: theme.text, fontFamily: theme.heading, fontSize: 23, letterSpacing: -0.8 },
  live: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: theme.accent, shadowColor: theme.accent, shadowOpacity: 1, shadowRadius: 7 },
  liveText: { color: theme.muted, fontFamily: theme.body, fontSize: 9, letterSpacing: 1.2 },
  feed: { maxHeight: 270, paddingVertical: 7 },
  row: { paddingHorizontal: 17, paddingVertical: 9, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.035)' },
  meta: { flexDirection: 'row', gap: 12, marginBottom: 5 },
  time: { color: '#5f626e', fontFamily: 'Menlo', fontSize: 9 },
  from: { color: theme.accent, fontFamily: 'Menlo', fontSize: 9 },
  code: { color: '#c7c6cb', fontFamily: 'Menlo', fontSize: 10, lineHeight: 15 },
  empty: { padding: 22, color: '#656873', fontFamily: theme.body, fontSize: 12 },
});
