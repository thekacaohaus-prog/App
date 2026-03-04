import FontAwesome from '@expo/vector-icons/FontAwesome';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  View,
} from 'react-native';

import { Text as ThemedText, View as ThemedView } from '@/components/Themed';
import Colors from '@/constants/Colors';
import { clearAllData } from '@/lib/database';

const BIOMETRIC_KEY = 'biometricEnabled';

export default function SettingsScreen() {
  const router = useRouter();
  const db = useSQLiteContext();
  const [biometricOn, setBiometricOn] = useState(true);
  const [loadingPref, setLoadingPref] = useState(true);

  const loadPref = useCallback(async () => {
    try {
      const value = await AsyncStorage.getItem(BIOMETRIC_KEY);
      setBiometricOn(value !== 'false');
    } catch {
      setBiometricOn(true);
    } finally {
      setLoadingPref(false);
    }
  }, []);

  useEffect(() => {
    loadPref();
  }, [loadPref]);

  const onBiometricToggle = async (value: boolean) => {
    setBiometricOn(value);
    await AsyncStorage.setItem(BIOMETRIC_KEY, value ? 'true' : 'false');
  };

  const handleClearData = () => {
    Alert.alert(
      'Clear all data',
      'This will delete all orders and reset order types to the default list. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear all',
          style: 'destructive',
          onPress: async () => {
            try {
              await clearAllData(db);
              Alert.alert('Done', 'All orders have been deleted and order types reset.');
            } catch (e) {
              Alert.alert('Error', e instanceof Error ? e.message : 'Could not clear data.');
            }
          },
        },
      ]
    );
  };

  return (
    <ThemedView style={styles.container}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <ThemedText style={styles.sectionLabel}>Security</ThemedText>
        <View style={styles.row}>
          <FontAwesome name="hand-o-up" size={20} color={Colors.light.tint} style={styles.rowIcon} />
          <ThemedText style={styles.rowTitle}>Biometric login</ThemedText>
          {!loadingPref && (
            <Switch
              value={biometricOn}
              onValueChange={onBiometricToggle}
              trackColor={{ false: '#ccc', true: Colors.light.tint }}
              thumbColor="#fff"
            />
          )}
        </View>
        <ThemedText style={styles.rowHint}>
          When on, the app asks for fingerprint or face when opening. When off, the app opens directly to the main screen.
        </ThemedText>

        <ThemedText style={[styles.sectionLabel, styles.sectionLabelTop]}>Order types</ThemedText>
        <Pressable
          style={styles.row}
          onPress={() => router.push('/order-types')}
          android_ripple={{ color: 'rgba(0,0,0,0.06)' }}
        >
          <FontAwesome name="list" size={20} color={Colors.light.tint} style={styles.rowIcon} />
          <ThemedText style={styles.rowTitle}>Manage order types</ThemedText>
          <ThemedText style={styles.rowArrow}>›</ThemedText>
        </Pressable>
        <ThemedText style={styles.rowHint}>
          Add, edit, or remove the options shown in the Order Type dropdown.
        </ThemedText>

        <ThemedText style={[styles.sectionLabel, styles.sectionLabelTop]}>Data</ThemedText>
        <Pressable
          style={[styles.row, styles.dangerRow]}
          onPress={handleClearData}
          android_ripple={{ color: 'rgba(200,60,60,0.1)' }}
        >
          <FontAwesome name="trash-o" size={20} color={Colors.light.danger} style={styles.rowIcon} />
          <ThemedText style={styles.dangerRowTitle}>Clear all data</ThemedText>
          <ThemedText style={styles.rowArrow}>›</ThemedText>
        </Pressable>
        <ThemedText style={styles.rowHint}>
          Delete all orders and reset order types. You will be asked to confirm.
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
    borderRadius: 12,
    backgroundColor: '#fdf8f1',
  },
  rowIcon: { marginRight: 12 },
  rowTitle: { flex: 1, fontSize: 17, color: Colors.light.text },
  rowArrow: { fontSize: 22, opacity: 0.5 },
  rowHint: {
    fontSize: 13,
    opacity: 0.7,
    marginTop: 6,
    marginLeft: 4,
  },
  dangerRow: {
    backgroundColor: 'rgba(192,57,43,0.06)',
  },
  dangerRowTitle: {
    flex: 1,
    fontSize: 17,
    color: '#c0392b',
    fontWeight: '500',
  },
});
