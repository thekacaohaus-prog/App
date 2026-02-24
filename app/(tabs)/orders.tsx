import DateTimePicker from '@react-native-community/datetimepicker';
import { useFocusEffect } from '@react-navigation/native';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Text as ThemedText, View as ThemedView } from '@/components/Themed';
import Colors from '@/constants/Colors';
import type { OrderType } from '@/lib/database';

interface OrderRow {
  id: number;
  customer_name: string;
  phone: string | null;
  email: string | null;
  order_type_id: number;
  order_type_name: string;
  description: string | null;
  order_date: string;
  delivery_date: string;
  price: number;
  status: 'pending' | 'completed';
  created_at: string;
}

function formatDateDisplay(dateStr: string): string {
  return new Date(dateStr + 'Z').toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function formatDateForDb(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export default function OrdersScreen() {
  const db = useSQLiteContext();
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editingOrder, setEditingOrder] = useState<OrderRow | null>(null);
  const [orderTypes, setOrderTypes] = useState<OrderType[]>([]);
  const [showDeliveryDatePicker, setShowDeliveryDatePicker] = useState(false);

  const [editCustomerName, setEditCustomerName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editOrderTypeId, setEditOrderTypeId] = useState<number | null>(null);
  const [editDescription, setEditDescription] = useState('');
  const [editDeliveryDate, setEditDeliveryDate] = useState(new Date());
  const [editPrice, setEditPrice] = useState('');
  const [orderTypeModalOpen, setOrderTypeModalOpen] = useState(false);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    const rows = await db.getAllAsync<OrderRow>(
      `SELECT o.id, o.customer_name, o.phone, o.email, o.order_type_id,
              o.description, o.order_date, o.delivery_date, o.price, o.status, o.created_at,
              t.name AS order_type_name
       FROM orders o
       LEFT JOIN order_types t ON o.order_type_id = t.id
       ORDER BY o.delivery_date ASC, o.created_at ASC`
    );
    setOrders(rows);
    setLoading(false);
  }, [db]);

  const loadOrderTypes = useCallback(async () => {
    const rows = await db.getAllAsync<OrderType>(
      'SELECT id, name, sort_order FROM order_types ORDER BY sort_order, name'
    );
    setOrderTypes(rows);
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      loadOrders();
      loadOrderTypes();
    }, [loadOrders, loadOrderTypes])
  );

  const pending = orders.filter((o) => o.status === 'pending');
  const completed = orders.filter((o) => o.status === 'completed');

  const openEditModal = (order: OrderRow) => {
    setEditingOrder(order);
    setEditCustomerName(order.customer_name);
    setEditPhone(order.phone ?? '');
    setEditEmail(order.email ?? '');
    setEditOrderTypeId(order.order_type_id);
    setEditDescription(order.description ?? '');
    setEditDeliveryDate(new Date(order.delivery_date + 'Z'));
    setEditPrice(String(order.price));
    setEditModalVisible(true);
  };

  const closeEditModal = () => {
    setEditModalVisible(false);
    setEditingOrder(null);
    setOrderTypeModalOpen(false);
    setShowDeliveryDatePicker(false);
  };

  const handleMarkComplete = (order: OrderRow) => {
    Alert.alert('Mark as completed', `Mark "${order.customer_name}" as completed?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Complete',
        onPress: async () => {
          await db.runAsync('UPDATE orders SET status = ? WHERE id = ?', 'completed', order.id);
          loadOrders();
        },
      },
    ]);
  };

  const handleDelete = (order: OrderRow) => {
    Alert.alert('Delete order', `Delete order for "${order.customer_name}"? This cannot be undone.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await db.runAsync('DELETE FROM orders WHERE id = ?', order.id);
          loadOrders();
          if (editingOrder?.id === order.id) closeEditModal();
        },
      },
    ]);
  };

  const handleSaveEdit = async () => {
    if (!editingOrder) return;
    const name = editCustomerName.trim();
    if (!name) {
      Alert.alert('Required', 'Please enter customer name.');
      return;
    }
    if (editOrderTypeId == null) {
      Alert.alert('Required', 'Please select an order type.');
      return;
    }
    const priceNum = parseFloat(editPrice.replace(/,/g, '.'));
    if (Number.isNaN(priceNum) || priceNum < 0) {
      Alert.alert('Invalid price', 'Please enter a valid price.');
      return;
    }

    try {
      await db.runAsync(
        `UPDATE orders SET
          customer_name = ?, phone = ?, email = ?, order_type_id = ?,
          description = ?, delivery_date = ?, price = ?
        WHERE id = ?`,
        name,
        editPhone.trim() || null,
        editEmail.trim() || null,
        editOrderTypeId,
        editDescription.trim() || null,
        formatDateForDb(editDeliveryDate),
        priceNum,
        editingOrder.id
      );
      loadOrders();
      closeEditModal();
    } catch (e) {
      Alert.alert('Error', e instanceof Error ? e.message : 'Could not update order.');
    }
  };

  const onDeliveryDateChange = (_: unknown, date?: Date) => {
    if (Platform.OS === 'android') setShowDeliveryDatePicker(false);
    if (date) setEditDeliveryDate(date);
  };

  const selectedOrderType = orderTypes.find((t) => t.id === editOrderTypeId);

  const renderOrderCard = (order: OrderRow) => (
    <ThemedView
      key={order.id}
      style={[
        styles.card,
        order.status === 'pending' ? styles.cardPending : styles.cardCompleted,
      ]}
    >
      <View style={styles.cardMain}>
        <ThemedText style={styles.cardName}>{order.customer_name}</ThemedText>
        <ThemedText style={styles.cardMeta}>
          {order.order_type_name} · {formatDateDisplay(order.delivery_date)}
        </ThemedText>
        <ThemedText style={styles.cardPrice}>₹{order.price.toFixed(2)}</ThemedText>
      </View>
      <View style={styles.cardActions}>
        {order.status === 'pending' && (
          <Pressable style={styles.btnComplete} onPress={() => handleMarkComplete(order)}>
            <Text style={styles.btnCompleteText}>Mark done</Text>
          </Pressable>
        )}
        <Pressable style={styles.btnEdit} onPress={() => openEditModal(order)}>
          <Text style={styles.btnEditText}>Edit</Text>
        </Pressable>
        <Pressable style={styles.btnDelete} onPress={() => handleDelete(order)}>
          <Text style={styles.btnDeleteText}>Delete</Text>
        </Pressable>
      </View>
    </ThemedView>
  );

  if (loading) {
    return (
      <ThemedView style={styles.centered}>
        <ActivityIndicator size="large" />
        <ThemedText style={styles.loadingText}>Loading orders…</ThemedText>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <ThemedText style={styles.sectionTitle}>Pending</ThemedText>
        {pending.length === 0 ? (
          <ThemedText style={styles.emptyText}>No pending orders</ThemedText>
        ) : (
          pending.map(renderOrderCard)
        )}

        <ThemedText style={[styles.sectionTitle, styles.sectionTitleTop]}>Completed</ThemedText>
        {completed.length === 0 ? (
          <ThemedText style={styles.emptyText}>No completed orders</ThemedText>
        ) : (
          completed.map(renderOrderCard)
        )}
      </ScrollView>

      {/* Edit order modal */}
      <Modal visible={editModalVisible} transparent animationType="slide">
        <Pressable style={styles.modalBackdrop} onPress={closeEditModal}>
          <Pressable style={styles.modalBox} onPress={(e) => e.stopPropagation()}>
            <ThemedText style={styles.modalTitle}>Edit Order</ThemedText>
            <ScrollView keyboardShouldPersistTaps="handled" style={styles.modalScroll}>
              <ThemedText style={styles.label}>Customer Name *</ThemedText>
              <TextInput
                style={styles.input}
                value={editCustomerName}
                onChangeText={setEditCustomerName}
                placeholder="Name"
                placeholderTextColor="#888"
              />
              <ThemedText style={styles.label}>Phone</ThemedText>
              <TextInput
                style={styles.input}
                value={editPhone}
                onChangeText={setEditPhone}
                placeholder="Phone"
                placeholderTextColor="#888"
                keyboardType="phone-pad"
              />
              <ThemedText style={styles.label}>Email</ThemedText>
              <TextInput
                style={styles.input}
                value={editEmail}
                onChangeText={setEditEmail}
                placeholder="Email"
                placeholderTextColor="#888"
                keyboardType="email-address"
              />
              <ThemedText style={styles.label}>Order Type *</ThemedText>
              <Pressable style={styles.pickerTouchable} onPress={() => setOrderTypeModalOpen(true)}>
                <ThemedText style={styles.pickerText}>
                  {selectedOrderType?.name ?? 'Select type'}
                </ThemedText>
                <ThemedText style={styles.pickerArrow}>▼</ThemedText>
              </Pressable>
              <ThemedText style={styles.label}>Description / Notes</ThemedText>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={editDescription}
                onChangeText={setEditDescription}
                placeholder="Notes"
                placeholderTextColor="#888"
                multiline
                numberOfLines={2}
              />
              <ThemedText style={styles.label}>Delivery Date *</ThemedText>
              <Pressable style={styles.pickerTouchable} onPress={() => setShowDeliveryDatePicker(true)}>
                <ThemedText style={styles.pickerText}>
                  {editDeliveryDate.toLocaleDateString(undefined, {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                  })}
                </ThemedText>
                <ThemedText style={styles.pickerArrow}>▼</ThemedText>
              </Pressable>
              {showDeliveryDatePicker && (
                <DateTimePicker
                  value={editDeliveryDate}
                  mode="date"
                  display={Platform.OS === 'android' ? 'default' : 'spinner'}
                  onChange={onDeliveryDateChange}
                  minimumDate={new Date()}
                />
              )}
              <ThemedText style={styles.label}>Price *</ThemedText>
              <TextInput
                style={styles.input}
                value={editPrice}
                onChangeText={setEditPrice}
                placeholder="0.00"
                placeholderTextColor="#888"
                keyboardType="decimal-pad"
              />
            </ScrollView>
            <View style={styles.modalFooter}>
              <Pressable style={styles.modalCancelBtn} onPress={closeEditModal}>
                <ThemedText style={styles.cancelBtnText}>Cancel</ThemedText>
              </Pressable>
              <Pressable style={styles.modalSaveBtn} onPress={handleSaveEdit}>
                <Text style={styles.saveBtnText}>Save</Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Order type picker modal */}
      <Modal visible={orderTypeModalOpen} transparent animationType="fade">
        <Pressable style={styles.modalBackdrop} onPress={() => setOrderTypeModalOpen(false)}>
          <ThemedView style={styles.pickerModalContent}>
            <ThemedText style={styles.pickerModalTitle}>Order Type</ThemedText>
            {orderTypes.map((ot) => (
              <Pressable
                key={ot.id}
                style={[
                  styles.pickerOption,
                  editOrderTypeId === ot.id && styles.pickerOptionSelected,
                ]}
                onPress={() => {
                  setEditOrderTypeId(ot.id);
                  setOrderTypeModalOpen(false);
                }}
              >
                <ThemedText>{ot.name}</ThemedText>
                {editOrderTypeId === ot.id && <ThemedText style={styles.modalCheck}>✓</ThemedText>}
              </Pressable>
            ))}
            <Pressable style={styles.pickerCancel} onPress={() => setOrderTypeModalOpen(false)}>
              <ThemedText style={styles.cancelText}>Cancel</ThemedText>
            </Pressable>
          </ThemedView>
        </Pressable>
      </Modal>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  loadingText: { fontSize: 16 },
  scroll: { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: 32 },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 10,
  },
  sectionTitleTop: { marginTop: 24 },
  emptyText: {
    fontSize: 15,
    opacity: 0.7,
    marginBottom: 8,
  },
  card: {
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: Colors.light.border,
    backgroundColor: '#fdf8f1',
  },
  cardPending: {
    borderLeftWidth: 4,
    borderLeftColor: Colors.light.warning,
  },
  cardCompleted: {
    borderLeftWidth: 4,
    borderLeftColor: Colors.light.success,
  },
  cardMain: { marginBottom: 10 },
  cardName: { fontSize: 17, fontWeight: '700', color: Colors.light.text },
  cardMeta: { fontSize: 14, color: Colors.light.muted, marginTop: 2 },
  cardPrice: { fontSize: 16, fontWeight: '700', marginTop: 6, color: Colors.light.text },
  cardActions: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  btnComplete: {
    backgroundColor: Colors.light.success,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
  },
  btnCompleteText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  btnEdit: {
    backgroundColor: 'rgba(92, 54, 33, 0.08)',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
  },
  btnEditText: { color: Colors.light.tint, fontSize: 14, fontWeight: '600' },
  btnDelete: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
    backgroundColor: 'rgba(192,57,43,0.08)',
  },
  btnDeleteText: { color: Colors.light.danger, fontSize: 14, fontWeight: '600' },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalBox: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    maxHeight: '85%',
    padding: 16,
  },
  modalTitle: { fontSize: 20, fontWeight: '700', marginBottom: 16 },
  modalScroll: { maxHeight: 400 },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 6, marginTop: 10 },
  input: {
    borderWidth: 1,
    borderColor: Colors.light.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: '#000',
    backgroundColor: '#fff',
  },
  textArea: { minHeight: 60, textAlignVertical: 'top' },
  pickerTouchable: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: Colors.light.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: '#fff',
  },
  pickerText: { fontSize: 16, color: '#000' },
  pickerArrow: { fontSize: 12, opacity: 0.6 },
  modalFooter: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
    paddingTop: 12,
  },
  modalCancelBtn: { flex: 1, paddingVertical: 12, alignItems: 'center' },
  cancelBtnText: { color: '#666', fontSize: 16 },
  modalSaveBtn: {
    flex: 1,
    backgroundColor: Colors.light.tint,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  saveBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  pickerModalContent: {
    marginHorizontal: 24,
    borderRadius: 16,
    padding: 16,
    backgroundColor: '#fdf8f1',
  },
  pickerModalTitle: { fontSize: 18, fontWeight: '700', marginBottom: 12, textAlign: 'center', color: '#000' },
  pickerOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  pickerOptionSelected: { backgroundColor: 'rgba(92, 54, 33, 0.08)' },
  modalCheck: { fontWeight: '700', color: Colors.light.tint },
  pickerCancel: { marginTop: 12, paddingVertical: 12, alignItems: 'center' },
  cancelText: { fontSize: 16, color: Colors.light.tint },
});
