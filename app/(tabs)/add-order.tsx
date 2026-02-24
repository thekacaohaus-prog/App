import DateTimePicker from '@react-native-community/datetimepicker';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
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

function formatDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function formatDateDisplay(date: Date): string {
  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export default function AddOrderScreen() {
  const db = useSQLiteContext();
  const [orderTypes, setOrderTypes] = useState<OrderType[]>([]);
  const [orderTypeModalVisible, setOrderTypeModalVisible] = useState(false);
  const [showDeliveryDatePicker, setShowDeliveryDatePicker] = useState(false);

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [selectedOrderType, setSelectedOrderType] = useState<OrderType | null>(null);
  const [description, setDescription] = useState('');
  const [deliveryDate, setDeliveryDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 3);
    return d;
  });
  const [price, setPrice] = useState('');

  const orderDate = new Date();

  const loadOrderTypes = useCallback(async () => {
    const rows = await db.getAllAsync<OrderType>(
      'SELECT id, name, sort_order FROM order_types ORDER BY sort_order, name'
    );
    setOrderTypes(rows);
    setSelectedOrderType((prev) => (prev ?? rows[0] ?? null));
  }, [db]);

  useEffect(() => {
    loadOrderTypes();
  }, [loadOrderTypes]);

  const onDeliveryDateChange = (_: unknown, date?: Date) => {
    if (Platform.OS === 'android') setShowDeliveryDatePicker(false);
    if (date) setDeliveryDate(date);
  };

  const handleSubmit = async () => {
    const name = customerName.trim();
    if (!name) {
      Alert.alert('Required', 'Please enter customer name.');
      return;
    }
    if (!selectedOrderType) {
      Alert.alert('Required', 'Please select an order type.');
      return;
    }
    const priceNum = parseFloat(price.replace(/,/g, '.'));
    if (Number.isNaN(priceNum) || priceNum < 0) {
      Alert.alert('Invalid price', 'Please enter a valid price.');
      return;
    }

    try {
      await db.runAsync(
        `INSERT INTO orders (
          customer_name, phone, email, order_type_id, description,
          order_date, delivery_date, price, status, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)`,
        name,
        phone.trim() || null,
        email.trim() || null,
        selectedOrderType.id,
        description.trim() || null,
        formatDate(orderDate),
        formatDate(deliveryDate),
        priceNum,
        new Date().toISOString()
      );
      Alert.alert('Saved', 'Order added successfully.', [
        {
          text: 'OK',
          onPress: () => {
            setCustomerName('');
            setPhone('');
            setEmail('');
            setSelectedOrderType(orderTypes[0] ?? null);
            setDescription('');
            setDeliveryDate(() => {
              const d = new Date();
              d.setDate(d.getDate() + 3);
              return d;
            });
            setPrice('');
          },
        },
      ]);
    } catch (e) {
      Alert.alert('Error', e instanceof Error ? e.message : 'Could not save order.');
    }
  };

  return (
    <ThemedView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'android' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <ThemedText style={styles.label}>Customer Name *</ThemedText>
          <TextInput
            style={styles.input}
            value={customerName}
            onChangeText={setCustomerName}
            placeholder="Name"
            placeholderTextColor="#888"
            autoCapitalize="words"
          />

          <ThemedText style={styles.label}>Phone Number</ThemedText>
          <TextInput
            style={styles.input}
            value={phone}
            onChangeText={setPhone}
            placeholder="Phone"
            placeholderTextColor="#888"
            keyboardType="phone-pad"
          />

          <ThemedText style={styles.label}>Email</ThemedText>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="Email"
            placeholderTextColor="#888"
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <ThemedText style={styles.label}>Order Type *</ThemedText>
          <Pressable
            style={styles.pickerTouchable}
            onPress={() => setOrderTypeModalVisible(true)}
          >
            <ThemedText style={styles.pickerText}>
              {selectedOrderType ? selectedOrderType.name : 'Select order type'}
            </ThemedText>
            <ThemedText style={styles.pickerArrow}>▼</ThemedText>
          </Pressable>

          <ThemedText style={styles.label}>Description / Notes</ThemedText>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={description}
            onChangeText={setDescription}
            placeholder="Notes about the order"
            placeholderTextColor="#888"
            multiline
            numberOfLines={3}
          />

          <ThemedText style={styles.label}>Order Date</ThemedText>
          <View style={styles.dateDisplay}>
            <ThemedText>{formatDateDisplay(orderDate)}</ThemedText>
          </View>

          <ThemedText style={styles.label}>Delivery Date *</ThemedText>
          <Pressable
            style={styles.pickerTouchable}
            onPress={() => setShowDeliveryDatePicker(true)}
          >
            <ThemedText style={styles.pickerText}>{formatDateDisplay(deliveryDate)}</ThemedText>
            <ThemedText style={styles.pickerArrow}>▼</ThemedText>
          </Pressable>
          {showDeliveryDatePicker && (
            <DateTimePicker
              value={deliveryDate}
              mode="date"
              display={Platform.OS === 'android' ? 'default' : 'spinner'}
              onChange={onDeliveryDateChange}
              minimumDate={new Date()}
            />
          )}

          <ThemedText style={styles.label}>Price *</ThemedText>
          <TextInput
            style={styles.input}
            value={price}
            onChangeText={setPrice}
            placeholder="0.00"
            placeholderTextColor="#888"
            keyboardType="decimal-pad"
          />

          <ThemedText style={styles.label}>Status</ThemedText>
          <View style={styles.dateDisplay}>
            <ThemedText>Pending</ThemedText>
          </View>

          <Pressable style={styles.submitButton} onPress={handleSubmit}>
            <Text style={styles.submitButtonText}>Save Order</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>

      <Modal
        visible={orderTypeModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setOrderTypeModalVisible(false)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setOrderTypeModalVisible(false)}
        >
          <ThemedView style={styles.modalContent}>
            <ThemedText style={styles.modalTitle}>Order Type</ThemedText>
            {orderTypes.map((ot) => (
              <Pressable
                key={ot.id}
                style={({ pressed }) => [
                  styles.modalOption,
                  pressed && styles.modalOptionPressed,
                  selectedOrderType?.id === ot.id && styles.modalOptionSelected,
                ]}
                onPress={() => {
                  setSelectedOrderType(ot);
                  setOrderTypeModalVisible(false);
                }}
              >
                <ThemedText style={styles.modalOptionLabel}>{ot.name}</ThemedText>
                {selectedOrderType?.id === ot.id && (
                  <ThemedText style={styles.modalCheck}>✓</ThemedText>
                )}
              </Pressable>
            ))}
            <Pressable
              style={styles.modalCancel}
              onPress={() => setOrderTypeModalVisible(false)}
            >
              <ThemedText style={styles.cancelText}>Cancel</ThemedText>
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
  },
  keyboardView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 6,
    marginTop: 12,
  },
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
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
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
  pickerText: {
    fontSize: 16,
    color: '#000',
  },
  pickerArrow: {
    fontSize: 12,
    opacity: 0.6,
  },
  dateDisplay: {
    borderWidth: 1,
    borderColor: Colors.light.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: '#fdf8f1',
  },
  submitButton: {
    backgroundColor: Colors.light.tint,
    marginTop: 24,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '600',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 24,
  },
  modalContent: {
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
  modalOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  modalOptionLabel: {
    color: '#000',
    fontSize: 16,
  },
  modalOptionPressed: {
    opacity: 0.7,
  },
  modalOptionSelected: {
    backgroundColor: 'rgba(92, 54, 33, 0.08)',
  },
  modalCheck: {
    fontWeight: '700',
    color: Colors.light.tint,
  },
  modalCancel: {
    marginTop: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  cancelText: {
    fontSize: 16,
    color: Colors.light.tint,
  },
});
