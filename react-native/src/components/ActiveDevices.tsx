import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useDataNet } from '../lib/useDataNet';
import { theme } from '../theme';

export function ActiveDevices() {
  const { members, serverOccupancy } = useDataNet();
  return (
    <View style={styles.panel}>
      <View style={styles.heading}>
        <View><Text style={styles.kicker}>03 · ROOM PRESENCE</Text><Text style={styles.title}>Active devices</Text></View>
        <View style={styles.counts}>
          <Text style={styles.count}>{members.length}</Text><Text style={styles.countLabel}>derived</Text>
          <Text style={styles.count}>{serverOccupancy ?? '—'}</Text><Text style={styles.countLabel}>server</Text>
        </View>
      </View>
      <ScrollView style={styles.list} nestedScrollEnabled>
        {members.map(member => (
          <View style={styles.row} key={member.deviceId}>
            <View style={[styles.swatch, { backgroundColor: member.color, shadowColor: member.color }]} />
            <View style={styles.identity}>
              <Text style={styles.name} numberOfLines={1}>{member.name}</Text>
              <Text style={styles.id} numberOfLines={1}>{member.deviceId.slice(0, 18)}</Text>
            </View>
            {member.isSelf && <Text style={styles.you}>YOU</Text>}
          </View>
        ))}
        {members.length === 0 && <Text style={styles.empty}>Presence appears after connection.</Text>}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { overflow: 'hidden', borderRadius: 16, borderWidth: 1, borderColor: theme.border, backgroundColor: theme.panel },
  heading: { minHeight: 76, paddingHorizontal: 18, paddingVertical: 15, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: theme.border },
  kicker: { color: theme.accent, fontFamily: theme.heading, fontSize: 10, fontWeight: '600', letterSpacing: 1.3 },
  title: { marginTop: 4, color: theme.text, fontFamily: theme.heading, fontSize: 23, letterSpacing: -0.8 },
  counts: { display: 'flex', flexDirection: 'row', flexWrap: 'wrap', maxWidth: 78, justifyContent: 'flex-end', alignItems: 'baseline', columnGap: 4 },
  count: { color: theme.accent, fontFamily: theme.heading, fontSize: 17 },
  countLabel: { color: '#696c78', fontFamily: theme.body, fontSize: 8, textTransform: 'uppercase' },
  list: { maxHeight: 250, padding: 10 },
  row: { minHeight: 54, paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center', gap: 12 },
  swatch: { width: 9, height: 9, borderRadius: 5, shadowOpacity: 0.65, shadowRadius: 8 },
  identity: { flex: 1 },
  name: { color: theme.text, fontFamily: theme.body, fontSize: 13, fontWeight: '600' },
  id: { marginTop: 2, color: '#686b76', fontFamily: 'Menlo', fontSize: 9 },
  you: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12, overflow: 'hidden', color: theme.accent, backgroundColor: 'rgba(62,207,142,0.08)', fontSize: 9, fontWeight: '700' },
  empty: { padding: 18, color: '#656873', fontFamily: theme.body, fontSize: 12 },
});
