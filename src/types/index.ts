export type Unit = 'g' | 'kg' | 'oz' | 'lb' | 'ml' | 'l' | 'unit' | 'fl oz';

export interface Product {
  id: string;
  name: string;
  price: number;
  quantity: number;
  unit: Unit;
  barcode?: string;
  createdAt: number;
  store?: string;
}

export interface ScannedBarcode {
  data: string;
  type: string;
}