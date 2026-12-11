import { useState } from 'react';
import { RestaurantProvider, useRestaurant } from './context/RestaurantContext';
import { AppShell } from './components/AppShell';
import { ConfirmDialog } from './components/ConfirmDialog';
import { ToastContainer } from './components/ToastContainer';
import { NewOrderModal } from './components/NewOrderModal';
import { DashboardPage } from './pages/DashboardPage';
import { OrdersPage } from './pages/OrdersPage';
import { KitchenDisplayPage } from './pages/KitchenDisplayPage';
import { TablesPage } from './pages/TablesPage';
import { MenuPage } from './pages/MenuPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { ReservationsPage } from './pages/ReservationsPage';
import { CustomersPage } from './pages/CustomersPage';
import { StaffPage } from './pages/StaffPage';
import { InventoryPage } from './pages/InventoryPage';
import { ReportsPage } from './pages/ReportsPage';
import { SettingsPage } from './pages/SettingsPage';
import { Order } from './types/restaurant';

function FoodDeskWorkspace() {
  const { activePage } = useRestaurant();
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const [defaultTableId, setDefaultTableId] = useState<string | null>(null);

  const openNewOrder = (tableId: string | null = null) => {
    setEditingOrder(null);
    setDefaultTableId(tableId);
    setOrderModalOpen(true);
  };

  const openEditOrder = (order: Order) => {
    setEditingOrder(order);
    setDefaultTableId(null);
    setOrderModalOpen(true);
  };

  const renderActivePage = () => {
    switch (activePage) {
      case 'dashboard':
        return <DashboardPage onOpenNewOrder={() => openNewOrder(null)} />;
      case 'orders':
        return (
          <OrdersPage
            onOpenNewOrder={() => openNewOrder(null)}
            onEditOrder={openEditOrder}
          />
        );
      case 'kitchen':
        return <KitchenDisplayPage />;
      case 'tables':
        return <TablesPage onNewOrderForTable={(tableId) => openNewOrder(tableId)} />;
      case 'menu':
        return <MenuPage />;
      case 'categories':
        return <CategoriesPage />;
      case 'reservations':
        return <ReservationsPage />;
      case 'customers':
        return <CustomersPage />;
      case 'staff':
        return <StaffPage />;
      case 'inventory':
        return <InventoryPage />;
      case 'reports':
        return <ReportsPage />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <DashboardPage onOpenNewOrder={() => openNewOrder(null)} />;
    }
  };

  return (
    <AppShell onNewOrderClick={() => openNewOrder(null)}>
      {renderActivePage()}
      <NewOrderModal
        isOpen={orderModalOpen}
        onClose={() => setOrderModalOpen(false)}
        editingOrder={editingOrder}
        defaultTableId={defaultTableId}
      />
      <ConfirmDialog />
      <ToastContainer />
    </AppShell>
  );
}

export default function App() {
  return (
    <RestaurantProvider>
      <FoodDeskWorkspace />
    </RestaurantProvider>
  );
}
