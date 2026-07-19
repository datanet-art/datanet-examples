import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { theme } from '../theme';

const LINKS = [
  ['Studio', 'https://www.jordanshaw.com/'],
  ['datanet.art', 'https://datanet.art/'],
  ['DataNet org', 'https://github.com/datanet-art'],
  ['Examples', 'https://github.com/datanet-art/datanet-examples'],
  ['SDK', 'https://github.com/datanet-art/datanet-js'],
] as const;

export function Footer() {
  return (
    <View style={styles.footer}>
      <Text style={styles.tagline}>Data moves better together.</Text>
      <View style={styles.links}>
        {LINKS.map(([label, href]) => (
          <Pressable key={href} onPress={() => Linking.openURL(href).catch(() => {})} accessibilityRole="link">
            <Text style={styles.link}>{label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  footer: { paddingVertical: 26, gap: 15, borderTopWidth: 1, borderTopColor: theme.border },
  tagline: { color: '#60636f', fontFamily: theme.body, fontSize: 11 },
  links: { flexDirection: 'row', flexWrap: 'wrap', gap: 17 },
  link: { color: '#878a95', fontFamily: theme.body, fontSize: 11 },
});
