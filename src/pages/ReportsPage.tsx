import { useMemo, useState } from 'react';
import { AlertTriangle, Download } from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';
import { formatNaira, MONTHLY_REVENUE_SERIES } from '../data/seedData';

const PERIOD_METRICS = {
  Today: {
    dailySeries: [
      { label: '09–12', revenue: 140900, orders: 11 },
      { label: '12–15', revenue: 357400, orders: 26 },
      { label: '15–18', revenue: 255400, orders: 19 },
      { label: '18–21', revenue: 398200, orders: 28 },
      { label: '21–23', revenue: 164000, orders: 11 },
    ],
  },
  'This Week': {
    dailySeries: [
      { label: 'Mon', revenue: 482000, orders: 36 },
      { label: 'Tue', revenue: 515000, orders: 39 },
      { label: 'Wed', revenue: 610000, orders: 45 },
      { label: 'Thu', revenue: 695000, orders: 51 },
      { label: 'Fri', revenue: 942000, orders: 68 },
      { label: 'Sat', revenue: 1180000, orders: 84 },
      { label: 'Sun', revenue: 890000, orders: 63 },
    ],
  },
  'This Month': {
    dailySeries: MONTHLY_REVENUE_SERIES,
  },
};

export function ReportsPage() {
  const { orders, menuItems, staff, inventory, settings, showToast } = useRestaurant();
  const [period, setPeriod] = useState<'Today' | 'This Week' | 'This Month'>('Today');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const liveSessionRevenue = useMemo(
    () => orders.reduce((s, o) => s + o.totalAmount, 0),
    [orders]
  );

  const summary = useMemo(() => {
    if (period === 'Today') {
      const totalOrders = orders.length;
      const revenue = liveSessionRevenue;
      const aov = totalOrders > 0 ? Math.round(revenue / totalOrders) : 0;
      return { revenue, totalOrders, aov, subtitle: 'Live current session figures' };
    }
    if (period === 'This Week') {
      const baseRev = 4950000 + liveSessionRevenue;
      const totalOrders = 376 + orders.length;
      return {
        revenue: baseRev,
        totalOrders,
        aov: Math.round(baseRev / totalOrders),
        subtitle: 'Mon–Sun rolling service total',
      };
    }
    const monthRev = 16080000 + liveSessionRevenue;
    const totalOrders = 1154 + orders.length;
    return {
      revenue: monthRev,
      totalOrders,
      aov: Math.round(monthRev / totalOrders),
      subtitle: 'December 2026 month-to-date',
    };
  }, [period, orders.length, liveSessionRevenue]);

  const chartSeries = useMemo(() => {
    const base = PERIOD_METRICS[period].dailySeries;
    if (period === 'Today') {
      return base.map((b, i) =>
        i === 3
          ? { ...b, revenue: Math.max(b.revenue, liveSessionRevenue), orders: orders.length + 14 }
          : b
      );
    }
    return base;
  }, [period, liveSessionRevenue, orders.length]);

  const maxChartRev = Math.max(...chartSeries.map((c) => c.revenue), 1);

  const categoryBreakdown = useMemo(() => {
    const totals: Record<string, { revenue: number; units: number }> = {};
    menuItems.forEach((item) => {
      if (!totals[item.categoryName]) totals[item.categoryName] = { revenue: 0, units: 0 };
      totals[item.categoryName].revenue += item.soldToday * item.price;
      totals[item.categoryName].units += item.soldToday;
    });
    const entries = Object.entries(totals).map(([name, val]) => ({ name, ...val }));
    const grandTotal = entries.reduce((s, e) => s + e.revenue, 0) || 1;
    return entries
      .sort((a, b) => b.revenue - a.revenue)
      .map((e) => ({ ...e, share: Math.round((e.revenue / grandTotal) * 100) }));
  }, [menuItems]);

  const bestSellingDishes = useMemo(
    () => [...menuItems].sort((a, b) => b.soldToday - a.soldToday).slice(0, 6),
    [menuItems]
  );

  const orderingPeriods = [
    { label: 'Lunch Service (12 PM – 3 PM)', orders: 34, share: 32 },
    { label: 'Afternoon Lounge (3 PM – 6 PM)', orders: 19, share: 18 },
    { label: 'Dinner Peak (6 PM – 9 PM)', orders: 41 + Math.max(0, orders.length - 10), share: 39 },
    { label: 'Late Grill & Bar (9 PM – 11 PM)', orders: 12, share: 11 },
  ];

  const lowStockAlerts = useMemo(
    () => inventory.filter((i) => i.quantity <= i.minStock),
    [inventory]
  );

  const handleExportCsv = () => {
    const rows = [
      ['Dish', 'Category', 'Units Sold Today', 'Price (NGN)', 'Revenue (NGN)'],
      ...bestSellingDishes.map((d) => [
        d.name,
        d.categoryName,
        String(d.soldToday),
        String(d.price),
        String(d.soldToday * d.price),
      ]),
    ];
    const csvContent = rows.map((r) => r.map((c) => `"${c}"`).join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `fooddesk-report-${period.toLowerCase().replace(/\s+/g, '-')}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('Report exported', 'Downloaded CSV summary for best-selling dishes.');
  };

  return (
    <div className="space-y-6">
      {/* Period Selector & Export */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-1.5 p-1 bg-[#F2EAE0] rounded-xl w-fit">
          {(['Today', 'This Week', 'This Month'] as const).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                period === p
                  ? 'bg-[#FFFDF9] text-[#231712] shadow-xs'
                  : 'text-[#6E5A4F] hover:text-[#231712]'
              }`}
            >
              {p}
            </button>
          ))}
        </div>

        <button
          onClick={handleExportCsv}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#231712] hover:bg-[#3A2820] text-white text-sm font-medium rounded-lg transition-colors w-fit cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Export CSV Report</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#FFFDF9] border border-[#E5DBD0] rounded-xl p-5">
          <p className="text-xs text-[#6E5A4F]">{period} Revenue</p>
          <p className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#B84A2C] tabular-nums">
            {formatNaira(summary.revenue, settings.currencySymbol)}
          </p>
          <p className="mt-1 text-xs text-[#6E5A4F]">{summary.subtitle}</p>
        </div>

        <div className="bg-[#FFFDF9] border border-[#E5DBD0] rounded-xl p-5">
          <p className="text-xs text-[#6E5A4F]">Number of Orders</p>
          <p className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#231712] tabular-nums">
            {summary.totalOrders}
          </p>
          <p className="mt-1 text-xs text-[#2E7D5B] font-medium">
            {orders.filter((o) => o.status === 'Completed').length} completed in current shift
          </p>
        </div>

        <div className="bg-[#FFFDF9] border border-[#E5DBD0] rounded-xl p-5">
          <p className="text-xs text-[#6E5A4F]">Average Order Value</p>
          <p className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#231712] tabular-nums">
            {formatNaira(summary.aov, settings.currencySymbol)}
          </p>
          <p className="mt-1 text-xs text-[#6E5A4F]">Net inclusive of VAT &amp; service</p>
        </div>

        <div className="bg-[#FFFDF9] border border-[#E5DBD0] rounded-xl p-5">
          <p className="text-xs text-[#6E5A4F]">Inventory Alerts</p>
          <p className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#D97736] tabular-nums">
            {lowStockAlerts.length}
          </p>
          <p className="mt-1 text-xs text-[#6E5A4F]">Ingredients below minimum stock</p>
        </div>
      </div>

      {/* Revenue Chart + Sales by Category */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-[#FFFDF9] border border-[#E5DBD0] rounded-xl p-5">
          <div className="mb-5">
            <h2 className="font-display text-lg font-semibold text-[#231712]">
              {period === 'This Month' ? '6-Month Revenue Trajectory' : `${period} Revenue Breakdown`}
            </h2>
            <p className="text-xs text-[#6E5A4F]">
              Hover bars for exact Naira revenue and ticket counts
            </p>
          </div>

          <div className="relative h-56 flex items-end gap-3 pt-6 pb-2 border-b border-[#E5DBD0]">
            {chartSeries.map((pt, idx) => {
              const pct = Math.max(12, Math.round((pt.revenue / maxChartRev) * 100));
              return (
                <div
                  key={pt.label}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  className="flex-1 h-full flex flex-col justify-end items-center relative cursor-pointer"
                >
                  {hoveredIdx === idx && (
                    <div className="absolute -top-2 z-10 bg-[#231712] text-white text-[11px] px-2.5 py-1.5 rounded-lg shadow-md whitespace-nowrap pointer-events-none">
                      <p className="font-mono font-semibold tabular-nums">
                        {formatNaira(pt.revenue, settings.currencySymbol)}
                      </p>
                      <p className="text-[#E5DBD0] tabular-nums">{pt.orders} orders</p>
                    </div>
                  )}
                  <div
                    style={{ height: `${pct}%` }}
                    className={`w-full rounded-t-md transition-colors ${
                      hoveredIdx === idx ? 'bg-[#B84A2C]' : 'bg-[#D97736]'
                    }`}
                  />
                </div>
              );
            })}
          </div>
          <div className="flex items-center justify-between gap-3 pt-2.5">
            {chartSeries.map((pt) => (
              <span
                key={pt.label}
                className="flex-1 text-center text-[11px] font-mono text-[#6E5A4F] tabular-nums"
              >
                {pt.label}
              </span>
            ))}
          </div>
        </div>

        {/* Sales by Category */}
        <div className="lg:col-span-5 bg-[#FFFDF9] border border-[#E5DBD0] rounded-xl p-5">
          <h2 className="font-display text-lg font-semibold text-[#231712]">Sales by Category</h2>
          <p className="text-xs text-[#6E5A4F] mb-4">Share of daily menu revenue</p>

          <div className="space-y-3.5">
            {categoryBreakdown.map((cat) => (
              <div key={cat.name} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#231712]">{cat.name}</span>
                  <span className="font-mono text-[#6E5A4F] tabular-nums">
                    {formatNaira(cat.revenue, settings.currencySymbol)} ({cat.share}%)
                  </span>
                </div>
                <div className="h-2.5 bg-[#F2EAE0] rounded-full overflow-hidden">
                  <div
                    style={{ width: `${cat.share}%` }}
                    className="h-full bg-[#B84A2C] rounded-full"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Best-Selling Dishes + Ordering Periods & Staff Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-[#FFFDF9] border border-[#E5DBD0] rounded-xl p-5">
          <h2 className="font-display text-lg font-semibold text-[#231712] mb-1">
            Best-Selling Dishes
          </h2>
          <p className="text-xs text-[#6E5A4F] mb-4">Live portion leaderboard</p>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#E5DBD0] text-[11px] font-semibold text-[#6E5A4F] uppercase">
                  <th className="py-2 pr-3">Dish</th>
                  <th className="py-2 pr-3 text-right">Sold</th>
                  <th className="py-2 text-right">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5DBD0]">
                {bestSellingDishes.map((d) => (
                  <tr key={d.id}>
                    <td className="py-2.5 pr-3">
                      <p className="font-medium text-[#231712]">{d.name}</p>
                      <p className="text-xs text-[#6E5A4F]">{d.categoryName}</p>
                    </td>
                    <td className="py-2.5 pr-3 text-right font-mono font-semibold tabular-nums">
                      {d.soldToday}
                    </td>
                    <td className="py-2.5 text-right font-mono font-semibold text-[#B84A2C] tabular-nums">
                      {formatNaira(d.soldToday * d.price, settings.currencySymbol)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-6 space-y-6">
          {/* Popular Ordering Periods */}
          <div className="bg-[#FFFDF9] border border-[#E5DBD0] rounded-xl p-5">
            <h2 className="font-display text-lg font-semibold text-[#231712] mb-1">
              Popular Ordering Periods
            </h2>
            <p className="text-xs text-[#6E5A4F] mb-4">Peak kitchen &amp; floor windows</p>
            <div className="space-y-3">
              {orderingPeriods.map((p) => (
                <div key={p.label} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-[#231712] font-medium">{p.label}</span>
                    <span className="font-mono text-[#6E5A4F] tabular-nums">
                      {p.orders} orders · {p.share}%
                    </span>
                  </div>
                  <div className="h-2 bg-[#F2EAE0] rounded-full overflow-hidden">
                    <div
                      style={{ width: `${p.share}%` }}
                      className="h-full bg-[#2E7D5B] rounded-full"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Staff Performance & Inventory Alerts */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-[#FFFDF9] border border-[#E5DBD0] rounded-xl p-4">
              <h3 className="font-display text-base font-semibold text-[#231712] mb-3">
                Top Staff Activity
              </h3>
              <div className="space-y-2.5 text-xs">
                {[...staff]
                  .sort((a, b) => b.ordersHandled - a.ordersHandled)
                  .slice(0, 4)
                  .map((s) => (
                    <div key={s.id} className="flex items-center justify-between">
                      <span className="font-medium text-[#231712] truncate pr-2">{s.name}</span>
                      <span className="font-mono font-semibold text-[#B84A2C] tabular-nums shrink-0">
                        {s.ordersHandled} tickets
                      </span>
                    </div>
                  ))}
              </div>
            </div>

            <div className="bg-[#FFFDF9] border border-[#E5DBD0] rounded-xl p-4">
              <h3 className="font-display text-base font-semibold text-[#231712] mb-3 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-[#B84A2C]" />
                Stock Alerts
              </h3>
              <div className="space-y-2 text-xs">
                {lowStockAlerts.slice(0, 4).map((i) => (
                  <div key={i.id} className="flex items-center justify-between">
                    <span className="text-[#231712] truncate pr-2">{i.name}</span>
                    <span className="font-mono font-semibold text-[#B84A2C] tabular-nums shrink-0">
                      {i.quantity}/{i.minStock} {i.unit}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
