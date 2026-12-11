import React, { useEffect, useMemo, useState } from 'react';
import { Edit3, Plus, Search, Trash2, X } from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';
import { FOOD_IMAGES, formatNaira } from '../data/seedData';
import { DishImage } from '../components/DishImage';
import { MenuItem } from '../types/restaurant';

const IMAGE_OPTIONS = [
  { label: 'Party Jollof & Chicken', value: FOOD_IMAGES.rice },
  { label: 'Beef Suya & Grills', value: FOOD_IMAGES.grills },
  { label: 'Egusi & Pounded Yam', value: FOOD_IMAGES.mains },
  { label: 'Small Chops Starter', value: FOOD_IMAGES.starters },
  { label: 'Zobo & Chapman Drinks', value: FOOD_IMAGES.drinks },
  { label: 'Puff-Puff Dessert', value: FOOD_IMAGES.desserts },
];

export function MenuPage() {
  const {
    menuItems,
    categories,
    settings,
    preselectedCategoryFilter,
    setPreselectedCategoryFilter,
    addMenuItem,
    updateMenuItem,
    deleteMenuItem,
    toggleMenuAvailability,
    requestConfirm,
  } = useRestaurant();

  const [selectedCategory, setSelectedCategory] = useState<string>(
    preselectedCategoryFilter || 'All'
  );
  const [availabilityFilter, setAvailabilityFilter] = useState<'All' | 'Available' | 'Unavailable'>('All');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);

  // Form state
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id || '');
  const [price, setPrice] = useState('8500');
  const [prepMinutes, setPrepMinutes] = useState('15');
  const [available, setAvailable] = useState(true);
  const [image, setImage] = useState<string>(FOOD_IMAGES.rice);

  useEffect(() => {
    if (preselectedCategoryFilter) {
      setSelectedCategory(preselectedCategoryFilter);
      setPreselectedCategoryFilter(null);
    }
  }, [preselectedCategoryFilter, setPreselectedCategoryFilter]);

  const filteredItems = useMemo(() => {
    return menuItems.filter((item) => {
      const matchesCat = selectedCategory === 'All' || item.categoryName === selectedCategory;
      const matchesAvail =
        availabilityFilter === 'All' ||
        (availabilityFilter === 'Available' ? item.available : !item.available);
      const q = search.trim().toLowerCase();
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.categoryName.toLowerCase().includes(q);
      return matchesCat && matchesAvail && matchesQuery;
    });
  }, [menuItems, selectedCategory, availabilityFilter, search]);

  const openAddModal = () => {
    setEditingItem(null);
    setName('');
    setDescription('');
    setCategoryId(categories[0]?.id || '');
    setPrice('8500');
    setPrepMinutes('15');
    setAvailable(true);
    setImage(FOOD_IMAGES.rice);
    setModalOpen(true);
  };

  const openEditModal = (item: MenuItem) => {
    setEditingItem(item);
    setName(item.name);
    setDescription(item.description);
    setCategoryId(item.categoryId);
    setPrice(String(item.price));
    setPrepMinutes(String(item.prepMinutes));
    setAvailable(item.available);
    setImage(item.image);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const cat = categories.find((c) => c.id === categoryId) || categories[0];
    const parsedPrice = Math.max(0, Number(price) || 0);
    const parsedPrep = Math.max(1, Number(prepMinutes) || 10);

    if (editingItem) {
      updateMenuItem({
        ...editingItem,
        name: name.trim(),
        description: description.trim(),
        categoryId: cat.id,
        categoryName: cat.name,
        price: parsedPrice,
        prepMinutes: parsedPrep,
        available,
        image,
      });
    } else {
      addMenuItem({
        name: name.trim(),
        description: description.trim(),
        categoryId: cat.id,
        categoryName: cat.name,
        price: parsedPrice,
        prepMinutes: parsedPrep,
        available,
        image,
      });
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Filter & Action Controls */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex items-center gap-1.5 p-1 bg-[#F2EAE0] rounded-xl overflow-x-auto">
          {['All', ...categories.map((c) => c.name)].map((catName) => {
            const count =
              catName === 'All'
                ? menuItems.length
                : menuItems.filter((m) => m.categoryName === catName).length;
            return (
              <button
                key={catName}
                onClick={() => setSelectedCategory(catName)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedCategory === catName
                    ? 'bg-[#FFFDF9] text-[#231712] shadow-xs'
                    : 'text-[#6E5A4F] hover:text-[#231712]'
                }`}
              >
                {catName} <span className="font-mono opacity-75 ml-1">{count}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:w-56">
            <Search className="w-4 h-4 text-[#6E5A4F] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search dishes..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-[#FFFDF9] border border-[#E5DBD0] rounded-lg focus:outline-none focus:border-[#B84A2C]"
            />
          </div>

          <select
            value={availabilityFilter}
            onChange={(e) => setAvailabilityFilter(e.target.value as 'All' | 'Available' | 'Unavailable')}
            className="px-3 py-2 text-sm bg-[#FFFDF9] border border-[#E5DBD0] rounded-lg focus:outline-none focus:border-[#B84A2C]"
          >
            <option value="All">All Availability</option>
            <option value="Available">Available Only</option>
            <option value="Unavailable">Out of Stock</option>
          </select>

          <button
            onClick={openAddModal}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#B84A2C] hover:bg-[#9E3D22] text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Dish</span>
          </button>
        </div>
      </div>

      {/* Menu Catalogue Grid */}
      {filteredItems.length === 0 ? (
        <div className="bg-[#FFFDF9] border border-[#E5DBD0] rounded-2xl p-12 text-center">
          <p className="font-display text-lg font-semibold text-[#231712]">No dishes match your filter</p>
          <p className="text-sm text-[#6E5A4F] mt-1">
            Try another category or add a new Nigerian specialty to your menu.
          </p>
          <button
            onClick={openAddModal}
            className="mt-4 px-4 py-2 bg-[#B84A2C] text-white text-sm font-medium rounded-lg hover:bg-[#9E3D22]"
          >
            Add Menu Item
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredItems.map((item) => (
            <article
              key={item.id}
              className={`bg-[#FFFDF9] border border-[#E5DBD0] rounded-2xl overflow-hidden flex flex-col transition-opacity ${
                item.available ? '' : 'opacity-75'
              }`}
            >
              <div className="relative aspect-[4/3] bg-[#F2EAE0] overflow-hidden">
                <DishImage
                  src={item.image}
                  alt={item.name}
                  className="w-full h-full"
                />
                {!item.available && (
                  <div className="absolute inset-0 bg-[#231712]/55 flex items-center justify-center">
                    <span className="px-3 py-1 bg-[#FFFDF9] text-[#231712] text-xs font-bold rounded-md">
                      Out of Stock
                    </span>
                  </div>
                )}
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-[#6E5A4F]">
                    <span>{item.categoryName}</span>
                    <span className="font-mono tabular-nums">{item.prepMinutes} min</span>
                  </div>
                  <h3 className="font-display text-base font-semibold text-[#231712] mt-1 leading-snug">
                    {item.name}
                  </h3>
                  <p className="text-xs text-[#6E5A4F] mt-1.5 line-clamp-2 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#E5DBD0] flex items-center justify-between gap-2">
                  <span className="font-mono text-base font-bold text-[#B84A2C] tabular-nums">
                    {formatNaira(item.price, settings.currencySymbol)}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => toggleMenuAvailability(item.id)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                        item.available
                          ? 'bg-[#EAF4EE] text-[#2E7D5B] hover:bg-[#D7EBDF]'
                          : 'bg-[#F2EAE0] text-[#6E5A4F] hover:bg-[#E5DBD0]'
                      }`}
                    >
                      {item.available ? 'Available' : 'Paused'}
                    </button>
                    <button
                      onClick={() => openEditModal(item)}
                      className="p-1.5 rounded-md text-[#6E5A4F] hover:text-[#231712] hover:bg-[#F2EAE0] transition-colors cursor-pointer"
                      aria-label={`Edit ${item.name}`}
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() =>
                        requestConfirm({
                          title: `Delete ${item.name}?`,
                          message: 'This dish will be removed from the active restaurant menu.',
                          confirmLabel: 'Delete Dish',
                          destructive: true,
                          onConfirm: () => deleteMenuItem(item.id),
                        })
                      }
                      className="p-1.5 rounded-md text-[#6E5A4F] hover:text-[#B84A2C] hover:bg-[#FCECE8] transition-colors cursor-pointer"
                      aria-label={`Delete ${item.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Add / Edit Dish Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#231712]/50 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg bg-[#FFFDF9] border border-[#E5DBD0] rounded-2xl shadow-xl overflow-hidden">
            <div className="px-5 py-4 bg-[#FAF6F0] border-b border-[#E5DBD0] flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-[#231712]">
                {editingItem ? 'Edit Menu Dish' : 'Add New Menu Dish'}
              </h2>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-[#6E5A4F] hover:bg-[#EDE3D6]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#6E5A4F] mb-1">Dish Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Smoky Party Jollof & Beef"
                  className="w-full px-3 py-2 text-sm bg-[#FAF6F0] border border-[#E5DBD0] rounded-lg focus:outline-none focus:border-[#B84A2C]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#6E5A4F] mb-1">Category</label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#FAF6F0] border border-[#E5DBD0] rounded-lg focus:outline-none focus:border-[#B84A2C]"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#6E5A4F] mb-1">
                    Price ({settings.currencySymbol})
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    step={100}
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#FAF6F0] border border-[#E5DBD0] rounded-lg focus:outline-none focus:border-[#B84A2C]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#6E5A4F] mb-1">
                    Food Photography Preset
                  </label>
                  <select
                    value={image}
                    onChange={(e) => setImage(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#FAF6F0] border border-[#E5DBD0] rounded-lg focus:outline-none focus:border-[#B84A2C]"
                  >
                    {IMAGE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#6E5A4F] mb-1">
                    Prep Time (mins)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={prepMinutes}
                    onChange={(e) => setPrepMinutes(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#FAF6F0] border border-[#E5DBD0] rounded-lg focus:outline-none focus:border-[#B84A2C]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#6E5A4F] mb-1">Description</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe ingredients, preparation, and accompaniments..."
                  className="w-full px-3 py-2 text-sm bg-[#FAF6F0] border border-[#E5DBD0] rounded-lg focus:outline-none focus:border-[#B84A2C]"
                />
              </div>

              <label className="flex items-center gap-2.5 text-sm text-[#231712] cursor-pointer">
                <input
                  type="checkbox"
                  checked={available}
                  onChange={(e) => setAvailable(e.target.checked)}
                  className="rounded accent-[#B84A2C]"
                />
                <span>Available for immediate ordering</span>
              </label>

              <div className="flex justify-end gap-3 pt-3 border-t border-[#E5DBD0]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium bg-[#FAF6F0] border border-[#E5DBD0] rounded-lg hover:bg-[#F2EAE0]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-semibold text-white bg-[#B84A2C] hover:bg-[#9E3D22] rounded-lg"
                >
                  {editingItem ? 'Save Dish' : 'Add to Menu'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
