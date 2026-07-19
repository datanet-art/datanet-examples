import { useEffect, useState } from 'react';
import { ActivityIndicator, StatusBar, StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { DataNetProvider } from './src/lib/useDataNet';
import { clearConfig, getOrCreateDeviceId, loadConfig, saveConfig } from './src/lib/storage';
import type { SavedConfig } from './src/lib/storage';
import { ConnectScreen } from './src/screens/ConnectScreen';
import { RoomScreen } from './src/screens/RoomScreen';
import { theme } from './src/theme';

export default function App() {
  const [ready, setReady] = useState(false);
  const [config, setConfig] = useState<SavedConfig | null>(null);
  const [deviceId, setDeviceId] = useState('');

  useEffect(() => {
    Promise.all([loadConfig(), getOrCreateDeviceId()]).then(([saved, id]) => {
      setConfig(saved);
      setDeviceId(id);
      setReady(true);
    }).catch(() => setReady(true));
  }, []);

  const connect = (next: SavedConfig) => {
    saveConfig(next).catch(() => {});
    setConfig(next);
  };
  const leave = () => {
    clearConfig().catch(() => {});
    setConfig(null);
  };

  return (
    <GestureHandlerRootView style={styles.fill}>
      <SafeAreaProvider>
        <StatusBar barStyle="light-content" backgroundColor={theme.bg} />
        <SafeAreaView style={styles.fill} edges={['top', 'right', 'bottom', 'left']}>
          {!ready || !deviceId ? (
            <View style={styles.loading}><ActivityIndicator color={theme.accent} /></View>
          ) : config ? (
            <DataNetProvider config={config} deviceId={deviceId}>
              <RoomScreen displayName={config.displayName} onLeave={leave} />
            </DataNetProvider>
          ) : (
            <ConnectScreen initial={null} onConnect={connect} />
          )}
        </SafeAreaView>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: theme.bg },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.bg },
});
