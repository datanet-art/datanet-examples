import { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { useDataNet } from '../lib/useDataNet';
import { theme } from '../theme';

export function PulseButton() {
  const { status, selfColor, pulseCount, remotePulse, publish } = useDataNet();
  const scale = useRef(new Animated.Value(0.75)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  const animate = () => {
    scale.setValue(0.75);
    opacity.setValue(0.85);
    Animated.parallel([
      Animated.timing(scale, { toValue: 2.3, duration: 780, useNativeDriver: true }),
      Animated.timing(opacity, { toValue: 0, duration: 780, useNativeDriver: true }),
    ]).start();
  };

  useEffect(() => {
    if (remotePulse) animate();
    // The animation values are stable refs; remotePulse is the event trigger.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remotePulse]);

  const pulse = () => {
    if (publish({ type: 'button', color: selfColor })) animate();
  };

  return (
    <View style={styles.panel}>
      <View style={styles.heading}>
        <View><Text style={styles.kicker}>02 · SHARED EVENT</Text><Text style={styles.title}>Pulse</Text></View>
        <Text style={styles.count}>{pulseCount}</Text>
      </View>
      <View style={styles.stage}>
        <Animated.View
          pointerEvents="none"
          style={[styles.ripple, { borderColor: remotePulse?.color ?? selfColor, opacity, transform: [{ scale }] }]}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Send pulse"
          disabled={status !== 'connected'}
          onPress={pulse}
          style={({ pressed }) => [styles.button, { borderColor: selfColor }, (pressed || status !== 'connected') && styles.buttonPressed]}>
          <Text style={styles.send}>SEND</Text>
          <Text style={styles.pulse}>Pulse</Text>
        </Pressable>
      </View>
      <Text style={styles.caption}>Every press becomes one small event in the shared channel.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { overflow: 'hidden', borderRadius: 16, borderWidth: 1, borderColor: theme.border, backgroundColor: theme.panel },
  heading: { minHeight: 76, paddingHorizontal: 18, paddingVertical: 15, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: theme.border },
  kicker: { color: theme.accent, fontFamily: theme.heading, fontSize: 10, fontWeight: '600', letterSpacing: 1.3 },
  title: { marginTop: 4, color: theme.text, fontFamily: theme.heading, fontSize: 23, letterSpacing: -0.8 },
  count: { color: theme.accent, fontFamily: theme.heading, fontSize: 27 },
  stage: { height: 270, alignItems: 'center', justifyContent: 'center' },
  ripple: { position: 'absolute', width: 144, height: 144, borderRadius: 72, borderWidth: 2 },
  button: { width: 148, height: 148, zIndex: 2, borderRadius: 74, borderWidth: 1, backgroundColor: '#0c0d10', alignItems: 'center', justifyContent: 'center', shadowColor: theme.accent, shadowOpacity: 0.2, shadowRadius: 24 },
  buttonPressed: { opacity: 0.45, transform: [{ scale: 0.97 }] },
  send: { color: theme.muted, fontFamily: theme.body, fontSize: 10, letterSpacing: 1.7 },
  pulse: { marginTop: 2, color: theme.text, fontFamily: theme.heading, fontSize: 25 },
  caption: { paddingHorizontal: 22, paddingBottom: 20, color: '#727582', fontFamily: theme.body, fontSize: 11, lineHeight: 17, textAlign: 'center' },
});
