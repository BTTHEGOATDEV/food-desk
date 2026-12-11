import { useMemo, useState } from 'react';
import {
  ArrowRight,
  ChefHat,
  CheckCircle2,
  Clock,
  LayoutGrid,
  Receipt,
  TrendingUp,
  Utensils,
} from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';
import { formatNaira, HOURLY_SALES_BASELINE } from '../data/seedData';
import { DishImage } from '../components/DishImage';
import { OrderStatus } from '../types/restaurant';

interface DashboardPageProps {
  onOpenNewOrder: () => void;
}

const STATUS_STYLE: Record<OrderStatus, string> = {
  New: 'text-[#B84A2C] bg-[#FCECE8]',
  Preparing: 'text-[#B45309] bg-[#FEF3E6]',
  Ready: 'text-[#1E6F50] bg-[#E8F4EE]',
  Served: 'text-[#4A372E] bg-[#F2EAE0]',
  Completed: 'text-[#2E7D5B] bg-[#EAF4EE]',
};

export function DashboardPage({ onOpenNewOrder }: DashboardPageProps) {
  const { orders, tables, menuItems, settings, setActivePage } = useRestaurant();
  const [hoveredHour, setHoveredHour] = useState<number | null>(null);

  const metrics = useMemo(() => {
    const todaysSales = orders.reduce((sum, o) => sum + o.totalAmount, 0);
    const totalOrders = orders.length;
    const avgOrderValue = totalOrders > 0 ? Math.round(todaysSales / totalOrders) : 0;
    const occupiedTables = tables.filter((t) => t.status === 'Occupied').length;
    const pendingOrders = orders.filter(
      (o) => o.status === 'New' || o.status === 'Preparing' || o.status === 'Ready'
    ).length;
    const completedOrders = orders.filter(
      (o) => o.status === 'Completed' || o.status === 'Served'
    ).length;

    return {
      todaysSales,
      totalOrders,
      avgOrderValue,
      occupiedTables,
      totalTables: tables.length,
      pendingOrders,
      completedOrders,
    };
  }, [orders, tables]);

  // Combine hourly baseline with live new orders in the active evening slot
  const salesTrendData = useMemo(() => {
    const liveRecentSales = orders
      .filter((o) => o.status === 'New' || o.status === 'Preparing' || o.status === 'Ready')
      .reduce((sum, o) => sum + o.totalAmount, 0);
    return HOURLY_SALES_BASELINE.map((point, index) => {
      if (index === HOURLY_SALES_BASELINE.length - 1) {
        return {
          ...point,
          sales: Math.max(point.sales, liveRecentSales + 75000),
          orders: point.orders + Math.max(0, orders.length - 10),
        };
      }
      return point;
    });
  }, [orders]);

  const maxHourlySale = Math.max(...salesTrendData.map((d) => d.sales), 1);

  const popularDishes = useMemo(() => {
    return [...menuItems].sort((a, b) => b.soldToday - a.soldToday).slice(0, 5);
  }, [menuItems]);

  const tableSummary = useMemo(() => {
    const counts = {
      Available: tables.filter((t) => t.status === 'Available').length,
      Occupied: tables.filter((t) => t.status === 'Occupied').length,
      Reserved: tables.filter((t) => t.status === 'Reserved').length,
      Cleaning: tables.filter((t) => t.status === 'Cleaning').length,
    };
    const zones = (['Main Dining Hall', 'Terrace Lounge', 'Private Courtyard'] as const).map(
      (zone) => {
        const zoneTables = tables.filter((t) => t.zone === zone);
        const occ = zoneTables.filter((t) => t.status === 'Occupied').length;
        return { zone, total: zoneTables.length, occupied: occ };
      }
    );
    return { counts, zones };
  }, [tables]);

  return (
    <div className="space-y-6">
      {/* Top Hero Operational Greeting + Primary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-[#FFFDF9] border border-[#E5DBD0] rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-[#6E5A4F]">
            <span>Today&apos;s Sales</span>
            <TrendingUp className="w-4 h-4 text-[#B84A2C]" />
          </div>
          <p className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#231712] tabular-nums">
            {formatNaira(metrics.todaysSales, settings.currencySymbol)}
          </p>
          <p className="mt-1.5 text-xs text-[#6E5A4F]">
            Includes {settings.vatRate}% VAT &amp; service charge
          </p>
        </div>

        <div className="bg-[#FFFDF9] border border-[#E5DBD0] rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-[#6E5A4F]">
            <span>Total Orders</span>
            <Receipt className="w-4 h-4 text-[#D97736]" />
          </div>
          <p className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#231712] tabular-nums">
            {metrics.totalOrders}
          </p>
          <div className="mt-1.5 flex items-center gap-3 text-xs">
            <span className="text-[#B84A2C] font-medium tabular-nums">
              {metrics.pendingOrders} pending
            </span>
            <span aria-hidden="true" className="text-[#E5DBD0]">·</span>
            <span className="text-[#2E7D5B] font-medium tabular-nums">
              {metrics.completedOrders} served/done
            </span>
          </div>
        </div>

        <div className="bg-[#FFFDF9] border border-[#E5DBD0] rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-[#6E5A4F]">
            <span>Average Order Value</span>
            <Utensils className="w-4 h-4 text-[#2E7D5B]" />
          </div>
          <p className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#231712] tabular-nums">
            {formatNaira(metrics.avgOrderValue, settings.currencySymbol)}
          </p>
          <p className="mt-1.5 text-xs text-[#6E5A4F]">
            Across dine-in, takeaway &amp; delivery
          </p>
        </div>

        <div className="bg-[#FFFDF9] border border-[#E5DBD0] rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-[#6E5A4F]">
            <span>Active Tables</span>
            <LayoutGrid className="w-4 h-4 text-[#B84A2C]" />
          </div>
          <p className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#231712] tabular-nums">
            {metrics.occupiedTables}{' '}
            <span className="text-base font-sans font-normal text-[#6E5A4F]">
              / {metrics.totalTables}
            </span>
          </p>
          <p className="mt-1.5 text-xs text-[#6E5A4F] tabular-nums">
            {tableSummary.counts.Reserved} reserved · {tableSummary.counts.Available} open now
          </p>
        </div>
      </div>

      {/* Pending / Completed Quick Operations Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          onClick={() => setActivePage('kitchen')}
          className="flex items-center justify-between p-4 bg-[#231712] text-white rounded-xl hover:bg-[#32221B] transition-colors text-left cursor-pointer"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-lg bg-[#B84A2C] flex items-center justify-center shrink-0">
              <ChefHat className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-[#E5DBD0]">Kitchen Queue</p>
              <p className="text-base font-semibold tabular-nums">
                {metrics.pendingOrders} active tickets in kitchen
              </p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-[#E5DBD0] shrink-0" />
        </button>

        <button
          onClick={() => setActivePage('orders')}
          className="flex items-center justify-between p-4 bg-[#FFFDF9] border border-[#E5DBD0] rounded-xl hover:border-[#B84A2C] transition-colors text-left cursor-pointer"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-lg bg-[#EAF4EE] text-[#2E7D5B] flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-[#6E5A4F]">Completed &amp; Served</p>
              <p className="text-base font-semibold text-[#231712] tabular-nums">
                {metrics.completedOrders} orders fulfilled today
              </p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-[#6E5A4F] shrink-0" />
        </button>

        <button
          onClick={onOpenNewOrder}
          className="flex items-center justify-between p-4 bg-[#FAF0E6] border border-[#E5C9B3] rounded-xl hover:border-[#B84A2C] transition-colors text-left cursor-pointer"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-lg bg-[#D97736] text-white flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-[#6E5A4F]">Quick Counter</p>
              <p className="text-base font-semibold text-[#231712]">Start new table or takeaway order</p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-[#B84A2C] shrink-0" />
        </button>
      </div>

      {/* Main Analytics Grid: Sales Trends + Table Occupancy */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sales Trend Chart */}
        <div className="lg:col-span-8 bg-[#FFFDF9] border border-[#E5DBD0] rounded-xl p-5 flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#231712]">
                Hourly Sales Trends
              </h2>
              <p className="text-xs text-[#6E5A4F]">
                Service volume from lunch opening through evening dinner rush
              </p>
            </div>
            <button
              onClick={() => setActivePage('reports')}
              className="text-xs font-semibold text-[#B84A2C] hover:underline whitespace-nowrap cursor-pointer"
            >
              View full reports
            </button>
          </div>

          <div className="relative h-60 flex items-end gap-2 sm:gap-3 pt-6 pb-2 border-b border-[#E5DBD0]">
            {salesTrendData.map((point, idx) => {
              const heightPct = Math.max(12, Math.round((point.sales / maxHourlySale) * 100));
              const isLatest = idx === salesTrendData.length - 1;
              const isHovered = hoveredHour === idx;

              return (
                <div
                  key={point.hour}
                  onMouseEnter={() => setHoveredHour(idx)}
                  onMouseLeave={() => setHoveredHour(null)}
                  className="flex-1 flex flex-col items-center h-full justify-end group relative cursor-pointer"
                >
                  {isHovered && (
                    <div className="absolute -top-2 z-10 bg-[#231712] text-white text-[11px] px-2.5 py-1.5 rounded-lg shadow-md whitespace-nowrap pointer-events-none">
                      <p className="font-mono font-semibold tabular-nums">
                        {formatNaira(point.sales, settings.currencySymbol)}
                      </p>
                      <p className="text-[#E5DBD0] tabular-nums">{point.orders} orders</p>
                    </div>
                  )}
                  <div className="w-full flex-1 flex items-end">
                    <div
                      style={{ height: `${heightPct}%` }}
                      className={`w-full rounded-t-md transition-colors ${
                        isLatest
                          ? 'bg-[#B84A2C]'
                          : isHovered
                          ? 'bg-[#D97736]'
                          : 'bg-[#E7C6B0] hover:bg-[#D97736]'
                      }`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex items-center justify-between gap-2 sm:gap-3 pt-2.5">
            {salesTrendData.map((point) => (
              <span
                key={point.hour}
                className="flex-1 text-center text-[11px] font-mono text-[#6E5A4F] tabular-nums"
              >
                {point.hour}
              </span>
            ))}
          </div>
        </div>

        {/* Table Occupancy */}
        <div className="lg:col-span-4 bg-[#FFFDF9] border border-[#E5DBD0] rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-[#231712]">
                  Table Occupancy
                </h2>
                <p className="text-xs text-[#6E5A4F]">Live dining floor status</p>
              </div>
              <button
                onClick={() => setActivePage('tables')}
                className="text-xs font-semibold text-[#B84A2C] hover:underline cursor-pointer"
              >
                Floor plan
              </button>
            </div>

            {/* Segmented Proportion Bar */}
            <div className="h-3.5 w-full rounded-full overflow-hidden flex bg-[#F2EAE0] mb-4">
              <div
                style={{ width: `${(tableSummary.counts.Occupied / tables.length) * 100}%` }}
                className="bg-[#B84A2C]"
                title="Occupied"
              />
              <div
                style={{ width: `${(tableSummary.counts.Reserved / tables.length) * 100}%` }}
                className="bg-[#D97736]"
                title="Reserved"
              />
              <div
                style={{ width: `${(tableSummary.counts.Cleaning / tables.length) * 100}%` }}
                className="bg-[#9E8B7E]"
                title="Cleaning"
              />
              <div
                style={{ width: `${(tableSummary.counts.Available / tables.length) * 100}%` }}
                className="bg-[#2E7D5B]"
                title="Available"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs mb-5">
              <div className="p-2.5 rounded-lg bg-[#FAF6F0] flex items-center justify-between">
                <span className="text-[#6E5A4F]">Occupied</span>
                <span className="font-mono font-semibold text-[#B84A2C] tabular-nums">
                  {tableSummary.counts.Occupied}
                </span>
              </div>
              <div className="p-2.5 rounded-lg bg-[#FAF6F0] flex items-center justify-between">
                <span className="text-[#6E5A4F]">Available</span>
                <span className="font-mono font-semibold text-[#2E7D5B] tabular-nums">
                  {tableSummary.counts.Available}
                </span>
              </div>
              <div className="p-2.5 rounded-lg bg-[#FAF6F0] flex items-center justify-between">
                <span className="text-[#6E5A4F]">Reserved</span>
                <span className="font-mono font-semibold text-[#D97736] tabular-nums">
                  {tableSummary.counts.Reserved}
                </span>
              </div>
              <div className="p-2.5 rounded-lg bg-[#FAF6F0] flex items-center justify-between">
                <span className="text-[#6E5A4F]">Cleaning</span>
                <span className="font-mono font-semibold text-[#6E5A4F] tabular-nums">
                  {tableSummary.counts.Cleaning}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-2.5 border-t border-[#E5DBD0] pt-4">
            <p className="text-xs font-semibold text-[#231712]">By Dining Zone</p>
            {tableSummary.zones.map((z) => (
              <div key={z.zone} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-[#6E5A4F]">{z.zone}</span>
                  <span className="font-mono text-[#231712] tabular-nums">
                    {z.occupied}/{z.total} occupied
                  </span>
                </div>
                <div className="h-1.5 bg-[#F2EAE0] rounded-full overflow-hidden">
                  <div
                    style={{ width: `${(z.occupied / Math.max(1, z.total)) * 100}%` }}
                    className="h-full bg-[#B84A2C] rounded-full"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Grid: Popular Menu Items + Recent Orders */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Popular Menu Items */}
        <div className="lg:col-span-5 bg-[#FFFDF9] border border-[#E5DBD0] rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#231712]">
                Popular Menu Items
              </h2>
              <p className="text-xs text-[#6E5A4F]">Top performers by portions sold today</p>
            </div>
            <button
              onClick={() => setActivePage('menu')}
              className="text-xs font-semibold text-[#B84A2C] hover:underline cursor-pointer"
            >
              Full menu
            </button>
          </div>
          <div className="divide-y divide-[#E5DBD0]">
            {popularDishes.map((dish, idx) => (
              <div key={dish.id} className="py-3 first:pt-0 last:pb-0 flex items-center gap-3">
                <span className="w-5 text-xs font-mono font-semibold text-[#6E5A4F] tabular-nums">
                  0{idx + 1}
                </span>
                <DishImage
                  src={dish.image}
                  alt={dish.name}
                  className="w-12 h-12 rounded-lg shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-[#231712] truncate">{dish.name}</p>
                  <p className="text-xs text-[#6E5A4F]">
                    {dish.categoryName} · {formatNaira(dish.price, settings.currencySymbol)}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-mono font-semibold text-[#231712] tabular-nums">
                    {dish.soldToday} sold
                  </p>
                  <p className="text-xs font-mono text-[#6E5A4F] tabular-nums">
                    {formatNaira(dish.soldToday * dish.price, settings.currencySymbol)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Orders */}
        <div className="lg:col-span-7 bg-[#FFFDF9] border border-[#E5DBD0] rounded-xl p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#231712]">Recent Orders</h2>
              <p className="text-xs text-[#6E5A4F]">Live feed synced with POS and Kitchen Display</p>
            </div>
            <button
              onClick={() => setActivePage('orders')}
              className="text-xs font-semibold text-[#B84A2C] hover:underline cursor-pointer"
            >
              Manage all orders
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E5DBD0] text-[11px] font-semibold text-[#6E5A4F] uppercase tracking-wider">
                  <th className="pb-2.5 pr-3">Order</th>
                  <th className="pb-2.5 pr-3">Guest</th>
                  <th className="pb-2.5 pr-3">Table / Type</th>
                  <th className="pb-2.5 pr-3">Status</th>
                  <th className="pb-2.5 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5DBD0] text-sm">
                {orders.slice(0, 7).map((order) => (
                  <tr
                    key={order.id}
                    onClick={() => setActivePage('orders')}
                    className="hover:bg-[#FAF6F0] transition-colors cursor-pointer"
                  >
                    <td className="py-3 pr-3 font-mono font-semibold text-[#231712] tabular-nums whitespace-nowrap">
                      {order.orderNumber}
                    </td>
                    <td className="py-3 pr-3 text-[#231712] max-w-[160px] truncate">
                      {order.customerName}
                    </td>
                    <td className="py-3 pr-3 text-xs text-[#6E5A4F] whitespace-nowrap">
                      {order.tableNumber ? `Table ${order.tableNumber}` : order.type}
                    </td>
                    <td className="py-3 pr-3 whitespace-nowrap">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-md text-xs font-medium ${STATUS_STYLE[order.status]}`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="py-3 text-right font-mono font-semibold text-[#231712] tabular-nums whitespace-nowrap">
                      {formatNaira(order.totalAmount, settings.currencySymbol)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
