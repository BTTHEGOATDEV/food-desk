import { useMemo, useState } from 'react';
import {
  Check,
  ChefHat,
  Clock,
  Edit3,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';
import { formatNaira } from '../data/seedData';
import { Order, OrderStatus } from '../types/restaurant';

interface OrdersPageProps {
  onOpenNewOrder: () => void;
  onEditOrder: (order: Order) => void;
}

const ORDER_STATUSES: OrderStatus[] = ['New', 'Preparing', 'Ready', 'Served', 'Completed'];

const STATUS_BADGE: Record<OrderStatus, string> = {
  New: 'text-[#B84A2C] bg-[#FCECE8]',
  Preparing: 'text-[#B45309] bg-[#FEF3E6]',
  Ready: 'text-[#1E6F50] bg-[#E8F4EE]',
  Served: 'text-[#4A372E] bg-[#F2EAE0]',
  Completed: 'text-[#2E7D5B] bg-[#EAF4EE]',
};

export function OrdersPage({ onOpenNewOrder, onEditOrder }: OrdersPageProps) {
  const { orders, settings, updateOrderStatus, deleteOrder, requestConfirm } = useRestaurant();
  const [statusFilter, setStatusFilter] = useState<'All' | OrderStatus>('All');
  const [search, setSearch] = useState('');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(orders[0]?.id || null);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesStatus = statusFilter === 'All' || order.status === statusFilter;
      const q = search.trim().toLowerCase();
      const matchesQuery =
        !q ||
        order.orderNumber.toLowerCase().includes(q) ||
        order.customerName.toLowerCase().includes(q) ||
        (order.tableNumber || '').toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [orders, statusFilter, search]);

  const activeOrder = useMemo(
    () => orders.find((o) => o.id === selectedOrderId) || filteredOrders[0] || null,
    [orders, selectedOrderId, filteredOrders]
  );

  const formatTime = (iso: string) =>
    new Date(iso).toLocaleTimeString('en-NG', { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-1.5 p-1 bg-[#F2EAE0] rounded-xl overflow-x-auto">
          {(['All', ...ORDER_STATUSES] as const).map((status) => {
            const count =
              status === 'All'
                ? orders.length
                : orders.filter((o) => o.status === status).length;
            return (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  statusFilter === status
                    ? 'bg-[#FFFDF9] text-[#231712] shadow-xs'
                    : 'text-[#6E5A4F] hover:text-[#231712]'
                }`}
              >
                {status} <span className="font-mono opacity-75 ml-1">{count}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-[#6E5A4F] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search order #, guest, table..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-[#FFFDF9] border border-[#E5DBD0] rounded-lg focus:outline-none focus:border-[#B84A2C]"
            />
          </div>
          <button
            onClick={onOpenNewOrder}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#B84A2C] hover:bg-[#9E3D22] text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create Order</span>
          </button>
        </div>
      </div>

      {/* Master-Detail Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Orders List */}
        <div className="lg:col-span-7 bg-[#FFFDF9] border border-[#E5DBD0] rounded-xl overflow-hidden">
          {filteredOrders.length === 0 ? (
            <div className="p-10 text-center">
              <p className="font-display text-lg font-semibold text-[#231712]">No matching orders</p>
              <p className="text-sm text-[#6E5A4F] mt-1">
                Adjust your status filter or create a new restaurant ticket.
              </p>
              <button
                onClick={onOpenNewOrder}
                className="mt-4 px-4 py-2 bg-[#B84A2C] text-white text-sm font-medium rounded-lg hover:bg-[#9E3D22]"
              >
                New Order
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#FAF6F0] border-b border-[#E5DBD0] text-[11px] font-semibold text-[#6E5A4F] uppercase tracking-wider">
                    <th className="py-3 px-4">Order #</th>
                    <th className="py-3 px-3">Guest &amp; Table</th>
                    <th className="py-3 px-3">Items</th>
                    <th className="py-3 px-3">Time</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-4 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5DBD0] text-sm">
                  {filteredOrders.map((order) => {
                    const isSelected = activeOrder?.id === order.id;
                    const itemCount = order.items.reduce((s, i) => s + i.quantity, 0);
                    return (
                      <tr
                        key={order.id}
                        onClick={() => setSelectedOrderId(order.id)}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? 'bg-[#FAF0E6]' : 'hover:bg-[#FAF6F0]'
                        }`}
                      >
                        <td className="py-3.5 px-4 font-mono font-semibold text-[#231712] tabular-nums whitespace-nowrap">
                          {order.orderNumber}
                        </td>
                        <td className="py-3.5 px-3">
                          <p className="font-medium text-[#231712] truncate max-w-[160px]">
                            {order.customerName}
                          </p>
                          <p className="text-xs text-[#6E5A4F]">
                            {order.tableNumber ? `Table ${order.tableNumber}` : order.type}
                          </p>
                        </td>
                        <td className="py-3.5 px-3 text-xs font-mono text-[#6E5A4F] tabular-nums">
                          {itemCount} {itemCount === 1 ? 'dish' : 'dishes'}
                        </td>
                        <td className="py-3.5 px-3 text-xs font-mono text-[#6E5A4F] tabular-nums whitespace-nowrap">
                          {formatTime(order.createdAt)}
                        </td>
                        <td className="py-3.5 px-3 whitespace-nowrap">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-md text-xs font-medium ${STATUS_BADGE[order.status]}`}
                          >
                            {order.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono font-semibold text-[#231712] tabular-nums whitespace-nowrap">
                          {formatNaira(order.totalAmount, settings.currencySymbol)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Order Detail Inspector */}
        <div className="lg:col-span-5 bg-[#FFFDF9] border border-[#E5DBD0] rounded-xl overflow-hidden">
          {!activeOrder ? (
            <div className="p-8 text-center text-sm text-[#6E5A4F]">
              Select an order from the list to inspect items, adjust discounts, or update status.
            </div>
          ) : (
            <div>
              <div className="p-5 border-b border-[#E5DBD0] bg-[#FAF6F0] flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2.5">
                    <h2 className="font-display text-xl font-bold text-[#231712] font-mono tabular-nums">
                      {activeOrder.orderNumber}
                    </h2>
                    <span
                      className={`px-2.5 py-0.5 rounded-md text-xs font-semibold ${STATUS_BADGE[activeOrder.status]}`}
                    >
                      {activeOrder.status}
                    </span>
                  </div>
                  <p className="text-xs text-[#6E5A4F] mt-1">
                    {activeOrder.customerName} ·{' '}
                    {activeOrder.tableNumber ? `Table ${activeOrder.tableNumber}` : activeOrder.type}{' '}
                    · <Clock className="w-3 h-3 inline mr-0.5" />
                    {formatTime(activeOrder.createdAt)}
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => onEditOrder(activeOrder)}
                    className="p-2 rounded-lg bg-[#FFFDF9] border border-[#E5DBD0] text-[#231712] hover:bg-[#F2EAE0] transition-colors cursor-pointer"
                    title="Edit items or discount"
                    aria-label="Edit order"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() =>
                      requestConfirm({
                        title: `Delete Order ${activeOrder.orderNumber}?`,
                        message:
                          'This removes the ticket from active service and releases any assigned table.',
                        confirmLabel: 'Delete Order',
                        destructive: true,
                        onConfirm: () => deleteOrder(activeOrder.id),
                      })
                    }
                    className="p-2 rounded-lg bg-[#FFFDF9] border border-[#E5DBD0] text-[#B84A2C] hover:bg-[#FCECE8] transition-colors cursor-pointer"
                    title="Delete order"
                    aria-label="Delete order"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Status Progression Controls */}
              <div className="p-4 border-b border-[#E5DBD0]">
                <p className="text-xs font-semibold text-[#6E5A4F] mb-2.5">Update Order Status</p>
                <div className="grid grid-cols-5 gap-1.5">
                  {ORDER_STATUSES.map((st) => {
                    const isCurrent = activeOrder.status === st;
                    return (
                      <button
                        key={st}
                        onClick={() => updateOrderStatus(activeOrder.id, st)}
                        className={`py-2 px-1 text-[11px] font-semibold rounded-lg border transition-colors cursor-pointer flex items-center justify-center gap-1 ${
                          isCurrent
                            ? st === 'Completed'
                              ? 'bg-[#2E7D5B] text-white border-[#2E7D5B]'
                              : 'bg-[#B84A2C] text-white border-[#B84A2C]'
                            : 'bg-[#FAF6F0] text-[#231712] border-[#E5DBD0] hover:bg-[#F2EAE0]'
                        }`}
                      >
                        {isCurrent && <Check className="w-3 h-3 shrink-0" />}
                        <span className="truncate">{st}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Line Items */}
              <div className="p-5 space-y-4">
                <div className="divide-y divide-[#E5DBD0]">
                  {activeOrder.items.map((item) => (
                    <div key={item.menuItemId} className="py-2.5 first:pt-0 last:pb-0 flex justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#231712]">
                          <span className="font-mono font-semibold text-[#B84A2C] mr-2 tabular-nums">
                            {item.quantity}×
                          </span>
                          {item.name}
                        </p>
                        <p className="text-xs font-mono text-[#6E5A4F] tabular-nums ml-6">
                          {formatNaira(item.price, settings.currencySymbol)} unit price
                        </p>
                      </div>
                      <span className="text-sm font-mono font-semibold text-[#231712] tabular-nums shrink-0">
                        {formatNaira(item.price * item.quantity, settings.currencySymbol)}
                      </span>
                    </div>
                  ))}
                </div>

                {activeOrder.specialInstructions && (
                  <div className="p-3 rounded-lg bg-[#FEF3E6] border border-[#F3D5B5]">
                    <p className="text-xs font-semibold text-[#9A4A12] flex items-center gap-1.5">
                      <ChefHat className="w-3.5 h-3.5" />
                      Special Kitchen Instructions
                    </p>
                    <p className="text-sm text-[#231712] mt-1">{activeOrder.specialInstructions}</p>
                  </div>
                )}

                {/* Receipt Calculation */}
                <div className="pt-3 border-t border-[#E5DBD0] space-y-1.5 text-sm">
                  <div className="flex justify-between text-[#6E5A4F]">
                    <span>Subtotal</span>
                    <span className="font-mono tabular-nums">
                      {formatNaira(activeOrder.subtotal, settings.currencySymbol)}
                    </span>
                  </div>
                  {activeOrder.discountAmount > 0 && (
                    <div className="flex justify-between text-[#2E7D5B]">
                      <span>
                        Discount (
                        {activeOrder.discountType === 'percent'
                          ? `${activeOrder.discountValue}%`
                          : 'Fixed'}
                        )
                      </span>
                      <span className="font-mono tabular-nums">
                        -{formatNaira(activeOrder.discountAmount, settings.currencySymbol)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#6E5A4F] text-xs">
                    <span>VAT ({settings.vatRate}%)</span>
                    <span className="font-mono tabular-nums">
                      {formatNaira(activeOrder.taxAmount, settings.currencySymbol)}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#6E5A4F] text-xs">
                    <span>Service Charge ({settings.serviceChargeRate}%)</span>
                    <span className="font-mono tabular-nums">
                      {formatNaira(activeOrder.serviceChargeAmount, settings.currencySymbol)}
                    </span>
                  </div>
                  <div className="flex justify-between items-baseline pt-2.5 border-t border-[#E5DBD0]">
                    <span className="font-semibold text-[#231712]">Total Amount</span>
                    <span className="text-xl font-mono font-bold text-[#B84A2C] tabular-nums">
                      {formatNaira(activeOrder.totalAmount, settings.currencySymbol)}
                    </span>
                  </div>
                </div>

                {activeOrder.waiterName && (
                  <p className="text-xs text-[#6E5A4F] pt-2 border-t border-[#E5DBD0]">
                    Handled by <span className="font-medium text-[#231712]">{activeOrder.waiterName}</span>
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
