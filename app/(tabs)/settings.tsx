import FontAwesome from '@expo/vector-icons/FontAwesome';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Text as ThemedText, View as ThemedView } from '@/components/Themed';

export default function SettingsScreen() {
  const router = useRouter();

  return (
    <ThemedView style={styles.container}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <ThemedText style={styles.sectionLabel}>Order types</ThemedText>
        <Pressable
          style={styles.row}
          onPress={() => router.push('/order-types')}
          android_ripple={{ color: 'rgba(0,0,0,0.06)' }}
        >
          <FontAwesome name="list" size={20} color="#2f95dc" style={styles.rowIcon} />
          <ThemedText style={styles.rowTitle}>Manage order types</ThemedText>
          <ThemedText style={styles.rowArrow}>›</ThemedText>
        </Pressable>
        <ThemedText style={styles.rowHint}>
          Add, edit, or remove the options shown in the Order Type dropdown.
        </ThemedText>

        <ThemedText style={[styles.sectionLabel, styles.sectionLabelTop]}>App</ThemedText>
        <ThemedText style={styles.comingSoon}>
          Biometric login toggle and clear data will be added in a later step.
        </ThemedText>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: 32 },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    opacity: 0.7,
    marginBottom: 8,
  },
  sectionLabelTop: { marginTop: 24 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: 'rgba(0,0,0,0.03)',
  },
  rowIcon: { marginRight: 12 },
  rowTitle: { flex: 1, fontSize: 17 },
  rowArrow: { fontSize: 22, opacity: 0.5 },
  rowHint: {
    fontSize: 13,
    opacity: 0.7,
    marginTop: 6,
    marginLeft: 4,
  },
  comingSoon: {
    fontSize: 14,
    opacity: 0.7,
    marginTop: 4,
  },
});
