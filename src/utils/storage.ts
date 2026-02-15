import AsyncStorage from '@react-native-async-storage/async-storage';
import { Product } from '../types';
import { v4 as uuidv4 } from 'uuid';

const PRODUCTS_KEY = '@products';

export const getProducts = async (): Promise<Product[]> => {
  try {
    const json = await AsyncStorage.getItem(PRODUCTS_KEY);
    return json ? JSON.parse(json) : [];
  } catch (e) {
    return [];
  }
};

export const saveProduct = async (product: Omit<Product, 'id' | 'createdAt'>): Promise<Product> => {
  const products = await getProducts();
  const newProduct: Product = {
    ...product,
    id: uuidv4(),
    createdAt: Date.now(),
  };
  await AsyncStorage.setItem(PRODUCTS_KEY, JSON.stringify([newProduct, ...products]));
  return newProduct;
};

export const deleteProduct = async (id: string): Promise<void> => {
  const products = await getProducts();
  const filtered = products.filter(p => p.id !== id);
  await AsyncStorage.setItem(PRODUCTS_KEY, JSON.stringify(filtered));
};

export const clearAll = async (): Promise<void> => {
  await AsyncStorage.removeItem(PRODUCTS_KEY);
};

export const seedDemoData = async (): Promise<void> => {
  const existing = await getProducts();
  if (existing.length > 0) return;
  
  const demoProducts: Omit<Product, 'id' | 'createdAt'>[] = [
    { name: 'Organic Milk', price: 3.49, quantity: 1, unit: 'l', store: 'Whole Foods' },
    { name: 'Organic Milk', price: 5.99, quantity: 2, unit: 'l', store: 'Whole Foods' },
    { name: 'Basmati Rice', price: 2.99, quantity: 500, unit: 'g', store: 'Trader Joe\'s' },
    { name: 'Basmati Rice', price: 4.99, quantity: 1, unit: 'kg', store: 'Trader Joe\'s' },
    { name: 'Extra Virgin Olive Oil', price: 8.99, quantity: 250, unit: 'ml', store: 'Safeway' },
    { name: 'Extra Virgin Olive Oil', price: 15.99, quantity: 500, unit: 'ml', store: 'Safeway' },
    { name: 'Honey Nut Cereal', price: 4.50, quantity: 300, unit: 'g', store: 'Target' },
    { name: 'Honey Nut Cereal', price: 6.99, quantity: 500, unit: 'g', store: 'Target' },
    { name: 'Greek Yogurt', price: 1.29, quantity: 150, unit: 'g', store: 'Kroger' },
    { name: 'Greek Yogurt Family', price: 3.99, quantity: 500, unit: 'g', store: 'Kroger' },
    { name: 'Spaghetti Pasta', price: 1.99, quantity: 500, unit: 'g', store: 'Aldi' },
    { name: 'Spaghetti Pasta Value', price: 3.49, quantity: 1, unit: 'kg', store: 'Aldi' },
  ];
  
  const productsWithIds = demoProducts.map((p, index) => ({
    ...p,
    id: uuidv4(),
    createdAt: Date.now() - index * 1000,
  }));
  
  await AsyncStorage.setItem(PRODUCTS_KEY, JSON.stringify(productsWithIds));
};