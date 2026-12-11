import React, { useMemo, useState } from 'react';
import { Mail, Phone, Plus, Search, Star, X } from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';
import { formatNaira } from '../data/seedData';

export function CustomersPage() {
  const { customers, orders, settings, addCustomer } = useRestaurant();
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string>(customers[0]?.id || '');
  const [modalOpen, setModalOpen] = useState(false);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('+234 ');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [favoriteInput, setFavoriteInput] = useState('');

  const enrichedCustomers = useMemo(() => {
    return customers.map((c) => {
      const guestOrders = orders.filter(
        (o) => o.customerId === c.id || o.customerName.toLowerCase() === c.name.toLowerCase()
      );
      const sessionSpend = guestOrders.reduce((s, o) => s + o.totalAmount, 0);
      return {
        ...c,
        guestOrders,
        totalOrders: c.pastOrdersCount + guestOrders.length,
        totalSpend: c.pastSpending + sessionSpend,
      };
    });
  }, [customers, orders]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enrichedCustomers.filter(
      (c) =>
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q)
    );
  }, [enrichedCustomers, search]);

  const activeGuest =
    enrichedCustomers.find((c) => c.id === selectedId) || filtered[0] || null;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addCustomer({
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      notes: notes.trim(),
      favoriteItems: favoriteInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    });
    setName('');
    setPhone('+234 ');
    setEmail('');
    setNotes('');
    setFavoriteInput('');
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-[#6E5A4F] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search guest name, phone, or email..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-[#FFFDF9] border border-[#E5DBD0] rounded-lg focus:outline-none focus:border-[#B84A2C]"
          />
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#B84A2C] hover:bg-[#9E3D22] text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Guest Profile</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Directory Table */}
        <div className="lg:col-span-7 bg-[#FFFDF9] border border-[#E5DBD0] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#FAF6F0] border-b border-[#E5DBD0] text-[11px] font-semibold text-[#6E5A4F] uppercase tracking-wider">
                  <th className="py-3 px-4">Guest</th>
                  <th className="py-3 px-3">Contact</th>
                  <th className="py-3 px-3 text-right">Orders</th>
                  <th className="py-3 px-4 text-right">Total Spend</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5DBD0] text-sm">
                {filtered.map((c) => {
                  const isSelected = activeGuest?.id === c.id;
                  return (
                    <tr
                      key={c.id}
                      onClick={() => setSelectedId(c.id)}
                      className={`cursor-pointer transition-colors ${
                        isSelected ? 'bg-[#FAF0E6]' : 'hover:bg-[#FAF6F0]'
                      }`}
                    >
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-[#231712]">{c.name}</p>
                        <p className="text-xs text-[#6E5A4F]">Last visit: {c.lastVisit}</p>
                      </td>
                      <td className="py-3.5 px-3 text-xs text-[#6E5A4F]">
                        <p className="font-mono">{c.phone}</p>
                        <p className="truncate max-w-[160px]">{c.email}</p>
                      </td>
                      <td className="py-3.5 px-3 text-right font-mono font-semibold text-[#231712] tabular-nums">
                        {c.totalOrders}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-semibold text-[#B84A2C] tabular-nums">
                        {formatNaira(c.totalSpend, settings.currencySymbol)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Profile Detail */}
        <aside className="lg:col-span-5 bg-[#FFFDF9] border border-[#E5DBD0] rounded-xl overflow-hidden">
          {!activeGuest ? (
            <div className="p-8 text-center text-sm text-[#6E5A4F]">
              Select a guest profile to inspect preferences and order history.
            </div>
          ) : (
            <div>
              <div className="p-5 bg-[#FAF6F0] border-b border-[#E5DBD0]">
                <h2 className="font-display text-xl font-bold text-[#231712]">{activeGuest.name}</h2>
                <div className="mt-2 flex flex-wrap gap-4 text-xs text-[#6E5A4F]">
                  <span className="flex items-center gap-1.5 font-mono">
                    <Phone className="w-3.5 h-3.5" />
                    {activeGuest.phone}
                  </span>
                  {activeGuest.email && (
                    <span className="flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5" />
                      {activeGuest.email}
                    </span>
                  )}
                </div>
              </div>

              <div className="p-5 space-y-5">
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-xl bg-[#FAF6F0] border border-[#E5DBD0]">
                    <p className="text-xs text-[#6E5A4F]">Total Spending</p>
                    <p className="font-mono text-lg font-bold text-[#B84A2C] mt-0.5 tabular-nums">
                      {formatNaira(activeGuest.totalSpend, settings.currencySymbol)}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-[#FAF6F0] border border-[#E5DBD0]">
                    <p className="text-xs text-[#6E5A4F]">Lifetime Orders</p>
                    <p className="font-mono text-lg font-bold text-[#231712] mt-0.5 tabular-nums">
                      {activeGuest.totalOrders}
                    </p>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold text-[#6E5A4F] mb-2 flex items-center gap-1.5">
                    <Star className="w-3.5 h-3.5 text-[#D97736]" />
                    Favourite Menu Items
                  </p>
                  {activeGuest.favoriteItems.length === 0 ? (
                    <p className="text-xs text-[#6E5A4F]">No favourite dishes recorded yet.</p>
                  ) : (
                    <ul className="space-y-1 text-sm text-[#231712]">
                      {activeGuest.favoriteItems.map((fav) => (
                        <li key={fav} className="flex items-center gap-2">
                          <span className="text-[#B84A2C]">·</span>
                          <span>{fav}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {activeGuest.notes && (
                  <div className="p-3 rounded-lg bg-[#FAF6F0] border border-[#E5DBD0]">
                    <p className="text-xs font-semibold text-[#6E5A4F]">Hospitality Notes</p>
                    <p className="text-sm text-[#231712] mt-1">{activeGuest.notes}</p>
                  </div>
                )}

                <div className="pt-3 border-t border-[#E5DBD0]">
                  <p className="text-xs font-semibold text-[#6E5A4F] mb-2.5">
                    Recent Order History ({activeGuest.guestOrders.length})
                  </p>
                  {activeGuest.guestOrders.length === 0 ? (
                    <p className="text-xs text-[#6E5A4F]">No orders in current service session.</p>
                  ) : (
                    <div className="space-y-2.5">
                      {activeGuest.guestOrders.map((ord) => (
                        <div
                          key={ord.id}
                          className="p-3 rounded-xl bg-[#FAF6F0] border border-[#E5DBD0] text-xs space-y-1"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-mono font-bold text-[#231712]">
                              {ord.orderNumber}
                            </span>
                            <span className="font-mono font-semibold text-[#B84A2C] tabular-nums">
                              {formatNaira(ord.totalAmount, settings.currencySymbol)}
                            </span>
                          </div>
                          <p className="text-[#6E5A4F]">
                            {ord.items.map((i) => `${i.quantity}× ${i.name}`).join(', ')}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </aside>
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#231712]/50 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md bg-[#FFFDF9] border border-[#E5DBD0] rounded-2xl shadow-xl overflow-hidden">
            <div className="px-5 py-4 bg-[#FAF6F0] border-b border-[#E5DBD0] flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-[#231712]">Add Guest Profile</h2>
              <button onClick={() => setModalOpen(false)} className="p-1.5 rounded-lg text-[#6E5A4F]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAdd} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#6E5A4F] mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#FAF6F0] border border-[#E5DBD0] rounded-lg focus:outline-none focus:border-[#B84A2C]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#6E5A4F] mb-1">Phone</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono bg-[#FAF6F0] border border-[#E5DBD0] rounded-lg focus:outline-none focus:border-[#B84A2C]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#6E5A4F] mb-1">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#FAF6F0] border border-[#E5DBD0] rounded-lg focus:outline-none focus:border-[#B84A2C]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#6E5A4F] mb-1">
                  Favourite Dishes (comma separated)
                </label>
                <input
                  type="text"
                  value={favoriteInput}
                  onChange={(e) => setFavoriteInput(e.target.value)}
                  placeholder="Smoky Party Jollof, Beef Suya"
                  className="w-full px-3 py-2 text-sm bg-[#FAF6F0] border border-[#E5DBD0] rounded-lg focus:outline-none focus:border-[#B84A2C]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#6E5A4F] mb-1">Notes</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#FAF6F0] border border-[#E5DBD0] rounded-lg focus:outline-none focus:border-[#B84A2C]"
                />
              </div>
              <div className="flex justify-end gap-3 pt-3 border-t border-[#E5DBD0]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium bg-[#FAF6F0] border border-[#E5DBD0] rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-semibold text-white bg-[#B84A2C] hover:bg-[#9E3D22] rounded-lg"
                >
                  Save Guest
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
