import React, { useState } from 'react';
import { ArrowRight, Edit3, Plus, Trash2, X } from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';
import { FOOD_IMAGES, formatNaira } from '../data/seedData';
import { DishImage } from '../components/DishImage';
import { Category } from '../types/restaurant';

export function CategoriesPage() {
  const {
    categories,
    menuItems,
    settings,
    addCategory,
    updateCategory,
    deleteCategory,
    setActivePage,
    setPreselectedCategoryFilter,
    requestConfirm,
  } = useRestaurant();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<Category | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [kitchenStation, setKitchenStation] = useState('Hot Line');
  const [active, setActive] = useState(true);
  const [image, setImage] = useState<string>(FOOD_IMAGES.rice);

  const openNew = () => {
    setEditingCat(null);
    setName('');
    setDescription('');
    setKitchenStation('Hot Line');
    setActive(true);
    setImage(FOOD_IMAGES.rice);
    setModalOpen(true);
  };

  const openEdit = (cat: Category) => {
    setEditingCat(cat);
    setName(cat.name);
    setDescription(cat.description);
    setKitchenStation(cat.kitchenStation);
    setActive(cat.active);
    setImage(cat.image);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (editingCat) {
      updateCategory({
        ...editingCat,
        name: name.trim(),
        description: description.trim(),
        kitchenStation: kitchenStation.trim(),
        active,
        image,
      });
    } else {
      addCategory({
        name: name.trim(),
        description: description.trim(),
        kitchenStation: kitchenStation.trim(),
        active,
        image,
      });
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-sm text-[#6E5A4F]">
            Organize menu sections, assign kitchen preparation stations, and manage visibility.
          </p>
        </div>
        <button
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#B84A2C] hover:bg-[#9E3D22] text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Category</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {categories.map((cat) => {
          const dishes = menuItems.filter((m) => m.categoryId === cat.id || m.categoryName === cat.name);
          const availCount = dishes.filter((d) => d.available).length;
          const avgPrice =
            dishes.length > 0
              ? Math.round(dishes.reduce((s, d) => s + d.price, 0) / dishes.length)
              : 0;

          return (
            <article
              key={cat.id}
              className="bg-[#FFFDF9] border border-[#E5DBD0] rounded-2xl overflow-hidden flex flex-col"
            >
              <div className="h-36 relative overflow-hidden bg-[#F2EAE0]">
                <DishImage src={cat.image} alt={cat.name} className="w-full h-full" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#231712]/75 via-[#231712]/25 to-transparent flex items-end p-4">
                  <div className="flex items-end justify-between w-full gap-2">
                    <div>
                      <h2 className="font-display text-xl font-bold text-white">{cat.name}</h2>
                      <p className="text-xs text-[#F2EAE0]">{cat.kitchenStation}</p>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                        cat.active
                          ? 'bg-[#EAF4EE] text-[#2E7D5B]'
                          : 'bg-[#F2EAE0] text-[#6E5A4F]'
                      }`}
                    >
                      {cat.active ? 'Active' : 'Hidden'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                <p className="text-sm text-[#6E5A4F] leading-relaxed">{cat.description}</p>

                <div className="grid grid-cols-3 gap-2 py-3 border-y border-[#E5DBD0] text-center">
                  <div>
                    <p className="text-[11px] text-[#6E5A4F]">Dishes</p>
                    <p className="font-mono font-semibold text-[#231712] tabular-nums">
                      {dishes.length}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#6E5A4F]">Available</p>
                    <p className="font-mono font-semibold text-[#2E7D5B] tabular-nums">
                      {availCount}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#6E5A4F]">Avg Price</p>
                    <p className="font-mono font-semibold text-[#231712] tabular-nums">
                      {formatNaira(avgPrice, settings.currencySymbol)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <button
                    onClick={() => {
                      setPreselectedCategoryFilter(cat.name);
                      setActivePage('menu');
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B84A2C] hover:underline cursor-pointer"
                  >
                    <span>Browse dishes</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => openEdit(cat)}
                      className="p-2 rounded-lg text-[#6E5A4F] hover:text-[#231712] hover:bg-[#F2EAE0] transition-colors cursor-pointer"
                      aria-label={`Edit ${cat.name}`}
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() =>
                        requestConfirm({
                          title: `Delete ${cat.name}?`,
                          message: 'Dishes in this category will remain in the catalogue ungrouped.',
                          confirmLabel: 'Delete Category',
                          destructive: true,
                          onConfirm: () => deleteCategory(cat.id),
                        })
                      }
                      className="p-2 rounded-lg text-[#6E5A4F] hover:text-[#B84A2C] hover:bg-[#FCECE8] transition-colors cursor-pointer"
                      aria-label={`Delete ${cat.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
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
                {editingCat ? 'Edit Category' : 'New Menu Category'}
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
                <label className="block text-xs font-semibold text-[#6E5A4F] mb-1">Category Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Weekend Specials"
                  className="w-full px-3 py-2 text-sm bg-[#FAF6F0] border border-[#E5DBD0] rounded-lg focus:outline-none focus:border-[#B84A2C]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#6E5A4F] mb-1">Kitchen Station</label>
                <input
                  type="text"
                  value={kitchenStation}
                  onChange={(e) => setKitchenStation(e.target.value)}
                  placeholder="e.g. Charcoal Grill & Suya Pit"
                  className="w-full px-3 py-2 text-sm bg-[#FAF6F0] border border-[#E5DBD0] rounded-lg focus:outline-none focus:border-[#B84A2C]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#6E5A4F] mb-1">Description</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#FAF6F0] border border-[#E5DBD0] rounded-lg focus:outline-none focus:border-[#B84A2C]"
                />
              </div>
              <label className="flex items-center gap-2 text-sm text-[#231712] cursor-pointer">
                <input
                  type="checkbox"
                  checked={active}
                  onChange={(e) => setActive(e.target.checked)}
                  className="accent-[#B84A2C]"
                />
                <span>Show category on POS &amp; menu</span>
              </label>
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
                  Save Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
