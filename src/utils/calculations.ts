import { Product, Unit } from '../types';

const CONVERSIONS: Record<Unit, number> = {
  'g': 1,
  'kg': 1000,
  'oz': 28.3495,
  'lb': 453.592,
  'ml': 1,
  'l': 1000,
  'fl oz': 29.5735,
  'unit': 1,
};

export const normalizeToBase = (quantity: number, unit: Unit): { value: number; baseUnit: string } => {
  const isWeight = ['g', 'kg', 'oz', 'lb'].includes(unit);
  const isVolume = ['ml', 'l', 'fl oz'].includes(unit);
  
  let baseUnit = 'unit';
  if (isWeight) baseUnit = 'g';
  if (isVolume) baseUnit = 'ml';
  
  return {
    value: quantity * CONVERSIONS[unit],
    baseUnit,
  };
};

export const calculateUnitPrice = (price: number, quantity: number, unit: Unit): number => {
  const normalized = normalizeToBase(quantity, unit);
  return price / normalized.value;
};

export const formatUnitPrice = (price: number, unit: string): string => {
  if (price < 0.01) return `$${(price * 100).toFixed(2)}¢ per ${unit}`;
  return `$${price.toFixed(3)} per ${unit}`;
};

export const compareProducts = (a: Product, b: Product): { winner: 'A' | 'B' | 'tie'; savings: number } => {
  const priceA = calculateUnitPrice(a.price, a.quantity, a.unit);
  const priceB = calculateUnitPrice(b.price, b.quantity, b.unit);
  
  if (priceA < priceB) {
    const savings = (priceB - priceA) * normalizeToBase(a.quantity, a.unit).value;
    return { winner: 'A', savings };
  } else if (priceB < priceA) {
    const savings = (priceA - priceB) * normalizeToBase(b.quantity, b.unit).value;
    return { winner: 'B', savings };
  }
  return { winner: 'tie', savings: 0 };
};