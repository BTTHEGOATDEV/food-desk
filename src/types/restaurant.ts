export type PageId =
  | 'dashboard'
  | 'orders'
  | 'kitchen'
  | 'tables'
  | 'menu'
  | 'categories'
  | 'reservations'
  | 'customers'
  | 'staff'
  | 'inventory'
  | 'reports'
  | 'settings';

export type OrderStatus = 'New' | 'Preparing' | 'Ready' | 'Served' | 'Completed';

export type OrderType = 'Dine-in' | 'Takeaway' | 'Delivery';

export type TableStatus = 'Available' | 'Occupied' | 'Reserved' | 'Cleaning';

export type TableZone = 'Main Dining Hall' | 'Terrace Lounge' | 'Private Courtyard';

export type ReservationStatus = 'Pending' | 'Confirmed' | 'Seated' | 'Cancelled';

export type StaffRole = 'Waiter' | 'Chef' | 'Cashier' | 'Manager';

export type StaffWorkStatus = 'On Duty' | 'On Break' | 'Off Duty';

export interface Category {
  id: string;
  name: string;
  description: string;
  kitchenStation: string;
  active: boolean;
  image: string;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  categoryId: string;
  categoryName: string;
  price: number;
  available: boolean;
  image: string;
  prepMinutes: number;
  soldToday: number;
}

export interface OrderItem {
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
  notes?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId?: string;
  customerName: string;
  tableId?: string;
  tableNumber?: string;
  type: OrderType;
  items: OrderItem[];
  specialInstructions: string;
  discountType: 'none' | 'percent' | 'fixed';
  discountValue: number;
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  serviceChargeAmount: number;
  totalAmount: number;
  status: OrderStatus;
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
  waiterName?: string;
}

export interface RestaurantTable {
  id: string;
  number: string;
  capacity: number;
  zone: TableZone;
  shape: 'round' | 'square' | 'rectangle';
  status: TableStatus;
  assignedOrderId?: string;
  customerName?: string;
  x: number; // grid col position in zone
  y: number; // grid row position in zone
}

export interface Reservation {
  id: string;
  customerName: string;
  phone: string;
  date: string;
  time: string;
  guests: number;
  tableId: string;
  tableNumber: string;
  specialRequests: string;
  status: ReservationStatus;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  favoriteItems: string[];
  pastOrdersCount: number;
  pastSpending: number;
  lastVisit: string;
  notes: string;
}

export interface StaffMember {
  id: string;
  name: string;
  role: StaffRole;
  phone: string;
  email: string;
  shift: string;
  status: StaffWorkStatus;
  assignment: string;
  ordersHandled: number;
}

export interface InventoryItem {
  id: string;
  name: string;
  category: 'Proteins & Seafood' | 'Grains & Swallows' | 'Produce & Spices' | 'Beverages & Dry Goods' | 'Kitchen Supplies';
  quantity: number;
  unit: string;
  minStock: number;
  lastRestocked: string;
  unitCost: number;
}

export interface RestaurantSettings {
  restaurantName: string;
  tagline: string;
  address: string;
  phone: string;
  email: string;
  openingHours: {
    weekdays: string;
    weekends: string;
  };
  vatRate: number;
  serviceChargeRate: number;
  currencyCode: string;
  currencySymbol: string;
  receiptHeader: string;
  receiptFooter: string;
  showTaxBreakdown: boolean;
  autoSendToKitchen: boolean;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'info' | 'warning' | 'error';
}
