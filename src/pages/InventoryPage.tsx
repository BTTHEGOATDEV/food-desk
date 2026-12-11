import React, { useMemo, useState } from 'react';
import { AlertTriangle, Minus, Plus, Search, Trash2, X } from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';
import { formatNaira } from '../data/seedData';
import { InventoryItem } from '../types/restaurant';

const INVENTORY_CATEGORIES: InventoryItem['category'][] = [
  'Proteins & Seafood',
  'Grains & Swallows',
  'Produce & Spices',
  'Beverages & Dry Goods',
  'Kitchen Supplies',
];

function getStockStatus(item: InventoryItem): { label: string; badge: string } {
  if (item.quantity <= item.minStock * 0.5) {
    return { label: 'Critical', badge: 'bg-[#FCECE8] text-[#B84A2C]' };
  }
  if (item.quantity <= item.minStock) {
    return { label: 'Low Stock', badge: 'bg-[#FEF3E6] text-[#B45309]' };
  }
  return { label: 'In Stock', badge: 'bg-[#EAF4EE] text-[#2E7D5B]' };
}

export function InventoryPage() {
  const {
    inventory,
    settings,
    adjustInventory,
    addInventoryItem,
    deleteInventoryItem,
    requestConfirm,
  } = useRestaurant();

  const [categoryFilter, setCategoryFilter] = useState<'All' | InventoryItem['category']>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Low'>('All');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  // Add item form
  const [name, setName] = useState('');
  const [category, setCategory] = useState<InventoryItem['category']>('Produce & Spices');
  const [quantity, setQuantity] = useState('20');
  const [unit, setUnit] = useState('kg');
  const [minStock, setMinStock] = useState('10');
  const [unitCost, setUnitCost] = useState('2500');

  const lowStockItems = useMemo(
    () => inventory.filter((i) => i.quantity <= i.minStock),
    [inventory]
  );

  const filtered = useMemo(() => {
    return inventory.filter((item) => {
      const matchesCat = categoryFilter === 'All' || item.category === categoryFilter;
      const matchesStatus = statusFilter === 'All' || item.quantity <= item.minStock;
      const q = search.trim().toLowerCase();
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesCat && matchesStatus && matchesQuery;
    });
  }, [inventory, categoryFilter, statusFilter, search]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addInventoryItem({
      name: name.trim(),
      category,
      quantity: Math.max(0, Number(quantity) || 0),
      unit: unit.trim() || 'kg',
      minStock: Math.max(1, Number(minStock) || 5),
      unitCost: Math.max(0, Number(unitCost) || 0),
    });
    setName('');
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Low Stock Alert Strip */}
      {lowStockItems.length > 0 && (
        <div className="bg-[#FEF3E6] border border-[#F3D5B5] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-[#B84A2C] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-[#231712]">
                {lowStockItems.length} ingredients at or below minimum par level
              </p>
              <p className="text-xs text-[#6E5A4F] mt-0.5">
                Needs restock:{' '}
                {lowStockItems
                  .slice(0, 4)
                  .map((i) => `${i.name} (${i.quantity} ${i.unit})`)
                  .join(' · ')}
                {lowStockItems.length > 4 ? ` +${lowStockItems.length - 4} more` : ''}
              </p>
            </div>
          </div>
          <button
            onClick={() => setStatusFilter(statusFilter === 'Low' ? 'All' : 'Low')}
            className="px-3.5 py-2 text-xs font-semibold bg-[#231712] text-white rounded-lg hover:bg-[#3A2820] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {statusFilter === 'Low' ? 'Show All Stock' : 'Filter Low Stock'}
          </button>
        </div>
      )}

      {/* Controls */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex items-center gap-1.5 p-1 bg-[#F2EAE0] rounded-xl overflow-x-auto">
          {(['All', ...INVENTORY_CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-[#FFFDF9] text-[#231712] shadow-xs'
                  : 'text-[#6E5A4F] hover:text-[#231712]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <div className="relative flex-1 sm:w-56">
            <Search className="w-4 h-4 text-[#6E5A4F] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ingredients..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-[#FFFDF9] border border-[#E5DBD0] rounded-lg focus:outline-none focus:border-[#B84A2C]"
            />
          </div>
          <button
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#B84A2C] hover:bg-[#9E3D22] text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Ingredient</span>
          </button>
        </div>
      </div>

      {/* Inventory Table */}
      <div className="bg-[#FFFDF9] border border-[#E5DBD0] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#FAF6F0] border-b border-[#E5DBD0] text-[11px] font-semibold text-[#6E5A4F] uppercase tracking-wider">
                <th className="py-3 px-4">Ingredient</th>
                <th className="py-3 px-3">Category</th>
                <th className="py-3 px-3 text-right">Available</th>
                <th className="py-3 px-3 text-right">Min Stock</th>
                <th className="py-3 px-3 text-right">Unit Cost</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-4 text-right">Quick Adjust</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5DBD0] text-sm">
              {filtered.map((item) => {
                const st = getStockStatus(item);
                return (
                  <tr key={item.id} className="hover:bg-[#FAF6F0] transition-colors">
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-[#231712]">{item.name}</p>
                      <p className="text-xs text-[#6E5A4F]">Restocked: {item.lastRestocked}</p>
                    </td>
                    <td className="py-3.5 px-3 text-xs text-[#6E5A4F] whitespace-nowrap">
                      {item.category}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono font-bold text-[#231712] tabular-nums whitespace-nowrap">
                      {item.quantity} {item.unit}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono text-xs text-[#6E5A4F] tabular-nums whitespace-nowrap">
                      {item.minStock} {item.unit}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono text-xs text-[#6E5A4F] tabular-nums whitespace-nowrap">
                      {formatNaira(item.unitCost, settings.currencySymbol)}
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span className={`inline-block px-2.5 py-0.5 rounded-md text-xs font-semibold ${st.badge}`}>
                        {st.label}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => adjustInventory(item.id, -1)}
                          className="w-7 h-7 rounded-md bg-[#F2EAE0] text-[#231712] hover:bg-[#E5DBD0] flex items-center justify-center cursor-pointer"
                          title="Consume 1 unit"
                          aria-label={`Decrease ${item.name}`}
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => adjustInventory(item.id, 1)}
                          className="w-7 h-7 rounded-md bg-[#F2EAE0] text-[#231712] hover:bg-[#E5DBD0] flex items-center justify-center cursor-pointer"
                          title="Add 1 unit"
                          aria-label={`Increase ${item.name}`}
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => adjustInventory(item.id, 10)}
                          className="px-2 h-7 rounded-md bg-[#EAF4EE] text-[#2E7D5B] hover:bg-[#D7EBDF] text-xs font-mono font-semibold cursor-pointer"
                          title="Restock +10"
                        >
                          +10
                        </button>
                        <button
                          onClick={() =>
                            requestConfirm({
                              title: `Remove ${item.name}?`,
                              message: 'This deletes the ingredient record from stock tracking.',
                              confirmLabel: 'Remove',
                              destructive: true,
                              onConfirm: () => deleteInventoryItem(item.id),
                            })
                          }
                          className="p-1.5 text-[#6E5A4F] hover:text-[#B84A2C] cursor-pointer"
                          aria-label={`Delete ${item.name}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#231712]/50 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md bg-[#FFFDF9] border border-[#E5DBD0] rounded-2xl shadow-xl overflow-hidden">
            <div className="px-5 py-4 bg-[#FAF6F0] border-b border-[#E5DBD0] flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-[#231712]">
                Add Kitchen Ingredient
              </h2>
              <button onClick={() => setModalOpen(false)} className="p-1.5 rounded-lg text-[#6E5A4F]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAdd} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#6E5A4F] mb-1">Ingredient Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Fresh Stockfish Fillets"
                  className="w-full px-3 py-2 text-sm bg-[#FAF6F0] border border-[#E5DBD0] rounded-lg focus:outline-none focus:border-[#B84A2C]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#6E5A4F] mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as InventoryItem['category'])}
                  className="w-full px-3 py-2 text-sm bg-[#FAF6F0] border border-[#E5DBD0] rounded-lg focus:outline-none focus:border-[#B84A2C]"
                >
                  {INVENTORY_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#6E5A4F] mb-1">Quantity</label>
                  <input
                    type="number"
                    min={0}
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#FAF6F0] border border-[#E5DBD0] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#6E5A4F] mb-1">Unit</label>
                  <input
                    type="text"
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    placeholder="kg, L, pcs"
                    className="w-full px-3 py-2 text-sm bg-[#FAF6F0] border border-[#E5DBD0] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#6E5A4F] mb-1">Min Par</label>
                  <input
                    type="number"
                    min={1}
                    value={minStock}
                    onChange={(e) => setMinStock(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#FAF6F0] border border-[#E5DBD0] rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#6E5A4F] mb-1">
                  Unit Cost ({settings.currencySymbol})
                </label>
                <input
                  type="number"
                  min={0}
                  value={unitCost}
                  onChange={(e) => setUnitCost(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#FAF6F0] border border-[#E5DBD0] rounded-lg"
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
                  Add Ingredient
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
