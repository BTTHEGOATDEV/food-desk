import React, { createContext, useContext, useState, useCallback } from 'react';
import {
  Category,
  Customer,
  InventoryItem,
  MenuItem,
  Order,
  OrderItem,
  OrderStatus,
  OrderType,
  PageId,
  Reservation,
  ReservationStatus,
  RestaurantSettings,
  RestaurantTable,
  StaffMember,
  StaffWorkStatus,
  TableStatus,
  ToastMessage,
} from '../types/restaurant';
import {
  INITIAL_CATEGORIES,
  INITIAL_CUSTOMERS,
  INITIAL_INVENTORY,
  INITIAL_MENU_ITEMS,
  INITIAL_ORDERS,
  INITIAL_RESERVATIONS,
  INITIAL_SETTINGS,
  INITIAL_STAFF,
  INITIAL_TABLES,
} from '../data/seedData';

interface ConfirmOptions {
  title: string;
  message: string;
  confirmLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
}

interface NewOrderPayload {
  customerId?: string;
  customerName: string;
  tableId?: string;
  type: OrderType;
  items: OrderItem[];
  specialInstructions: string;
  discountType: 'none' | 'percent' | 'fixed';
  discountValue: number;
  waiterName?: string;
}

interface RestaurantContextValue {
  activePage: PageId;
  setActivePage: (page: PageId) => void;
  preselectedTableId: string | null;
  setPreselectedTableId: (id: string | null) => void;
  preselectedCategoryFilter: string | null;
  setPreselectedCategoryFilter: (cat: string | null) => void;

  settings: RestaurantSettings;
  updateSettings: (next: RestaurantSettings) => void;

  categories: Category[];
  addCategory: (cat: Omit<Category, 'id'>) => void;
  updateCategory: (cat: Category) => void;
  deleteCategory: (id: string) => void;

  menuItems: MenuItem[];
  addMenuItem: (item: Omit<MenuItem, 'id' | 'soldToday'>) => void;
  updateMenuItem: (item: MenuItem) => void;
  deleteMenuItem: (id: string) => void;
  toggleMenuAvailability: (id: string) => void;

  orders: Order[];
  createOrder: (payload: NewOrderPayload) => Order;
  updateOrder: (orderId: string, payload: Partial<NewOrderPayload>) => void;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  deleteOrder: (orderId: string) => void;

  tables: RestaurantTable[];
  updateTableStatus: (tableId: string, status: TableStatus, customerName?: string, assignedOrderId?: string) => void;
  assignOrderToTable: (tableId: string, orderId: string) => void;

  reservations: Reservation[];
  addReservation: (res: Omit<Reservation, 'id'>) => void;
  updateReservation: (res: Reservation) => void;
  updateReservationStatus: (id: string, status: ReservationStatus) => void;
  deleteReservation: (id: string) => void;

  customers: Customer[];
  addCustomer: (cust: Omit<Customer, 'id' | 'pastOrdersCount' | 'pastSpending' | 'lastVisit'>) => void;

  staff: StaffMember[];
  addStaffMember: (member: Omit<StaffMember, 'id' | 'ordersHandled'>) => void;
  updateStaffMember: (member: StaffMember) => void;
  updateStaffStatus: (id: string, status: StaffWorkStatus) => void;
  deleteStaffMember: (id: string) => void;

  inventory: InventoryItem[];
  adjustInventory: (id: string, delta: number) => void;
  addInventoryItem: (item: Omit<InventoryItem, 'id' | 'lastRestocked'>) => void;
  updateInventoryItem: (item: InventoryItem) => void;
  deleteInventoryItem: (id: string) => void;

  toasts: ToastMessage[];
  showToast: (title: string, description?: string, variant?: ToastMessage['variant']) => void;
  dismissToast: (id: string) => void;

  confirmDialog: ConfirmOptions | null;
  requestConfirm: (options: ConfirmOptions) => void;
  closeConfirm: () => void;
}

const RestaurantContext = createContext<RestaurantContextValue | null>(null);

