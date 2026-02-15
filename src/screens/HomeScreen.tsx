import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl, Alert, ActivityIndicator } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { Swipeable } from 'react-native-gesture-handler';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { NeobrutalismCard } from '../components/NeobrutalismCard';
import { NeobrutalismButton } from '../components/NeobrutalismButton';
import { Toast } from '../components/Toast';
import { getProducts, deleteProduct, seedDemoData } from '../utils/storage';
import { calculateUnitPrice, normalizeToBase, formatUnitPrice } from '../utils/calculations';
import { Product } from '../types';
import { Theme } from '../constants/theme';

export const HomeScreen: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' as const });
  const navigation = useNavigation();

  const loadData = async () => {
    try {
      await seedDemoData();
      const data = await getProducts();
      setProducts(data);
    } catch (error) {
      Alert.alert('Error', 'Failed to load products');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const handleDelete = async (id: string) => {
    Alert.alert(
      'Delete Product',
      'Are you sure you want to delete this product?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteProduct(id);
            setToast({ visible: true, message: 'Product deleted!', type: 'success' });
            loadData();
          },
        },
      ]
    );
  };

  const renderRightActions = () => {
    return (
      <View style={styles.deleteBox}>
        <Text style={styles.deleteText}>DELETE</Text>
      </View>
    );
  };

  const renderItem = ({ item }: { item: Product }) => {
    const unitPrice = calculateUnitPrice(item.price, item.quantity, item.unit);
    const normalized = normalizeToBase(item.quantity, item.unit);
    
    return (
      <Swipeable
        renderRightActions={renderRightActions}
        onSwipeableOpen={() => handleDelete(item.id)}
      >
        <Animated.View entering={FadeIn} exiting={FadeOut}>
          <NeobrutalismCard style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.productName}>{item.name}</Text>
              <Text style={styles.price}>${item.price.toFixed(2)}</Text>
            </View>
            <Text style={styles.details}>
              {item.quantity} {item.unit} {item.store ? `• ${item.store}` : ''}
            </Text>
            <View style={styles.unitPriceContainer}>
              <Text style={styles.unitPriceLabel}>UNIT PRICE:</Text>
              <Text style={styles.unitPrice}>
                {formatUnitPrice(unitPrice, normalized.baseUnit)}
              </Text>
            </View>
          </NeobrutalismCard>
        </Animated.View>
      </Swipeable>
    );
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={Theme.colors.accent} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>PRICE COMPARE</Text>
        <Text style={styles.subtitle}>Find the best value instantly</Text>
      </View>

      {products.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>🛒</Text>
          <Text style={styles.emptyTitle}>No products yet</Text>
          <Text style={styles.emptyText}>Add your first product to start comparing prices</Text>
          <NeobrutalismButton
            title="Add Product"
            onPress={() => navigation.navigate('AddProduct')}
            style={styles.emptyButton}
          />
        </View>
      ) : (
        <>
          <FlatList
            data={products}
            renderItem={renderItem}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.list}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
          />
          <View style={styles.fabContainer}>
            <NeobrutalismButton
              title="+ ADD"
              onPress={() => navigation.navigate('AddProduct')}
              style={styles.fab}
            />
          </View>
        </>
      )}
      
      <Toast 
        message={toast.message} 
        visible={toast.visible} 
        onHide={() => setToast({ ...toast, visible: false })}
        type={toast.type}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Theme.colors.background,
  },
  header: {
    padding: Theme.spacing.lg,
    paddingTop: 60,
    backgroundColor: Theme.colors.background,
  },
  title: {
    fontFamily: Theme.fonts.bold,
    fontSize: 32,
    color: Theme.colors.black,
    marginBottom: Theme.spacing.xs,
  },
  subtitle: {
    fontFamily: Theme.fonts.regular,
    fontSize: 16,
    color: Theme.colors.black,
    opacity: 0.7,
  },
  list: {
    padding: Theme.spacing.lg,
    paddingBottom: 100,
  },
  card: {
    marginBottom: Theme.spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Theme.spacing.sm,
  },
  productName: {
    fontFamily: Theme.fonts.bold,
    fontSize: 18,
    flex: 1,
  },
  price: {
    fontFamily: Theme.fonts.bold,
    fontSize: 20,
    color: Theme.colors.accent,
  },
  details: {
    fontFamily: Theme.fonts.regular,
    fontSize: 14,
    opacity: 0.7,
    marginBottom: Theme.spacing.sm,
  },
  unitPriceContainer: {
    backgroundColor: Theme.colors.background,
    padding: Theme.spacing.sm,
    borderWidth: 2,
    borderColor: Theme.colors.black,
    borderRadius: 8,
    marginTop: Theme.spacing.sm,
  },
  unitPriceLabel: {
    fontFamily: Theme.fonts.semiBold,
    fontSize: 10,
    marginBottom: 2,
  },
  unitPrice: {
    fontFamily: Theme.fonts.bold,
    fontSize: 16,
    color: Theme.colors.black,
  },
  deleteBox: {
    backgroundColor: Theme.colors.error,
    justifyContent: 'center',
    alignItems: 'center',
    width: 100,
    marginBottom: Theme.spacing.md,
    borderWidth: 4,
    borderColor: Theme.colors.black,
    borderRadius: Theme.borderRadius,
    marginRight: Theme.spacing.lg,
  },
  deleteText: {
    color: Theme.colors.white,
    fontFamily: Theme.fonts.bold,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Theme.spacing.xl,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: Theme.spacing.lg,
  },
  emptyTitle: {
    fontFamily: Theme.fonts.bold,
    fontSize: 24,
    marginBottom: Theme.spacing.sm,
    textAlign: 'center',
  },
  emptyText: {
    fontFamily: Theme.fonts.regular,
    fontSize: 16,
    textAlign: 'center',
    opacity: 0.7,
    marginBottom: Theme.spacing.lg,
  },
  emptyButton: {
    width: 200,
  },
  fabContainer: {
    position: 'absolute',
    bottom: 100,
    right: 20,
  },
  fab: {
    width: 120,
  },
});