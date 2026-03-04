import FontAwesome from '@expo/vector-icons/FontAwesome';
import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Text as ThemedText, View as ThemedView } from '@/components/Themed';
import type { OrderType } from '@/lib/database';

export default function OrderTypesScreen() {
  const router = useRouter();
  const db = useSQLiteContext();
  const [orderTypes, setOrderTypes] = useState<OrderType[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingType, setEditingType] = useState<OrderType | null>(null);
  const [name, setName] = useState('');

  const loadOrderTypes = useCallback(async () => {
    const rows = await db.getAllAsync<OrderType>(
      'SELECT id, name, sort_order FROM order_types ORDER BY sort_order, name'
    );
    setOrderTypes(rows);
    setLoading(false);
  }, [db]);

  useEffect(() => {
    loadOrderTypes();
  }, [loadOrderTypes]);

  const openAdd = () => {
    setEditingType(null);
    setName('');
    setModalVisible(true);
  };

  const openEdit = (ot: OrderType) => {
    setEditingType(ot);
    setName(ot.name);
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
    setEditingType(null);
    setName('');
  };

  const handleSave = async () => {
    const trimmed = name.trim();
    if (!trimmed) {
      Alert.alert('Required', 'Please enter a name for the order type.');
      return;
    }

    try {
      if (editingType) {
        await db.runAsync('UPDATE order_types SET name = ? WHERE id = ?', trimmed, editingType.id);
        Alert.alert('Updated', 'Order type updated.');
      } else {
        const maxSort = await db.getFirstAsync<{ max: number | null }>(
          'SELECT MAX(sort_order) AS max FROM order_types'
        );
        const nextSort = (maxSort?.max ?? -1) + 1;
        await db.runAsync('INSERT INTO order_types (name, sort_order) VALUES (?, ?)', trimmed, nextSort);
        Alert.alert('Added', 'Order type added.');
      }
      loadOrderTypes();
      closeModal();
    } catch (e) {
      Alert.alert('Error', e instanceof Error ? e.message : 'Could not save.');
    }
  };

  const handleDelete = (ot: OrderType) => {
    Alert.alert(
      'Delete order type',
      `Delete "${ot.name}"? This is only allowed if no orders use this type.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const used = await db.getFirstAsync<{ count: number }>(
              'SELECT COUNT(*) AS count FROM orders WHERE order_type_id = ?',
              ot.id
            );
            if (used && used.count > 0) {
              Alert.alert(
                'Cannot delete',
                `${used.count} order(s) use this type. Change those orders to another type first, or delete the orders.`
              );
              return;
            }
            await db.runAsync('DELETE FROM order_types WHERE id = ?', ot.id);
            loadOrderTypes();
          },
        },
      ]
    );
  };

  return (
    <ThemedView style={styles.container}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {loading ? (
          <ActivityIndicator size="large" style={styles.loader} />
        ) : (
          <>
            <ThemedText style={styles.hint}>
              These options appear in the Order Type dropdown when adding or editing orders.
            </ThemedText>
            {orderTypes.map((ot) => (
              <ThemedView key={ot.id} style={styles.row}>
                <ThemedText style={styles.rowName}>{ot.name}</ThemedText>
                <View style={styles.rowActions}>
                  <Pressable style={styles.btnEdit} onPress={() => openEdit(ot)}>
                    <FontAwesome name="pencil" size={18} color="#2f95dc" />
                  </Pressable>
                  <Pressable style={styles.btnDelete} onPress={() => handleDelete(ot)}>
                    <FontAwesome name="trash-o" size={18} color="#c0392b" />
                  </Pressable>
                </View>
              </ThemedView>
            ))}
            <Pressable style={styles.addButton} onPress={openAdd}>
              <FontAwesome name="plus" size={20} color="#fff" />
              <Text style={styles.addButtonText}>Add order type</Text>
            </Pressable>
          </>
        )}
      </ScrollView>

      <Modal visible={modalVisible} transparent animationType="fade">
        <Pressable style={styles.modalBackdrop} onPress={closeModal}>
          <Pressable style={styles.modalBox} onPress={(e) => e.stopPropagation()}>
            <ThemedText style={styles.modalTitle}>
              {editingType ? 'Edit order type' : 'Add order type'}
            </ThemedText>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="e.g. Birthday Cake"
              placeholderTextColor="#888"
              autoFocus
            />
            <View style={styles.modalFooter}>
              <Pressable style={styles.modalCancel} onPress={closeModal}>
                <ThemedText style={styles.cancelText}>Cancel</ThemedText>
              </Pressable>
              <Pressable style={styles.modalSave} onPress={handleSave}>
                <Text style={styles.saveText}>{editingType ? 'Update' : 'Add'}</Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: 32 },
  loader: { marginTop: 24 },
  hint: {
    fontSize: 14,
    opacity: 0.8,
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.08)',
  },
  rowName: { fontSize: 17 },
  rowActions: { flexDirection: 'row', gap: 12 },
  btnEdit: { padding: 8 },
  btnDelete: { padding: 8 },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#2f95dc',
    paddingVertical: 14,
    borderRadius: 10,
    marginTop: 24,
  },
  addButtonText: { color: '#fff', fontSize: 17, fontWeight: '600' },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 24,
  },
  modalBox: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
  },
  modalTitle: { fontSize: 18, fontWeight: '700', marginBottom: 16, color: '#000' },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    color: '#000',
    marginBottom: 20,
  },
  modalFooter: { flexDirection: 'row', gap: 12 },
  modalCancel: { flex: 1, paddingVertical: 12, alignItems: 'center' },
  cancelText: { color: '#666', fontSize: 16 },
  modalSave: {
    flex: 1,
    backgroundColor: '#2f95dc',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  saveText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