export function RestaurantProvider({ children }: { children: React.ReactNode }) {
  const [activePage, setActivePage] = useState<PageId>('dashboard');
  const [preselectedTableId, setPreselectedTableId] = useState<string | null>(null);
  const [preselectedCategoryFilter, setPreselectedCategoryFilter] = useState<string | null>(null);

  const [settings, setSettings] = useState<RestaurantSettings>(INITIAL_SETTINGS);
  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [menuItems, setMenuItems] = useState<MenuItem[]>(INITIAL_MENU_ITEMS);
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [tables, setTables] = useState<RestaurantTable[]>(INITIAL_TABLES);
  const [reservations, setReservations] = useState<Reservation[]>(INITIAL_RESERVATIONS);
  const [customers, setCustomers] = useState<Customer[]>(INITIAL_CUSTOMERS);
  const [staff, setStaff] = useState<StaffMember[]>(INITIAL_STAFF);
  const [inventory, setInventory] = useState<InventoryItem[]>(INITIAL_INVENTORY);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [confirmDialog, setConfirmDialog] = useState<ConfirmOptions | null>(null);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (title: string, description?: string, variant: ToastMessage['variant'] = 'success') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, title, description, variant }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const requestConfirm = useCallback((options: ConfirmOptions) => {
    setConfirmDialog(options);
  }, []);

  const closeConfirm = useCallback(() => {
    setConfirmDialog(null);
  }, []);

  const computeTotals = useCallback(
    (items: OrderItem[], discountType: 'none' | 'percent' | 'fixed', discountValue: number) => {
      const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
      const discountAmount =
        discountType === 'percent'
          ? Math.round((subtotal * Math.min(100, Math.max(0, discountValue))) / 100)
          : discountType === 'fixed'
          ? Math.min(subtotal, Math.max(0, discountValue))
          : 0;
      const taxable = Math.max(0, subtotal - discountAmount);
      const taxAmount = Math.round((taxable * settings.vatRate) / 100);
      const serviceChargeAmount = Math.round((taxable * settings.serviceChargeRate) / 100);
      const totalAmount = taxable + taxAmount + serviceChargeAmount;
      return { subtotal, discountAmount, taxAmount, serviceChargeAmount, totalAmount };
    },
    [settings.vatRate, settings.serviceChargeRate]
  );

  const updateSettings = useCallback(
    (next: RestaurantSettings) => {
      setSettings(next);
      showToast('Settings saved', 'Restaurant profile, tax, and receipt preferences updated.');
    },
    [showToast]
  );

  // Categories
  const addCategory = useCallback(
    (cat: Omit<Category, 'id'>) => {
      const newCat: Category = { ...cat, id: `cat-${Date.now()}` };
      setCategories((prev) => [...prev, newCat]);
      showToast('Category added', `${newCat.name} is now active on the menu.`);
    },
    [showToast]
  );

  const updateCategory = useCallback(
    (cat: Category) => {
      setCategories((prev) => prev.map((c) => (c.id === cat.id ? cat : c)));
      setMenuItems((prev) =>
        prev.map((m) => (m.categoryId === cat.id ? { ...m, categoryName: cat.name } : m))
      );
      showToast('Category updated', `${cat.name} details saved.`);
    },
    [showToast]
  );

  const deleteCategory = useCallback(
    (id: string) => {
      const target = categories.find((c) => c.id === id);
      setCategories((prev) => prev.filter((c) => c.id !== id));
      showToast('Category removed', target ? `${target.name} removed.` : undefined, 'info');
    },
    [categories, showToast]
  );

  // Menu Items
  const addMenuItem = useCallback(
    (item: Omit<MenuItem, 'id' | 'soldToday'>) => {
      const created: MenuItem = { ...item, id: `menu-${Date.now()}`, soldToday: 0 };
      setMenuItems((prev) => [created, ...prev]);
      showToast('Dish added to menu', `${created.name} added to ${created.categoryName}.`);
    },
    [showToast]
  );

  const updateMenuItem = useCallback(
    (item: MenuItem) => {
      setMenuItems((prev) => prev.map((m) => (m.id === item.id ? item : m)));
      showToast('Dish updated', `${item.name} saved.`);
    },
    [showToast]
  );

  const deleteMenuItem = useCallback(
    (id: string) => {
      const target = menuItems.find((m) => m.id === id);
      setMenuItems((prev) => prev.filter((m) => m.id !== id));
      showToast('Dish deleted', target ? `${target.name} removed from catalogue.` : undefined, 'info');
    },
    [menuItems, showToast]
  );

  const toggleMenuAvailability = useCallback(
    (id: string) => {
      setMenuItems((prev) =>
        prev.map((m) => {
          if (m.id !== id) return m;
          const nextAvail = !m.available;
          showToast(
            nextAvail ? 'Dish marked available' : 'Dish marked out of stock',
            m.name,
            nextAvail ? 'success' : 'warning'
          );
          return { ...m, available: nextAvail };
        })
      );
    },
    [showToast]
  );

  // Orders
  const createOrder = useCallback(
    (payload: NewOrderPayload): Order => {
      const numericIds = orders.map((o) => {
        const match = o.orderNumber.match(/\d+/);
        return match ? parseInt(match[0], 10) : 1040;
      });
      const nextNum = (numericIds.length ? Math.max(...numericIds) : 1046) + 1;
      const orderNumber = `FD-${nextNum}`;
      const id = `ord-${nextNum}`;
      const nowIso = new Date().toISOString();
      const table = payload.tableId ? tables.find((t) => t.id === payload.tableId) : undefined;
      const totals = computeTotals(payload.items, payload.discountType, payload.discountValue);

      const newOrder: Order = {
        id,
        orderNumber,
        customerId: payload.customerId,
        customerName: payload.customerName.trim() || 'Walk-in Guest',
        tableId: table?.id,
        tableNumber: table?.number,
        type: payload.type,
        items: payload.items,
        specialInstructions: payload.specialInstructions,
        discountType: payload.discountType,
        discountValue: payload.discountValue,
        ...totals,
        status: 'New',
        createdAt: nowIso,
        updatedAt: nowIso,
        waiterName: payload.waiterName || 'Yetunde Adeola',
      };

      setOrders((prev) => [newOrder, ...prev]);

      // Update menu soldToday counts
      setMenuItems((prev) =>
        prev.map((m) => {
          const ordered = payload.items.find((i) => i.menuItemId === m.id);
          return ordered ? { ...m, soldToday: m.soldToday + ordered.quantity } : m;
        })
      );

      // Occupy assigned table
      if (table) {
        setTables((prev) =>
          prev.map((t) =>
            t.id === table.id
              ? {
                  ...t,
                  status: 'Occupied',
                  assignedOrderId: newOrder.id,
                  customerName: newOrder.customerName,
                }
              : t
          )
        );
      }

      // Update customer lastVisit
      if (payload.customerId) {
        setCustomers((prev) =>
          prev.map((c) => (c.id === payload.customerId ? { ...c, lastVisit: 'Today' } : c))
        );
      }

      showToast(
        `Order ${orderNumber} created`,
        settings.autoSendToKitchen
          ? 'Sent directly to Kitchen Display.'
          : 'Added to active orders queue.'
      );
      return newOrder;
    },
    [orders, tables, computeTotals, settings.autoSendToKitchen, showToast]
  );

  const updateOrder = useCallback(
    (orderId: string, payload: Partial<NewOrderPayload>) => {
      setOrders((prev) =>
        prev.map((o) => {
          if (o.id !== orderId) return o;
          const items = payload.items ?? o.items;
          const discountType = payload.discountType ?? o.discountType;
          const discountValue = payload.discountValue ?? o.discountValue;
          const totals = computeTotals(items, discountType, discountValue);
          const nextTable =
            payload.tableId !== undefined
              ? tables.find((t) => t.id === payload.tableId)
              : o.tableId
              ? tables.find((t) => t.id === o.tableId)
              : undefined;

          return {
            ...o,
            customerName: payload.customerName ?? o.customerName,
            customerId: payload.customerId ?? o.customerId,
            type: payload.type ?? o.type,
            tableId: payload.tableId !== undefined ? nextTable?.id : o.tableId,
            tableNumber: payload.tableId !== undefined ? nextTable?.number : o.tableNumber,
            items,
            specialInstructions: payload.specialInstructions ?? o.specialInstructions,
            discountType,
            discountValue,
            ...totals,
            updatedAt: new Date().toISOString(),
          };
        })
      );
      showToast('Order updated', 'Order items and totals recalculated.');
    },
    [computeTotals, tables, showToast]
  );

  const updateOrderStatus = useCallback(
    (orderId: string, status: OrderStatus) => {
      const targetOrder = orders.find((o) => o.id === orderId);
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId ? { ...o, status, updatedAt: new Date().toISOString() } : o
        )
      );

      if (targetOrder && status === 'Completed' && targetOrder.tableId) {
        setTables((prev) =>
          prev.map((t) =>
            t.id === targetOrder.tableId && t.assignedOrderId === orderId
              ? { ...t, status: 'Cleaning', assignedOrderId: undefined, customerName: undefined }
              : t
          )
        );
        showToast(
          `Order ${targetOrder.orderNumber} completed`,
          `Table ${targetOrder.tableNumber} marked for cleaning.`
        );
      } else if (targetOrder) {
        showToast(`Order ${targetOrder.orderNumber} → ${status}`);
      }
    },
    [orders, showToast]
  );

  const deleteOrder = useCallback(
    (orderId: string) => {
      const target = orders.find((o) => o.id === orderId);
      setOrders((prev) => prev.filter((o) => o.id !== orderId));
      if (target?.tableId) {
        setTables((prev) =>
          prev.map((t) =>
            t.assignedOrderId === orderId
              ? { ...t, status: 'Available', assignedOrderId: undefined, customerName: undefined }
              : t
          )
        );
      }
      showToast('Order deleted', target ? `${target.orderNumber} removed.` : undefined, 'info');
    },
    [orders, showToast]
  );

  // Tables
  const updateTableStatus = useCallback(
    (tableId: string, status: TableStatus, customerName?: string, assignedOrderId?: string) => {
      const target = tables.find((t) => t.id === tableId);
      setTables((prev) =>
        prev.map((t) => {
          if (t.id !== tableId) return t;
          if (status === 'Available' || status === 'Cleaning') {
            return { ...t, status, customerName: undefined, assignedOrderId: undefined };
          }
          return {
            ...t,
            status,
            customerName: customerName !== undefined ? customerName : t.customerName,
            assignedOrderId: assignedOrderId !== undefined ? assignedOrderId : t.assignedOrderId,
          };
        })
      );
      if (target) {
        showToast(`Table ${target.number} → ${status}`);
      }
    },
    [tables, showToast]
  );

  const assignOrderToTable = useCallback(
    (tableId: string, orderId: string) => {
      const table = tables.find((t) => t.id === tableId);
      const order = orders.find((o) => o.id === orderId);
      if (!table || !order) return;

      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? { ...o, tableId: table.id, tableNumber: table.number, type: 'Dine-in' }
            : o
        )
      );
      setTables((prev) =>
        prev.map((t) =>
          t.id === tableId
            ? {
                ...t,
                status: 'Occupied',
                assignedOrderId: order.id,
                customerName: order.customerName,
              }
            : t.assignedOrderId === orderId
            ? { ...t, status: 'Available', assignedOrderId: undefined, customerName: undefined }
            : t
        )
      );
      showToast(`Assigned ${order.orderNumber} to Table ${table.number}`);
    },
    [tables, orders, showToast]
  );

  // Reservations
  const addReservation = useCallback(
    (res: Omit<Reservation, 'id'>) => {
      const created: Reservation = { ...res, id: `res-${Date.now()}` };
      setReservations((prev) => [created, ...prev]);
      if (created.status === 'Confirmed') {
        setTables((prev) =>
          prev.map((t) =>
            t.id === created.tableId && t.status === 'Available'
              ? { ...t, status: 'Reserved', customerName: created.customerName }
              : t
          )
        );
      }
      showToast('Reservation saved', `${created.customerName} for ${created.time} (${created.tableNumber}).`);
    },
    [showToast]
  );

  const updateReservation = useCallback(
    (res: Reservation) => {
      setReservations((prev) => prev.map((r) => (r.id === res.id ? res : r)));
      showToast('Reservation updated', `${res.customerName} (${res.tableNumber}).`);
    },
    [showToast]
  );

  const updateReservationStatus = useCallback(
    (id: string, status: ReservationStatus) => {
      const target = reservations.find((r) => r.id === id);
      setReservations((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));

      if (target) {
        if (status === 'Confirmed') {
          setTables((prev) =>
            prev.map((t) =>
              t.id === target.tableId && t.status === 'Available'
                ? { ...t, status: 'Reserved', customerName: target.customerName }
                : t
            )
          );
        } else if (status === 'Seated') {
          setTables((prev) =>
            prev.map((t) =>
              t.id === target.tableId
                ? { ...t, status: 'Occupied', customerName: target.customerName }
                : t
            )
          );
        } else if (status === 'Cancelled') {
          setTables((prev) =>
            prev.map((t) =>
              t.id === target.tableId && t.status === 'Reserved'
                ? { ...t, status: 'Available', customerName: undefined }
                : t
            )
          );
        }
        showToast(`Reservation ${status.toLowerCase()}`, `${target.customerName} · ${target.tableNumber}`);
      }
    },
    [reservations, showToast]
  );

  const deleteReservation = useCallback(
    (id: string) => {
      setReservations((prev) => prev.filter((r) => r.id !== id));
      showToast('Reservation deleted', undefined, 'info');
    },
    [showToast]
  );

  // Customers
  const addCustomer = useCallback(
    (cust: Omit<Customer, 'id' | 'pastOrdersCount' | 'pastSpending' | 'lastVisit'>) => {
      const created: Customer = {
        ...cust,
        id: `cust-${Date.now()}`,
        pastOrdersCount: 0,
        pastSpending: 0,
        lastVisit: 'New Guest',
      };
      setCustomers((prev) => [created, ...prev]);
      showToast('Guest profile created', created.name);
    },
    [showToast]
  );

  // Staff
  const addStaffMember = useCallback(
    (member: Omit<StaffMember, 'id' | 'ordersHandled'>) => {
      const created: StaffMember = { ...member, id: `stf-${Date.now()}`, ordersHandled: 0 };
      setStaff((prev) => [created, ...prev]);
      showToast('Staff member added', `${created.name} · ${created.role}`);
    },
    [showToast]
  );

  const updateStaffMember = useCallback(
    (member: StaffMember) => {
      setStaff((prev) => prev.map((s) => (s.id === member.id ? member : s)));
      showToast('Staff profile updated', member.name);
    },
    [showToast]
  );

  const updateStaffStatus = useCallback(
    (id: string, status: StaffWorkStatus) => {
      const target = staff.find((s) => s.id === id);
      setStaff((prev) => prev.map((s) => (s.id === id ? { ...s, status } : s)));
      if (target) showToast(`${target.name} → ${status}`);
    },
    [staff, showToast]
  );

  const deleteStaffMember = useCallback(
    (id: string) => {
      setStaff((prev) => prev.filter((s) => s.id !== id));
      showToast('Staff member removed', undefined, 'info');
    },
    [showToast]
  );

  // Inventory
  const adjustInventory = useCallback(
    (id: string, delta: number) => {
      setInventory((prev) =>
        prev.map((item) => {
          if (item.id !== id) return item;
          const nextQty = Math.max(0, item.quantity + delta);
          return {
            ...item,
            quantity: nextQty,
            lastRestocked: delta > 0 ? new Date().toISOString().slice(0, 10) : item.lastRestocked,
          };
        })
      );
      const target = inventory.find((i) => i.id === id);
      if (target) {
        showToast(
          delta > 0 ? `Restocked ${target.name}` : `Adjusted ${target.name}`,
          `${delta > 0 ? '+' : ''}${delta} ${target.unit}`,
          delta > 0 ? 'success' : 'info'
        );
      }
    },
    [inventory, showToast]
  );

  const addInventoryItem = useCallback(
    (item: Omit<InventoryItem, 'id' | 'lastRestocked'>) => {
      const created: InventoryItem = {
        ...item,
        id: `inv-${Date.now()}`,
        lastRestocked: new Date().toISOString().slice(0, 10),
      };
      setInventory((prev) => [created, ...prev]);
      showToast('Ingredient added', `${created.name} (${created.quantity} ${created.unit})`);
    },
    [showToast]
  );

  const updateInventoryItem = useCallback(
    (item: InventoryItem) => {
      setInventory((prev) => prev.map((i) => (i.id === item.id ? item : i)));
      showToast('Inventory item updated', item.name);
    },
    [showToast]
  );

  const deleteInventoryItem = useCallback(
    (id: string) => {
      setInventory((prev) => prev.filter((i) => i.id !== id));
      showToast('Inventory item removed', undefined, 'info');
    },
    [showToast]
  );

  return (
    <RestaurantContext.Provider
      value={{
        activePage,
        setActivePage,
        preselectedTableId,
        setPreselectedTableId,
        preselectedCategoryFilter,
        setPreselectedCategoryFilter,
        settings,
        updateSettings,
        categories,
        addCategory,
        updateCategory,
        deleteCategory,
        menuItems,
        addMenuItem,
        updateMenuItem,
        deleteMenuItem,
        toggleMenuAvailability,
        orders,
        createOrder,
        updateOrder,
        updateOrderStatus,
        deleteOrder,
        tables,
        updateTableStatus,
        assignOrderToTable,
        reservations,
        addReservation,
        updateReservation,
        updateReservationStatus,
        deleteReservation,
        customers,
        addCustomer,
        staff,
        addStaffMember,
        updateStaffMember,
        updateStaffStatus,
        deleteStaffMember,
        inventory,
        adjustInventory,
        addInventoryItem,
        updateInventoryItem,
        deleteInventoryItem,
        toasts,
        showToast,
        dismissToast,
        confirmDialog,
        requestConfirm,
        closeConfirm,
      }}
    >
      {children}
    </RestaurantContext.Provider>
  );
}

export function useRestaurant() {
  const ctx = useContext(RestaurantContext);
  if (!ctx) throw new Error('useRestaurant must be used inside RestaurantProvider');
  return ctx;
}
