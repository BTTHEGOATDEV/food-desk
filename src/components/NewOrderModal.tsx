import React, { useMemo, useState, useEffect } from 'react';
import { Minus, Plus, Search, ShoppingBag, Trash2, X } from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';
import { formatNaira } from '../data/seedData';
import { Order, OrderItem, OrderType } from '../types/restaurant';
import { DishImage } from './DishImage';

interface NewOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingOrder?: Order | null;
  defaultTableId?: string | null;
}

export function NewOrderModal({
  isOpen,
  onClose,
  editingOrder = null,
  defaultTableId = null,
}: NewOrderModalProps) {
  const {
    menuItems,
    categories,
    tables,
    customers,
    staff,
    settings,
    createOrder,
    updateOrder,
  } = useRestaurant();

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [orderType, setOrderType] = useState<OrderType>('Dine-in');
  const [tableId, setTableId] = useState<string>('');
  const [customerId, setCustomerId] = useState<string>('');
  const [customerName, setCustomerName] = useState<string>('');
  const [waiterName, setWaiterName] = useState<string>('Yetunde Adeola');
  const [items, setItems] = useState<OrderItem[]>([]);
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [discountType, setDiscountType] = useState<'none' | 'percent' | 'fixed'>('none');
  const [discountValue, setDiscountValue] = useState<number>(0);

  const waiters = useMemo(
    () => staff.filter((s) => s.role === 'Waiter' || s.role === 'Cashier'),
    [staff]
  );

  useEffect(() => {
    if (!isOpen) return;
    if (editingOrder) {
      setOrderType(editingOrder.type);
      setTableId(editingOrder.tableId || '');
      setCustomerId(editingOrder.customerId || '');
      setCustomerName(editingOrder.customerName);
      setWaiterName(editingOrder.waiterName || 'Yetunde Adeola');
      setItems(editingOrder.items.map((i) => ({ ...i })));
      setSpecialInstructions(editingOrder.specialInstructions || '');
      setDiscountType(editingOrder.discountType);
      setDiscountValue(editingOrder.discountValue);
    } else {
      setOrderType(defaultTableId ? 'Dine-in' : 'Dine-in');
      setTableId(defaultTableId || tables.find((t) => t.status === 'Available')?.id || '');
      setCustomerId('');
      setCustomerName('');
      setWaiterName(waiters[0]?.name || 'Yetunde Adeola');
      setItems([]);
      setSpecialInstructions('');
      setDiscountType('none');
      setDiscountValue(0);
    }
    setSearch('');
    setSelectedCategory('All');
  }, [isOpen, editingOrder, defaultTableId, tables, waiters]);

  const filteredMenu = useMemo(() => {
    return menuItems.filter((item) => {
      const matchesCat = selectedCategory === 'All' || item.categoryName === selectedCategory;
      const matchesQuery =
        !search.trim() ||
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.categoryName.toLowerCase().includes(search.toLowerCase());
      return matchesCat && matchesQuery;
    });
  }, [menuItems, selectedCategory, search]);

  const totals = useMemo(() => {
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
  }, [items, discountType, discountValue, settings.vatRate, settings.serviceChargeRate]);

  if (!isOpen) return null;

  const handleAddItem = (menuId: string) => {
    const menu = menuItems.find((m) => m.id === menuId);
    if (!menu || !menu.available) return;
    setItems((prev) => {
      const existing = prev.find((i) => i.menuItemId === menuId);
      if (existing) {
        return prev.map((i) =>
          i.menuItemId === menuId ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { menuItemId: menu.id, name: menu.name, price: menu.price, quantity: 1 }];
    });
  };

  const handleQtyChange = (menuId: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((i) => (i.menuItemId === menuId ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0)
    );
  };

  const handleSelectCustomer = (id: string) => {
    setCustomerId(id);
    const found = customers.find((c) => c.id === id);
    if (found) setCustomerName(found.name);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;

    const payload = {
      customerId: customerId || undefined,
      customerName: customerName.trim() || 'Walk-in Guest',
      tableId: orderType === 'Dine-in' && tableId ? tableId : undefined,
      type: orderType,
      items,
      specialInstructions,
      discountType,
      discountValue,
      waiterName,
    };

    if (editingOrder) {
      updateOrder(editingOrder.id, payload);
    } else {
      createOrder(payload);
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#231712]/50 backdrop-blur-[2px] p-2 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-modal-title"
    >
      <div className="w-full max-w-6xl max-h-[92vh] bg-[#FFFDF9] border border-[#E5DBD0] rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-[#E5DBD0] flex items-center justify-between bg-[#FAF6F0]">
          <div>
            <h2 id="order-modal-title" className="font-display text-xl font-semibold text-[#231712]">
              {editingOrder ? `Edit Order ${editingOrder.orderNumber}` : 'Create New Order'}
            </h2>
            <p className="text-xs text-[#6E5A4F] mt-0.5">
              Select dishes from the menu, assign table or guest, and dispatch to the kitchen.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-[#6E5A4F] hover:text-[#231712] hover:bg-[#EDE3D6] transition-colors"
            aria-label="Close order modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-0 overflow-hidden">
          {/* Left: Menu Picker */}
          <div className="lg:col-span-7 flex flex-col border-b lg:border-b-0 lg:border-r border-[#E5DBD0] min-h-0 overflow-hidden">
            <div className="p-4 border-b border-[#E5DBD0] space-y-3 bg-[#FFFDF9]">
              <div className="relative">
                <Search className="w-4 h-4 text-[#6E5A4F] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search Jollof, Suya, Egusi, Drinks..."
                  className="w-full pl-9 pr-4 py-2 text-sm bg-[#FAF6F0] border border-[#E5DBD0] rounded-lg focus:outline-none focus:border-[#B84A2C]"
                />
              </div>
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {['All', ...categories.filter((c) => c.active).map((c) => c.name)].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      selectedCategory === cat
                        ? 'bg-[#231712] text-white'
                        : 'bg-[#F2EAE0] text-[#6E5A4F] hover:text-[#231712]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#FAF6F0]/60">
              {filteredMenu.map((item) => {
                const inCart = items.find((i) => i.menuItemId === item.id);
                return (
                  <div
                    key={item.id}
                    className={`flex items-center gap-3 p-2.5 rounded-xl border transition-colors ${
                      item.available
                        ? inCart
                          ? 'bg-[#FFFDF9] border-[#B84A2C]'
                          : 'bg-[#FFFDF9] border-[#E5DBD0] hover:border-[#D97736]'
                        : 'bg-[#F2EAE0]/60 border-[#E5DBD0] opacity-60'
                    }`}
                  >
                    <DishImage
                      src={item.image}
                      alt={item.name}
                      className="w-16 h-16 rounded-lg shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-[#231712] truncate">{item.name}</p>
                      <p className="text-xs text-[#6E5A4F] mt-0.5">
                        {item.categoryName} · {item.prepMinutes}m
                      </p>
                      <div className="flex items-center justify-between gap-2 mt-1.5">
                        <span className="text-sm font-mono font-semibold text-[#B84A2C] tabular-nums">
                          {formatNaira(item.price, settings.currencySymbol)}
                        </span>
                        {item.available ? (
                          inCart ? (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleQtyChange(item.id, -1)}
                                className="w-6 h-6 rounded-md bg-[#F2EAE0] text-[#231712] flex items-center justify-center hover:bg-[#E5DBD0]"
                                aria-label={`Decrease ${item.name}`}
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="text-xs font-mono font-semibold w-4 text-center tabular-nums">
                                {inCart.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleQtyChange(item.id, 1)}
                                className="w-6 h-6 rounded-md bg-[#B84A2C] text-white flex items-center justify-center hover:bg-[#9E3D22]"
                                aria-label={`Increase ${item.name}`}
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleAddItem(item.id)}
                              className="px-2.5 py-1 text-xs font-medium bg-[#F2EAE0] hover:bg-[#B84A2C] hover:text-white text-[#231712] rounded-md transition-colors cursor-pointer"
                            >
                              Add
                            </button>
                          )
                        ) : (
                          <span className="text-[11px] font-medium text-[#6E5A4F]">Out of stock</span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Ticket Summary */}
          <div className="lg:col-span-5 flex flex-col min-h-0 overflow-hidden bg-[#FFFDF9]">
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {/* Order Type & Table */}
              <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#F2EAE0] rounded-lg">
                {(['Dine-in', 'Takeaway', 'Delivery'] as OrderType[]).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setOrderType(type)}
                    className={`py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                      orderType === type
                        ? 'bg-[#FFFDF9] text-[#231712] shadow-xs'
                        : 'text-[#6E5A4F] hover:text-[#231712]'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {orderType === 'Dine-in' && (
                  <div>
                    <label className="block text-xs font-medium text-[#6E5A4F] mb-1">Table</label>
                    <select
                      value={tableId}
                      onChange={(e) => setTableId(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-[#FAF6F0] border border-[#E5DBD0] rounded-lg focus:outline-none focus:border-[#B84A2C]"
                    >
                      <option value="">Unassigned</option>
                      {tables.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.number} · {t.capacity} seats ({t.status})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-medium text-[#6E5A4F] mb-1">Server / Staff</label>
                  <select
                    value={waiterName}
                    onChange={(e) => setWaiterName(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#FAF6F0] border border-[#E5DBD0] rounded-lg focus:outline-none focus:border-[#B84A2C]"
                  >
                    {waiters.map((w) => (
                      <option key={w.id} value={w.name}>
                        {w.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#6E5A4F] mb-1">Saved Guest</label>
                  <select
                    value={customerId}
                    onChange={(e) => handleSelectCustomer(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#FAF6F0] border border-[#E5DBD0] rounded-lg focus:outline-none focus:border-[#B84A2C]"
                  >
                    <option value="">Walk-in Guest</option>
                    {customers.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#6E5A4F] mb-1">Guest Name</label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Walk-in Guest"
                    className="w-full px-3 py-2 text-sm bg-[#FAF6F0] border border-[#E5DBD0] rounded-lg focus:outline-none focus:border-[#B84A2C]"
                  />
                </div>
              </div>

              {/* Selected Items */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-[#231712]">
                    Order Items ({items.reduce((s, i) => s + i.quantity, 0)})
                  </span>
                  {items.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setItems([])}
                      className="text-xs text-[#B84A2C] hover:underline"
                    >
                      Clear all
                    </button>
                  )}
                </div>

                {items.length === 0 ? (
                  <div className="py-8 px-4 text-center rounded-xl border border-dashed border-[#E5DBD0] bg-[#FAF6F0]/60">
                    <ShoppingBag className="w-6 h-6 text-[#6E5A4F] mx-auto mb-2" />
                    <p className="text-sm font-medium text-[#231712]">No dishes added yet</p>
                    <p className="text-xs text-[#6E5A4F] mt-0.5">
                      Tap any dish on the left to build this ticket.
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-[#E5DBD0] border border-[#E5DBD0] rounded-xl overflow-hidden">
                    {items.map((item) => (
                      <div key={item.menuItemId} className="px-3 py-2.5 flex items-center justify-between gap-2 bg-[#FFFDF9]">
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-[#231712] truncate">{item.name}</p>
                          <p className="text-xs font-mono text-[#6E5A4F] tabular-nums">
                            {formatNaira(item.price, settings.currencySymbol)} each
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleQtyChange(item.menuItemId, -1)}
                            className="w-7 h-7 rounded-md bg-[#F2EAE0] text-[#231712] flex items-center justify-center hover:bg-[#E5DBD0]"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-5 text-center text-sm font-mono font-semibold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleQtyChange(item.menuItemId, 1)}
                            className="w-7 h-7 rounded-md bg-[#F2EAE0] text-[#231712] flex items-center justify-center hover:bg-[#E5DBD0]"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-20 text-right text-sm font-mono font-semibold text-[#231712] tabular-nums">
                            {formatNaira(item.price * item.quantity, settings.currencySymbol)}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleQtyChange(item.menuItemId, -item.quantity)}
                            className="p-1 text-[#6E5A4F] hover:text-[#B84A2C]"
                            aria-label={`Remove ${item.name}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Special Instructions */}
              <div>
                <label className="block text-xs font-medium text-[#6E5A4F] mb-1">
                  Kitchen Special Instructions
                </label>
                <textarea
                  rows={2}
                  value={specialInstructions}
                  onChange={(e) => setSpecialInstructions(e.target.value)}
                  placeholder="Allergies, spice level, course timing..."
                  className="w-full px-3 py-2 text-sm bg-[#FAF6F0] border border-[#E5DBD0] rounded-lg focus:outline-none focus:border-[#B84A2C]"
                />
              </div>

              {/* Discount Controls */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#6E5A4F] mb-1">Discount Type</label>
                  <select
                    value={discountType}
                    onChange={(e) => {
                      const next = e.target.value as 'none' | 'percent' | 'fixed';
                      setDiscountType(next);
                      if (next === 'none') setDiscountValue(0);
                    }}
                    className="w-full px-3 py-2 text-sm bg-[#FAF6F0] border border-[#E5DBD0] rounded-lg focus:outline-none focus:border-[#B84A2C]"
                  >
                    <option value="none">No Discount</option>
                    <option value="percent">Percentage (%)</option>
                    <option value="fixed">Fixed Amount ({settings.currencySymbol})</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#6E5A4F] mb-1">
                    {discountType === 'percent' ? 'Discount (%)' : `Discount (${settings.currencySymbol})`}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={discountType === 'percent' ? 100 : undefined}
                    disabled={discountType === 'none'}
                    value={discountValue}
                    onChange={(e) => setDiscountValue(Math.max(0, Number(e.target.value)))}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#FAF6F0] border border-[#E5DBD0] rounded-lg focus:outline-none focus:border-[#B84A2C] disabled:opacity-50"
                  />
                </div>
              </div>
            </div>

            {/* Totals & Submit */}
            <div className="p-4 border-t border-[#E5DBD0] bg-[#FAF6F0] space-y-2">
              <div className="flex justify-between text-xs text-[#6E5A4F]">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">
                  {formatNaira(totals.subtotal, settings.currencySymbol)}
                </span>
              </div>
              {totals.discountAmount > 0 && (
                <div className="flex justify-between text-xs text-[#2E7D5B]">
                  <span>Discount</span>
                  <span className="font-mono tabular-nums">
                    -{formatNaira(totals.discountAmount, settings.currencySymbol)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-xs text-[#6E5A4F]">
                <span>VAT ({settings.vatRate}%) & Service ({settings.serviceChargeRate}%)</span>
                <span className="font-mono tabular-nums">
                  {formatNaira(totals.taxAmount + totals.serviceChargeAmount, settings.currencySymbol)}
                </span>
              </div>
              <div className="flex justify-between items-baseline pt-2 border-t border-[#E5DBD0]">
                <span className="text-sm font-semibold text-[#231712]">Total Due</span>
                <span className="text-xl font-mono font-bold text-[#B84A2C] tabular-nums">
                  {formatNaira(totals.totalAmount, settings.currencySymbol)}
                </span>
              </div>
              <div className="pt-2 flex items-center gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 text-sm font-medium text-[#231712] bg-[#FFFDF9] border border-[#E5DBD0] rounded-lg hover:bg-[#F2EAE0] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={items.length === 0}
                  className="flex-1 px-4 py-2.5 text-sm font-semibold text-white bg-[#B84A2C] hover:bg-[#9E3D22] disabled:opacity-45 rounded-lg transition-colors cursor-pointer"
                >
                  {editingOrder ? 'Save Order Changes' : 'Submit Order to Kitchen'}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
