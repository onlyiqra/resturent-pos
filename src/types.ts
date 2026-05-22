export type UserRole = 'admin' | 'manager' | 'cashier' | 'waiter';

export interface User {
  id: string;
  username: string;
  name: string;
  role: UserRole;
  shiftStart?: string;
  shiftEnd?: string;
  salesPerformance: number; // accumulated PKR/USD sales
  ordersHandled: number;
}

export type TableStatus = 'available' | 'occupied' | 'reserved' | 'cleaning';

export interface Table {
  id: number; // 1 to 20
  name: string; // e.g. "Table 1"
  status: TableStatus;
  occupiedSince?: string; // ISO string timestamps
  mergedWith?: number[]; // list of tables merged with this one
  currentOrderId?: string;
}

export interface MenuItemVariant {
  name: string; // e.g. "Small", "Large"
  price: number;
}

export interface MenuItem {
  id: string;
  name: string;
  price: number; // base price
  category: string;
  description: string;
  available: boolean;
  isChefSpecial: boolean;
  isBestSeller: boolean;
  variants?: MenuItemVariant[];
  image: string; // url or base64
  ingredients?: { ingredientId: string; amount: number }[]; // linked ingredients
}

export interface CartItem {
  itemId: string;
  name: string;
  variantName?: string;
  price: number;
  quantity: number;
  specialInstructions: string;
}

export type OrderStatus = 'pending' | 'preparing' | 'ready' | 'served' | 'paid' | 'held';

export interface Order {
  id: string;
  invoiceNo: string;
  tableId?: number;
  customerPhone?: string;
  items: CartItem[];
  subtotal: number;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  couponCode?: string;
  gstEnabled: boolean;
  gstAmount: number;
  serviceChargePercent: number;
  serviceChargeAmount: number;
  total: number;
  status: OrderStatus;
  paymentMethod?: 'cash' | 'card' | 'jazzcash' | 'easypaisa' | 'bank_transfer';
  paymentAmountPaid?: number;
  paymentChange?: number;
  createdAt: string; // ISO string
  updatedAt: string;
  waiterId?: string;
  waiterName?: string;
  heldAt?: string;
  isPriority?: boolean;
}

export interface Ingredient {
  id: string;
  name: string;
  stock: number;
  unit: string; // e.g. "kg", "liters", "pcs"
  minLimit: number; // low stock triggers below this
}

export interface StockLog {
  id: string;
  ingredientId: string;
  ingredientName: string;
  type: 'in' | 'out';
  quantity: number;
  note: string;
  createdAt: string;
}

export interface Customer {
  phone: string;
  name: string;
  loyaltyPoints: number;
  isVip: boolean;
  birthday?: string; // YYYY-MM-DD
  visitCount: number;
  totalSpent: number;
}

export interface RestaurantConfig {
  name: string;
  logo: string; // base64 or text icon
  address: string;
  phone: string;
  currency: 'PKR' | 'USD';
  taxRate: number; // e.g. 16 for 16%
  receiptHeader: string;
  receiptFooter: string;
}
