import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  Alert,
  Modal,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NeobrutalismButton } from '../components/NeobrutalismButton';
import { NeobrutalismCard } from '../components/NeobrutalismCard';
import { BarcodeScanner } from '../components/BarcodeScanner';
import { Toast } from '../components/Toast';
import { saveProduct } from '../utils/storage';
import { Unit } from '../types';
import { Theme } from '../constants/theme';

const UNITS: Unit[] = ['g', 'kg', 'oz', 'lb', 'ml', 'l', 'fl oz', 'unit'];

const BARCODE_DB: Record<string, { name: string; unit: Unit; qty: number }> = {
  '123456789012': { name: 'Coca Cola', unit: 'ml', qty: 330 },
  '123456789013': { name: 'Diet Coke', unit: 'ml', qty: 500 },
  '123456789014': { name: 'Rice', unit: 'kg', qty: 1 },
};

export const AddProductScreen: React.FC = () => {
  const navigation = useNavigation();
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [quantity, setQuantity] = useState('');
  const [unit, setUnit] = useState<Unit>('g');
  const [store, setStore] = useState('');
  const [showScanner, setShowScanner] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, boolean>>({});
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' as const });

  const validate = () => {
    const newErrors: Record<string, boolean> = {};
    if (!name.trim()) newErrors.name = true;
    if (!price || isNaN(parseFloat(price))) newErrors.price = true;
    if (!quantity || isNaN(parseFloat(quantity))) newErrors.quantity = true;
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleBarcodeScan = (data: string) => {
    setShowScanner(false);
    const product = BARCODE_DB[data];
    if (product) {
      setName(product.name);
      setQuantity(product.qty.toString());
      setUnit(product.unit);
      setToast({ visible: true, message: `Auto-filled ${product.name}`, type: 'success' });
    } else {
      setToast({ visible: true, message: 'Unknown barcode, enter manually', type: 'error' });
    }
  };

  const handleSubmit = async () => {
    if (!validate()) {
      setToast({ visible: true, message: 'Please fill all required fields', type: 'error' });
      return;
    }

    setLoading(true);
    try {
      await saveProduct({
        name: name.trim(),
        price: parseFloat(price),
        quantity: parseFloat(quantity),
        unit,
        store: store.trim() || undefined,
      });
      setToast({ visible: true, message: 'Product saved successfully!', type: 'success' });
      setTimeout(() => navigation.goBack(), 500);
    } catch (error) {
      setToast({ visible: true, message: 'Failed to save product', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>ADD PRODUCT</Text>
      
      <NeobrutalismCard>
        <NeobrutalismButton
          title="SCAN BARCODE"
          onPress={() => setShowScanner(true)}
          style={styles.scanButton}
        />
        <Text style={styles.hint}>Or enter manually below</Text>
      </NeobrutalismCard>

      <NeobrutalismCard>
        <Text style={styles.label}>Product Name *</Text>
        <TextInput
          style={[styles.input, errors.name && styles.inputError]}
          value={name}
          onChangeText={setName}
          placeholder="e.g. Organic Milk"
          placeholderTextColor="#999"
        />

        <Text style={styles.label}>Store (Optional)</Text>
        <TextInput
          style={styles.input}
          value={store}
          onChangeText={setStore}
          placeholder="e.g. Whole Foods"
          placeholderTextColor="#999"
        />

        <View style={styles.row}>
          <View style={styles.flex1}>
            <Text style={styles.label}>Price ($) *</Text>
            <TextInput
              style={[styles.input, errors.price && styles.inputError]}
              value={price}
              onChangeText={setPrice}
              keyboardType="decimal-pad"
              placeholder="4.99"
              placeholderTextColor="#999"
            />
          </View>
          <View style={styles.flex1}>
            <Text style={styles.label}>Quantity *</Text>
            <TextInput
              style={[styles.input, errors.quantity && styles.inputError]}
              value={quantity}
              onChangeText={setQuantity}
              keyboardType="decimal-pad"
              placeholder="500"
              placeholderTextColor="#999"
            />
          </View>
        </View>

        <Text style={styles.label}>Unit *</Text>
        <View style={styles.unitGrid}>
          {UNITS.map((u) => (
            <TouchableOpacity
              key={u}
              style={[
                styles.unitButton,
                unit === u && styles.unitButtonActive,
              ]}
              onPress={() => setUnit(u)}
            >
              <Text style={[
                styles.unitText,
                unit === u && styles.unitTextActive,
              ]}>
                {u}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </NeobrutalismCard>

      {loading ? (
        <ActivityIndicator size="large" color={Theme.colors.accent} style={styles.loader} />
      ) : (
        <NeobrutalismButton
          title="SAVE PRODUCT"
          onPress={handleSubmit}
          style={styles.submitButton}
        />
      )}

      <Modal visible={showScanner} animationType="slide">
        <BarcodeScanner
          onScan={handleBarcodeScan}
          onClose={() => setShowScanner(false)}
        />
      </Modal>
      
      <Toast 
        message={toast.message} 
        visible={toast.visible} 
        onHide={() => setToast({ ...toast, visible: false })}
        type={toast.type}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  content: {
    padding: Theme.spacing.lg,
    paddingTop: 60,
    paddingBottom: 40,
  },
  title: {
    fontFamily: Theme.fonts.bold,
    fontSize: 28,
    marginBottom: Theme.spacing.lg,
    color: Theme.colors.black,
  },
  scanButton: {
    marginBottom: Theme.spacing.md,
  },
  hint: {
    textAlign: 'center',
    fontFamily: Theme.fonts.regular,
    opacity: 0.6,
    fontSize: 14,
  },
  label: {
    fontFamily: Theme.fonts.bold,
    fontSize: 14,
    marginBottom: Theme.spacing.sm,
    marginTop: Theme.spacing.md,
    textTransform: 'uppercase',
  },
  input: {
    borderWidth: 3,
    borderColor: Theme.colors.black,
    backgroundColor: Theme.colors.white,
    padding: Theme.spacing.md,
    fontSize: 16,
    fontFamily: Theme.fonts.regular,
    borderRadius: 8,
  },
  inputError: {
    borderColor: Theme.colors.error,
    backgroundColor: '#FFEBEE',
  },
  row: {
    flexDirection: 'row',
    gap: Theme.spacing.md,
  },
  flex1: {
    flex: 1,
  },
  unitGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Theme.spacing.sm,
    marginTop: Theme.spacing.sm,
  },
  unitButton: {
    borderWidth: 3,
    borderColor: Theme.colors.black,
    paddingVertical: Theme.spacing.sm,
    paddingHorizontal: Theme.spacing.md,
    borderRadius: 8,
    backgroundColor: Theme.colors.white,
    minWidth: 60,
    alignItems: 'center',
  },
  unitButtonActive: {
    backgroundColor: Theme.colors.accent,
  },
  unitText: {
    fontFamily: Theme.fonts.semiBold,
    fontSize: 14,
  },
  unitTextActive: {
    color: Theme.colors.black,
  },
  submitButton: {
    marginTop: Theme.spacing.lg,
  },
  loader: {
    marginTop: Theme.spacing.lg,
  },
});