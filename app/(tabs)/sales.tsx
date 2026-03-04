import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, ScrollView, StyleSheet } from 'react-native';

import { Text as ThemedText, View as ThemedView } from '@/components/Themed';
import Colors from '@/constants/Colors';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function padMonth(m: number): string {
  return String(m).padStart(2, '0');
}

export default function SalesScreen() {
  const db = useSQLiteContext();
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [totalOrders, setTotalOrders] = useState<number | null>(null);
  const [totalRevenue, setTotalRevenue] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [pickerVisible, setPickerVisible] = useState(false);

  const loadSales = useCallback(async () => {
    setLoading(true);
    const yearStr = String(year);
    const monthStr = padMonth(month);
    const countRow = await db.getFirstAsync<{ count: number }>(
      `SELECT COUNT(*) AS count FROM orders
       WHERE strftime('%Y', order_date) = ? AND strftime('%m', order_date) = ?`,
      yearStr,
      monthStr
    );
    const sumRow = await db.getFirstAsync<{ total: number }>(
      `SELECT COALESCE(SUM(price), 0) AS total FROM orders
       WHERE strftime('%Y', order_date) = ? AND strftime('%m', order_date) = ?`,
      yearStr,
      monthStr
    );
    setTotalOrders(countRow?.count ?? 0);
    setTotalRevenue(sumRow?.total ?? 0);
    setLoading(false);
  }, [db, month, year]);

  useEffect(() => {
    loadSales();
  }, [loadSales]);

  const yearMin = now.getFullYear() - 2;
  const yearMax = now.getFullYear() + 1;
  const years = Array.from({ length: yearMax - yearMin + 1 }, (_, i) => yearMin + i);

  return (
    <ThemedView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <ThemedText style={styles.label}>Period</ThemedText>
        <Pressable
          style={styles.periodButton}
          onPress={() => setPickerVisible(true)}
        >
          <ThemedText style={styles.periodText}>
            {MONTHS[month - 1]} {year}
          </ThemedText>
          <ThemedText style={styles.periodArrow}>▼</ThemedText>
        </Pressable>

        {loading ? (
          <ActivityIndicator size="large" style={styles.loader} />
        ) : (
          <ThemedView style={styles.stats}>
            <ThemedView style={styles.statCard}>
              <ThemedText style={styles.statLabel}>Total orders</ThemedText>
              <ThemedText style={styles.statValue}>{totalOrders ?? 0}</ThemedText>
            </ThemedView>
            <ThemedView style={styles.statCard}>
              <ThemedText style={styles.statLabel}>Total revenue</ThemedText>
              <ThemedText style={styles.statValue}>₹{(totalRevenue ?? 0).toFixed(2)}</ThemedText>
            </ThemedView>
          </ThemedView>
        )}
      </ScrollView>

      <Modal visible={pickerVisible} transparent animationType="fade">
        <Pressable style={styles.modalBackdrop} onPress={() => setPickerVisible(false)}>
          <ThemedView style={styles.modalBox}>
            <ThemedText style={styles.modalTitle}>Select month & year</ThemedText>
            <ScrollView style={styles.pickerScroll} keyboardShouldPersistTaps="handled">
              <ThemedText style={styles.pickerSectionLabel}>Month</ThemedText>
              {MONTHS.map((m, i) => (
                <Pressable
                  key={m}
                  style={[styles.pickerRow, month === i + 1 && styles.pickerRowSelected]}
                  onPress={() => setMonth(i + 1)}
                >
                  <ThemedText style={styles.pickerItemText}>{m}</ThemedText>
                  {month === i + 1 && <ThemedText style={styles.pickerCheck}>✓</ThemedText>}
                </Pressable>
              ))}
              <ThemedText style={[styles.pickerSectionLabel, styles.pickerSectionLabelTop]}>Year</ThemedText>
              {years.map((y) => (
                <Pressable
                  key={y}
                  style={[styles.pickerRow, year === y && styles.pickerRowSelected]}
                  onPress={() => setYear(y)}
                >
                  <ThemedText style={styles.pickerItemText}>{y}</ThemedText>
                  {year === y && <ThemedText style={styles.pickerCheck}>✓</ThemedText>}
                </Pressable>
              ))}
            </ScrollView>
            <Pressable style={styles.modalDone} onPress={() => setPickerVisible(false)}>
              <ThemedText style={styles.doneText}>Done</ThemedText>
            </Pressable>
          </ThemedView>
        </Pressable>
      </Modal>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f7f2ea',
    paddingHorizontal: 20,
    paddingTop: 18,
  },
  content: { paddingBottom: 32 },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    color: Colors.light.text,
  },
  periodButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.light.border,
    backgroundColor: '#fdf8f1',
    marginBottom: 24,
  },
  periodText: {
    fontSize: 17,
    color: Colors.light.text,
  },
  periodArrow: {
    fontSize: 12,
    opacity: 0.6,
    color: Colors.light.muted,
  },
  loader: { marginTop: 24 },
  stats: { gap: 16, backgroundColor: '#f7f2ea' },
  statCard: {
    padding: 20,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Colors.light.border,
    backgroundColor: '#fdf8f1',
  },
  statLabel: {
    fontSize: 14,
    color: Colors.light.muted,
    opacity: 1,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.light.text,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 24,
  },
  modalBox: {
    borderRadius: 16,
    padding: 16,
    maxHeight: '70%',
    backgroundColor: '#fdf8f1',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
    textAlign: 'center',
  },
  pickerScroll: { maxHeight: 320 },
  pickerSectionLabel: {
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    opacity: 0.7,
    color: Colors.light.muted,
    marginTop: 8,
    marginBottom: 4,
  },
  pickerSectionLabelTop: { marginTop: 16 },
  pickerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  pickerRowSelected: {
    backgroundColor: 'rgba(92, 54, 33, 0.08)',
  },
  pickerItemText: {
    fontSize: 16,
    color: Colors.light.text,
  },
  pickerCheck: {
    fontWeight: '700',
    color: Colors.light.tint,
  },
  modalDone: {
    marginTop: 16,
    paddingVertical: 12,
    alignItems: 'center',
  },
  doneText: {
    fontSize: 16,
    color: Colors.light.tint,
    fontWeight: '600',
  },
});
