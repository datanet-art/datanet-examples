import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import type { SavedConfig } from '../lib/storage';
import { theme } from '../theme';

const DEFAULT_CHANNEL = 'project.your_project_id.live-room';

export function ConnectScreen({
  initial,
  onConnect,
}: {
  initial: SavedConfig | null;
  onConnect: (config: SavedConfig) => void;
}) {
  const [displayName, setDisplayName] = useState(initial?.displayName ?? '');
  const [channel, setChannel] = useState(initial?.channel ?? DEFAULT_CHANNEL);
  const [apiKey, setApiKey] = useState(initial?.apiKey ?? '');
  const ready = Boolean(displayName.trim() && channel.trim() && apiKey.trim());

  const submit = () => {
    if (!ready) return;
    onConnect({ displayName: displayName.trim(), channel: channel.trim(), apiKey: apiKey.trim() });
  };

  return (
    <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.shell} keyboardShouldPersistTaps="handled">
        <View style={styles.card}>
          <Text style={styles.eyebrow}>@DATANET/CORE · REACT NATIVE</Text>
          <Text style={styles.title}>DataNet{`\n`}Live Room</Text>
          <Text style={styles.lede}>
            Draw together, send a pulse, inspect the raw stream, and watch presence update across every connected device.
          </Text>
          <Text style={styles.label}>Display Name</Text>
          <TextInput
            value={displayName}
            onChangeText={setDisplayName}
            placeholder="DataNet’s Phone"
            placeholderTextColor="#666975"
            style={styles.input}
            autoCorrect={false}
          />
          <Text style={styles.label}>Channel</Text>
          <TextInput
            value={channel}
            onChangeText={setChannel}
            placeholder={DEFAULT_CHANNEL}
            placeholderTextColor="#666975"
            style={styles.input}
            autoCapitalize="none"
            autoCorrect={false}
          />
          <Text style={styles.label}>API Key</Text>
          <TextInput
            value={apiKey}
            onChangeText={setApiKey}
            placeholder="ak_…"
            placeholderTextColor="#666975"
            style={styles.input}
            autoCapitalize="none"
            autoCorrect={false}
            secureTextEntry
          />
          <Pressable style={({ pressed }) => [styles.button, (!ready || pressed) && styles.buttonPressed]} onPress={submit} disabled={!ready}>
            <Text style={styles.buttonText}>Enter live room</Text>
            <Text style={styles.buttonArrow}>→</Text>
          </Pressable>
          <Text style={styles.note}>Your configuration stays in this device’s local app storage.</Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: theme.bg },
  shell: { flexGrow: 1, justifyContent: 'center', padding: 20, backgroundColor: theme.bg },
  card: { padding: 28, borderRadius: 22, borderWidth: 1, borderColor: theme.border, backgroundColor: theme.panel },
  eyebrow: { color: theme.accent, fontFamily: theme.heading, fontSize: 11, fontWeight: '600', letterSpacing: 1.5 },
  title: { marginTop: 18, color: theme.text, fontFamily: theme.heading, fontSize: 48, fontWeight: '400', lineHeight: 48, letterSpacing: -2.4 },
  lede: { marginTop: 22, marginBottom: 28, color: theme.muted, fontFamily: theme.body, fontSize: 15, lineHeight: 23 },
  label: { marginBottom: 8, color: '#c9c8ce', fontFamily: theme.body, fontSize: 13, fontWeight: '600' },
  input: { marginBottom: 17, minHeight: 50, paddingHorizontal: 15, borderWidth: 1, borderColor: theme.border, borderRadius: 11, backgroundColor: '#0a0b0f', color: theme.text, fontFamily: theme.body, fontSize: 15 },
  button: { minHeight: 52, marginTop: 7, paddingHorizontal: 20, borderRadius: 26, backgroundColor: theme.accent, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  buttonPressed: { opacity: 0.55, transform: [{ scale: 0.99 }] },
  buttonText: { color: '#07130e', fontFamily: theme.body, fontWeight: '700', fontSize: 15 },
  buttonArrow: { color: '#07130e', fontSize: 21 },
  note: { marginTop: 18, color: '#747784', fontFamily: theme.body, fontSize: 11, textAlign: 'center' },
});
