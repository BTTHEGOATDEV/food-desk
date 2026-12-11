import React, { useState } from 'react';
import {
  BarChart3,
  BookOpen,
  CalendarClock,
  ChefHat,
  ClipboardList,
  FolderKanban,
  LayoutDashboard,
  LayoutGrid,
  Menu,
  Package,
  Plus,
  Settings,
  Users,
  UserCheck,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';
import { PageId } from '../types/restaurant';

interface NavSection {
  label: string;
  items: { id: PageId; label: string; icon: React.ComponentType<{ className?: string }> }[];
}

const NAV_SECTIONS: NavSection[] = [
  {
    label: 'Floor & Service',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'orders', label: 'Orders', icon: ClipboardList },
      { id: 'kitchen', label: 'Kitchen Display', icon: ChefHat },
      { id: 'tables', label: 'Tables', icon: LayoutGrid },
    ],
  },
  {
    label: 'Culinary & Stock',
    items: [
      { id: 'menu', label: 'Menu', icon: BookOpen },
      { id: 'categories', label: 'Categories', icon: FolderKanban },
      { id: 'inventory', label: 'Inventory', icon: Package },
    ],
  },
  {
    label: 'Guests & Team',
    items: [
      { id: 'reservations', label: 'Reservations', icon: CalendarClock },
      { id: 'customers', label: 'Customers', icon: Users },
      { id: 'staff', label: 'Staff', icon: UserCheck },
    ],
  },
  {
    label: 'Back Office',
    items: [
      { id: 'reports', label: 'Reports', icon: BarChart3 },
      { id: 'settings', label: 'Settings', icon: Settings },
    ],
  },
];

const PAGE_TITLES: Record<PageId, string> = {
  dashboard: 'Service Dashboard',
  orders: 'Orders & POS',
  kitchen: 'Kitchen Display System',
  tables: 'Table Floor Plan',
  menu: 'Menu Catalogue',
  categories: 'Menu Categories',
  reservations: 'Reservations',
  customers: 'Guest Directory',
  staff: 'Staff & Stations',
  inventory: 'Inventory & Stock',
  reports: 'Sales & Reports',
  settings: 'Restaurant Settings',
};

interface AppShellProps {
  onNewOrderClick: () => void;
  children: React.ReactNode;
}

export function AppShell({ onNewOrderClick, children }: AppShellProps) {
  const { activePage, setActivePage, settings, orders, inventory } = useRestaurant();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const kitchenCount = orders.filter((o) => o.status === 'New' || o.status === 'Preparing').length;
  const lowStockCount = inventory.filter((i) => i.quantity <= i.minStock).length;

  const handleSelectPage = (id: PageId) => {
    setActivePage(id);
    setMobileNavOpen(false);
  };

  const renderNavList = () => (
    <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
      {NAV_SECTIONS.map((section) => (
        <div key={section.label}>
          <p className="px-3 mb-2 text-[11px] font-semibold tracking-wider text-[#6E5A4F] uppercase">
            {section.label}
          </p>
          <nav className="space-y-0.5" aria-label={section.label}>
            {section.items.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
              const count =
                item.id === 'kitchen' && kitchenCount > 0
                  ? kitchenCount
                  : item.id === 'inventory' && lowStockCount > 0
                  ? lowStockCount
                  : null;

              return (
                <button
                  key={item.id}
                  onClick={() => handleSelectPage(item.id)}
                  className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-[#B84A2C] text-white'
                      : 'text-[#231712] hover:bg-[#EDE3D6]'
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? 'text-white' : 'text-[#6E5A4F]'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {count !== null && (
                    <span
                      className={`text-xs font-mono tabular-nums ${
                        isActive ? 'text-white/90' : 'text-[#B84A2C] font-semibold'
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#FAF6F0] text-[#231712]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-[#F4ECE1] border-r border-[#E5DBD0] sticky top-0 h-screen">
        <div className="h-16 px-5 flex items-center gap-3 border-b border-[#E5DBD0]">
          <div className="w-9 h-9 rounded-lg bg-[#B84A2C] text-white flex items-center justify-center shrink-0">
            <UtensilsCrossed className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <span className="font-display text-lg font-bold tracking-tight text-[#231712] block leading-none">
              FoodDesk
            </span>
            <span className="text-xs text-[#6E5A4F] truncate block mt-1">
              {settings.restaurantName}
            </span>
          </div>
        </div>
        {renderNavList()}
        <div className="p-4 border-t border-[#E5DBD0] text-xs text-[#6E5A4F]">
          <p className="font-medium text-[#231712] truncate">{settings.restaurantName}</p>
          <p className="truncate mt-0.5">{settings.openingHours.weekdays}</p>
        </div>
      </aside>

      {/* Mobile Drawer Navigation */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#231712]/40 backdrop-blur-[1px]"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-[#F4ECE1] border-r border-[#E5DBD0] h-full flex flex-col z-50">
            <div className="h-16 px-5 flex items-center justify-between border-b border-[#E5DBD0]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#B84A2C] text-white flex items-center justify-center">
                  <UtensilsCrossed className="w-4 h-4" />
                </div>
                <span className="font-display text-lg font-bold text-[#231712]">FoodDesk</span>
              </div>
              <button
                onClick={() => setMobileNavOpen(false)}
                className="p-2 rounded-lg text-[#6E5A4F] hover:bg-[#EDE3D6]"
                aria-label="Close navigation menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderNavList()}
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-[#FFFDF9] border-b border-[#E5DBD0] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-[#231712] hover:bg-[#F2EAE0] transition-colors"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-display text-lg sm:text-xl font-semibold text-[#231712] truncate">
                {PAGE_TITLES[activePage]}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <span className="hidden md:inline text-xs text-[#6E5A4F] whitespace-nowrap">
              {settings.restaurantName} · {settings.currencyCode} ({settings.currencySymbol})
            </span>
            <button
              onClick={onNewOrderClick}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#B84A2C] hover:bg-[#9E3D22] text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>New Order</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
