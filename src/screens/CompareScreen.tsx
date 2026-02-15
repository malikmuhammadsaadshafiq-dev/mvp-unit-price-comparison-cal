import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import Animated, { FadeIn } from 'react-native-reanimated';
import { NeobrutalismCard } from '../components/NeobrutalismCard';
import { NeobrutalismButton } from '../components/NeobrutalismButton';
import { getProducts } from '../utils/storage';
import { compareProducts, calculateUnitPrice, normalizeToBase, formatUnitPrice } from '../utils/calculations';
import { Product } from '../types';
import { Theme } from '../constants/theme';

export const CompareScreen: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [productA, setProductA] = useState<string>('');
  const [productB, setProductB] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState<{ winner: 'A' | 'B' | 'tie'; savings: number } | null>(null);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    const data = await getProducts();
    setProducts(data);
    if (data.length >= 2) {
      setProductA(data[0].id);
      setProductB(data[1].id);
    }
    setLoading(false);
  };

  const handleCompare = () => {
    if (!productA || !productB || productA === productB) {
      return;
    }
    const a = products.find(p => p.id === productA)!;
    const b = products.find(p => p.id === productB)!;
    setResult(compareProducts(a, b));
  };

  const getProductById = (id: string) => products.find(p => p.id === id);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={Theme.colors.accent} />
      </View>
    );
  }

  if (products.length < 2) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>COMPARE</Text>
        <NeobrutalismCard>
          <Text style={styles.emptyText}>
            Need at least 2 products to compare. Add more products first!
          </Text>
        </NeobrutalismCard>
      </View>
    );
  }

  const prodA = getProductById(productA);
  const prodB = getProductById(productB);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>COMPARE PRICES</Text>

      <NeobrutalismCard>
        <Text style={styles.label}>Product A</Text>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={productA}
            onValueChange={setProductA}
            style={styles.picker}
          >
            {products.map(p => (
              <Picker.Item key={p.id} label={`${p.name} (${p.quantity}${p.unit})`} value={p.id} />
            ))}
          </Picker>
        </View>

        {prodA && (
          <View style={styles.productInfo}>
            <Text style={styles.priceText}>${prodA.price.toFixed(2)}</Text>
            <Text style={styles.unitText}>
              {formatUnitPrice(
                calculateUnitPrice(prodA.price, prodA.quantity, prodA.unit),
                normalizeToBase(prodA.quantity, prodA.unit).baseUnit
              )}
            </Text>
          </View>
        )}
      </NeobrutalismCard>

      <View style={styles.vsContainer}>
        <Text style={styles.vsText}>VS</Text>
      </View>

      <NeobrutalismCard>
        <Text style={styles.label}>Product B</Text>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={productB}
            onValueChange={setProductB}
            style={styles.picker}
          >
            {products.map(p => (
              <Picker.Item key={p.id} label={`${p.name} (${p.quantity}${p.unit})`} value={p.id} />
            ))}
          </Picker>
        </View>

        {prodB && (
          <View style={styles.productInfo}>
            <Text style={styles.priceText}>${prodB.price.toFixed(2)}</Text>
            <Text style={styles.unitText}>
              {formatUnitPrice(
                calculateUnitPrice(prodB.price, prodB.quantity, prodB.unit),
                normalizeToBase(prodB.quantity, prodB.unit).baseUnit
              )}
            </Text>
          </View>
        )}
      </NeobrutalismCard>

      <NeobrutalismButton
        title="COMPARE NOW"
        onPress={handleCompare}
        style={styles.compareButton}
      />

      {result && (
        <Animated.View entering={FadeIn} style={styles.resultCard}>
          <NeobrutalismCard style={[
            styles.resultInner,
            result.winner === 'A' && styles.winnerA,
            result.winner === 'B' && styles.winnerB,
            result.winner === 'tie' && styles.tie,
          ]}>
            {result.winner === 'tie' ? (
              <Text style={styles.resultTitle}>SAME VALUE</Text>
            ) : (
              <>
                <Text style={styles.resultTitle}>
                  {result.winner === 'A' ? 'PRODUCT A' : 'PRODUCT B'} WINS!
                </Text>
                <Text style={styles.savingsText}>
                  Save ${result.savings.toFixed(2)} per unit
                </Text>
              </>
            )}
          </NeobrutalismCard>
        </Animated.View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
    padding: Theme.spacing.lg,
    paddingTop: 60,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Theme.colors.background,
  },
  title: {
    fontFamily: Theme.fonts.bold,
    fontSize: 28,
    marginBottom: Theme.spacing.lg,
    color: Theme.colors.black,
  },
  label: {
    fontFamily: Theme.fonts.bold,
    fontSize: 14,
    marginBottom: Theme.spacing.sm,
    textTransform: 'uppercase',
  },
  pickerContainer: {
    borderWidth: 3,
    borderColor: Theme.colors.black,
    borderRadius: 8,
    backgroundColor: Theme.colors.white,
    marginBottom: Theme.spacing.md,
  },
  picker: {
    height: 50,
  },
  productInfo: {
    backgroundColor: Theme.colors.background,
    padding: Theme.spacing.md,
    borderWidth: 2,
    borderColor: Theme.colors.black,
    borderRadius: 8,
  },
  priceText: {
    fontFamily: Theme.fonts.bold,
    fontSize: 20,
    color: Theme.colors.accent,
  },
  unitText: {
    fontFamily: Theme.fonts.regular,
    fontSize: 14,
    marginTop: 4,
  },
  vsContainer: {
    alignItems: 'center',
    marginVertical: Theme.spacing.md,
  },
  vsText: {
    fontFamily: Theme.fonts.bold,
    fontSize: 24,
    backgroundColor: Theme.colors.black,
    color: Theme.colors.white,
    paddingHorizontal: Theme.spacing.lg,
    paddingVertical: Theme.spacing.sm,
    borderRadius: 8,
  },
  compareButton: {
    marginTop: Theme.spacing.lg,
  },
  resultCard: {
    marginTop: Theme.spacing.lg,
  },
  resultInner: {
    alignItems: 'center',
    padding: Theme.spacing.xl,
  },
  winnerA: {
    backgroundColor: '#C8E6C9',
    borderColor: '#2E7D32',
  },
  winnerB: {
    backgroundColor: '#C8E6C9',
    borderColor: '#2E7D32',
  },
  tie: {
    backgroundColor: '#FFF9C4',
    borderColor: '#F57F17',
  },
  resultTitle: {
    fontFamily: Theme.fonts.bold,
    fontSize: 24,
    marginBottom: Theme.spacing.sm,
  },
  savingsText: {
    fontFamily: Theme.fonts.semiBold,
    fontSize: 18,
  },
  emptyText: {
    fontFamily: Theme.fonts.regular,
    fontSize: 16,
    textAlign: 'center',
  },
});