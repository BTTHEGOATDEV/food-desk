import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChefHat,
  Clock,
  Flame,
  Utensils,
} from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';
import { Order, OrderStatus, OrderType } from '../types/restaurant';

function formatElapsed(createdAt: string, nowMs: number): { label: string; minutes: number } {
  const diffSec = Math.max(0, Math.floor((nowMs - new Date(createdAt).getTime()) / 1000));
  const mins = Math.floor(diffSec / 60);
  const secs = diffSec % 60;
  return {
    label: `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`,
    minutes: mins,
  };
}

export function KitchenDisplayPage() {
  const { orders, updateOrderStatus } = useRestaurant();
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [typeFilter, setTypeFilter] = useState<'All' | OrderType>('All');
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const interval = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => typeFilter === 'All' || o.type === typeFilter);
  }, [orders, typeFilter]);

  const newOrders = useMemo(
    () => filteredOrders.filter((o) => o.status === 'New'),
    [filteredOrders]
  );
  const preparingOrders = useMemo(
    () => filteredOrders.filter((o) => o.status === 'Preparing'),
    [filteredOrders]
  );
  const readyOrders = useMemo(
    () => filteredOrders.filter((o) => o.status === 'Ready'),
    [filteredOrders]
  );

  const toggleItemCheck = (orderId: string, menuItemId: string) => {
    const key = `${orderId}:${menuItemId}`;
    setCheckedItems((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const renderTicketCard = (order: Order, columnStatus: 'New' | 'Preparing' | 'Ready') => {
    const elapsed = formatElapsed(order.createdAt, nowMs);
    const timerColor =
      elapsed.minutes >= 20
        ? 'bg-[#B84A2C] text-white'
        : elapsed.minutes >= 12
        ? 'bg-[#D97736] text-white'
        : 'bg-[#2E7D5B] text-white';

    return (
      <article
        key={order.id}
        className="bg-[#FFFDF9] border border-[#E5DBD0] rounded-xl shadow-md overflow-hidden flex flex-col"
      >
        {/* Ticket Header */}
        <div className="px-4 py-3 bg-[#FAF6F0] border-b border-[#E5DBD0] flex items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xl font-bold text-[#231712] tabular-nums">
                {order.orderNumber}
              </span>
              <span className="text-xs font-semibold text-[#6E5A4F]">
                · {order.tableNumber ? `Table ${order.tableNumber}` : order.type}
              </span>
            </div>
            <p className="text-xs text-[#6E5A4F] mt-0.5 truncate">
              {order.customerName}
              {order.waiterName ? ` · ${order.waiterName.split(' ')[0]}` : ''}
            </p>
          </div>
          <div
            className={`px-2.5 py-1 rounded-lg font-mono text-sm font-bold tabular-nums flex items-center gap-1.5 shrink-0 ${timerColor}`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>{elapsed.label}</span>
          </div>
        </div>

        {/* Ordered Items */}
        <div className="p-4 space-y-2.5 flex-1">
          {order.items.map((item) => {
            const key = `${order.id}:${item.menuItemId}`;
            const isChecked = !!checkedItems[key];
            return (
              <button
                key={item.menuItemId}
                type="button"
                onClick={() => toggleItemCheck(order.id, item.menuItemId)}
                className={`w-full text-left flex items-start gap-3 p-2 rounded-lg transition-colors cursor-pointer ${
                  isChecked ? 'bg-[#EAF4EE]/70 opacity-65' : 'hover:bg-[#FAF6F0]'
                }`}
              >
                <span className="min-w-[2.25rem] h-8 px-2 rounded-md bg-[#231712] text-white font-mono text-base font-bold flex items-center justify-center tabular-nums shrink-0">
                  {item.quantity}×
                </span>
                <span
                  className={`text-base font-semibold leading-snug pt-0.5 ${
                    isChecked ? 'line-through text-[#6E5A4F]' : 'text-[#231712]'
                  }`}
                >
                  {item.name}
                </span>
              </button>
            );
          })}

          {order.specialInstructions && (
            <div className="mt-3 p-3 rounded-lg bg-[#FEF3E6] border border-[#F3D5B5]">
              <p className="text-xs font-bold uppercase tracking-wide text-[#9A4A12]">
                Kitchen Note
              </p>
              <p className="text-sm font-medium text-[#231712] mt-0.5 leading-snug">
                {order.specialInstructions}
              </p>
            </div>
          )}
        </div>

        {/* Tactile Kitchen Action Buttons */}
        <div className="p-3 bg-[#FAF6F0] border-t border-[#E5DBD0] flex items-center gap-2">
          {columnStatus === 'New' && (
            <button
              onClick={() => updateOrderStatus(order.id, 'Preparing')}
              className="w-full py-3 px-4 rounded-lg bg-[#D97736] hover:bg-[#C06427] text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Flame className="w-4 h-4" />
              <span>Start Preparing</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}

          {columnStatus === 'Preparing' && (
            <>
              <button
                onClick={() => updateOrderStatus(order.id, 'New')}
                className="py-3 px-3 rounded-lg bg-[#FFFDF9] border border-[#E5DBD0] text-[#6E5A4F] hover:text-[#231712] transition-colors cursor-pointer"
                title="Move back to New"
                aria-label="Move back to New"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => updateOrderStatus(order.id, 'Ready')}
                className="flex-1 py-3 px-4 rounded-lg bg-[#2E7D5B] hover:bg-[#236348] text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Mark Ready</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </>
          )}

          {columnStatus === 'Ready' && (
            <>
              <button
                onClick={() => updateOrderStatus(order.id, 'Preparing')}
                className="py-3 px-3 rounded-lg bg-[#FFFDF9] border border-[#E5DBD0] text-[#6E5A4F] hover:text-[#231712] transition-colors cursor-pointer"
                title="Move back to Preparing"
                aria-label="Move back to Preparing"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => updateOrderStatus(order.id, 'Served')}
                className="flex-1 py-3 px-3 rounded-lg bg-[#231712] hover:bg-[#3A2820] text-white text-sm font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Utensils className="w-4 h-4" />
                <span>Serve</span>
              </button>
              <button
                onClick={() => updateOrderStatus(order.id, 'Completed')}
                className="py-3 px-3 rounded-lg bg-[#2E7D5B] hover:bg-[#236348] text-white text-sm font-bold transition-colors cursor-pointer"
              >
                Complete
              </button>
            </>
          )}
        </div>
      </article>
    );
  };

  const columns: {
    title: string;
    subtitle: string;
    status: 'New' | 'Preparing' | 'Ready';
    items: Order[];
    accentHeader: string;
  }[] = [
    {
      title: 'New Orders',
      subtitle: 'Awaiting station firing',
      status: 'New',
      items: newOrders,
      accentHeader: 'bg-[#B84A2C] text-white',
    },
    {
      title: 'Preparing',
      subtitle: 'Active on hearth & grill',
      status: 'Preparing',
      items: preparingOrders,
      accentHeader: 'bg-[#D97736] text-white',
    },
    {
      title: 'Ready for Pickup',
      subtitle: 'At the pass for runners',
      status: 'Ready',
      items: readyOrders,
      accentHeader: 'bg-[#2E7D5B] text-white',
    },
  ];

  return (
    <div className="space-y-4">
      {/* Dark Kitchen Pass Command Bar */}
      <div className="bg-[#1F1713] text-[#FAF6F0] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-[#3B2C25]">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-[#B84A2C] text-white flex items-center justify-center shrink-0">
            <ChefHat className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-display text-xl font-bold text-white">Live Kitchen Pass</h2>
            <p className="text-xs text-[#C7B8AC]">
              Tap any dish line to check off while plating · Timers update live every second
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 bg-[#2D221D] rounded-lg">
            {(['All', 'Dine-in', 'Takeaway', 'Delivery'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTypeFilter(t)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  typeFilter === t
                    ? 'bg-[#B84A2C] text-white'
                    : 'text-[#C7B8AC] hover:text-white'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 3-Column High-Contrast Kitchen Screen */}
      <div className="bg-[#1F1713] rounded-2xl p-3 sm:p-4 border border-[#3B2C25]">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">
          {columns.map((col) => (
            <section
              key={col.status}
              className="bg-[#291F1A] rounded-xl border border-[#3B2C25] overflow-hidden flex flex-col min-h-[420px]"
            >
              <div className={`px-4 py-3.5 flex items-center justify-between ${col.accentHeader}`}>
                <div>
                  <h3 className="font-display text-lg font-bold leading-tight">{col.title}</h3>
                  <p className="text-xs opacity-90">{col.subtitle}</p>
                </div>
                <span className="w-9 h-9 rounded-lg bg-black/20 font-mono text-lg font-bold flex items-center justify-center tabular-nums">
                  {col.items.length}
                </span>
              </div>

              <div className="p-3 space-y-3 flex-1">
                {col.items.length === 0 ? (
                  <div className="py-16 text-center text-[#9E8B7E] text-sm">
                    No tickets in {col.title.toLowerCase()}
                  </div>
                ) : (
                  col.items.map((order) => renderTicketCard(order, col.status))
                )}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
