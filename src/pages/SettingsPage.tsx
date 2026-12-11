import React, { useState } from 'react';
import { Check, Printer, Save } from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';
import { formatNaira } from '../data/seedData';
import { RestaurantSettings } from '../types/restaurant';

export function SettingsPage() {
  const { settings, updateSettings } = useRestaurant();
  const [form, setForm] = useState<RestaurantSettings>(settings);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(form);
  };

  const sampleSubtotal = 24000;
  const sampleVat = Math.round((sampleSubtotal * form.vatRate) / 100);
  const sampleService = Math.round((sampleSubtotal * form.serviceChargeRate) / 100);
  const sampleTotal = sampleSubtotal + sampleVat + sampleService;

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Settings Forms */}
      <div className="lg:col-span-8 space-y-6">
        {/* Restaurant Profile */}
        <section className="bg-[#FFFDF9] border border-[#E5DBD0] rounded-2xl p-5 sm:p-6 space-y-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#231712]">
              Restaurant Profile &amp; Address
            </h2>
            <p className="text-xs text-[#6E5A4F]">
              Displayed across receipts, reservations, and the FoodDesk header
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#6E5A4F] mb-1">
                Restaurant Name
              </label>
              <input
                type="text"
                required
                value={form.restaurantName}
                onChange={(e) => setForm({ ...form, restaurantName: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-[#FAF6F0] border border-[#E5DBD0] rounded-lg focus:outline-none focus:border-[#B84A2C]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#6E5A4F] mb-1">Tagline</label>
              <input
                type="text"
                value={form.tagline}
                onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-[#FAF6F0] border border-[#E5DBD0] rounded-lg focus:outline-none focus:border-[#B84A2C]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#6E5A4F] mb-1">Street Address</label>
            <input
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-[#FAF6F0] border border-[#E5DBD0] rounded-lg focus:outline-none focus:border-[#B84A2C]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#6E5A4F] mb-1">Contact Phone</label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-3 py-2 text-sm font-mono bg-[#FAF6F0] border border-[#E5DBD0] rounded-lg focus:outline-none focus:border-[#B84A2C]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#6E5A4F] mb-1">Email Address</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-[#FAF6F0] border border-[#E5DBD0] rounded-lg focus:outline-none focus:border-[#B84A2C]"
              />
            </div>
          </div>
        </section>

        {/* Opening Hours & Taxes */}
        <section className="bg-[#FFFDF9] border border-[#E5DBD0] rounded-2xl p-5 sm:p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-[#231712]">
            Opening Hours, Tax &amp; Currency
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#6E5A4F] mb-1">
                Monday – Friday Hours
              </label>
              <input
                type="text"
                value={form.openingHours.weekdays}
                onChange={(e) =>
                  setForm({
                    ...form,
                    openingHours: { ...form.openingHours, weekdays: e.target.value },
                  })
                }
                className="w-full px-3 py-2 text-sm bg-[#FAF6F0] border border-[#E5DBD0] rounded-lg focus:outline-none focus:border-[#B84A2C]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#6E5A4F] mb-1">
                Saturday – Sunday Hours
              </label>
              <input
                type="text"
                value={form.openingHours.weekends}
                onChange={(e) =>
                  setForm({
                    ...form,
                    openingHours: { ...form.openingHours, weekends: e.target.value },
                  })
                }
                className="w-full px-3 py-2 text-sm bg-[#FAF6F0] border border-[#E5DBD0] rounded-lg focus:outline-none focus:border-[#B84A2C]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#6E5A4F] mb-1">VAT Rate (%)</label>
              <input
                type="number"
                step="0.5"
                min={0}
                max={25}
                value={form.vatRate}
                onChange={(e) => setForm({ ...form, vatRate: Math.max(0, Number(e.target.value)) })}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#FAF6F0] border border-[#E5DBD0] rounded-lg focus:outline-none focus:border-[#B84A2C]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#6E5A4F] mb-1">
                Service Charge (%)
              </label>
              <input
                type="number"
                step="0.5"
                min={0}
                max={20}
                value={form.serviceChargeRate}
                onChange={(e) =>
                  setForm({ ...form, serviceChargeRate: Math.max(0, Number(e.target.value)) })
                }
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#FAF6F0] border border-[#E5DBD0] rounded-lg focus:outline-none focus:border-[#B84A2C]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#6E5A4F] mb-1">Currency</label>
              <select
                value={form.currencyCode}
                onChange={(e) =>
                  setForm({
                    ...form,
                    currencyCode: e.target.value,
                    currencySymbol: e.target.value === 'NGN' ? '₦' : '$',
                  })
                }
                className="w-full px-3 py-2 text-sm bg-[#FAF6F0] border border-[#E5DBD0] rounded-lg focus:outline-none focus:border-[#B84A2C]"
              >
                <option value="NGN">Nigerian Naira (₦ NGN)</option>
                <option value="USD">US Dollar ($ USD)</option>
              </select>
            </div>
          </div>
        </section>

        {/* Receipt Preferences */}
        <section className="bg-[#FFFDF9] border border-[#E5DBD0] rounded-2xl p-5 sm:p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-[#231712]">
            Receipt &amp; Kitchen Dispatch Preferences
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#6E5A4F] mb-1">Receipt Header</label>
              <input
                type="text"
                value={form.receiptHeader}
                onChange={(e) => setForm({ ...form, receiptHeader: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-[#FAF6F0] border border-[#E5DBD0] rounded-lg focus:outline-none focus:border-[#B84A2C]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#6E5A4F] mb-1">Receipt Footer</label>
              <input
                type="text"
                value={form.receiptFooter}
                onChange={(e) => setForm({ ...form, receiptFooter: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-[#FAF6F0] border border-[#E5DBD0] rounded-lg focus:outline-none focus:border-[#B84A2C]"
              />
            </div>
          </div>

          <div className="space-y-2.5 pt-1">
            <label className="flex items-center gap-2.5 text-sm text-[#231712] cursor-pointer">
              <input
                type="checkbox"
                checked={form.showTaxBreakdown}
                onChange={(e) => setForm({ ...form, showTaxBreakdown: e.target.checked })}
                className="accent-[#B84A2C]"
              />
              <span>Print itemized VAT and service charge lines on guest receipts</span>
            </label>
            <label className="flex items-center gap-2.5 text-sm text-[#231712] cursor-pointer">
              <input
                type="checkbox"
                checked={form.autoSendToKitchen}
                onChange={(e) => setForm({ ...form, autoSendToKitchen: e.target.checked })}
                className="accent-[#B84A2C]"
              />
              <span>Automatically dispatch new POS orders directly to Kitchen Display</span>
            </label>
          </div>

          <div className="pt-4 border-t border-[#E5DBD0] flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#B84A2C] hover:bg-[#9E3D22] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Save Settings</span>
            </button>
          </div>
        </section>
      </div>

      {/* Live Receipt Preview */}
      <aside className="lg:col-span-4 bg-[#FFFDF9] border border-[#E5DBD0] rounded-2xl p-5 lg:sticky lg:top-24">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display text-base font-semibold text-[#231712] flex items-center gap-2">
            <Printer className="w-4 h-4 text-[#B84A2C]" />
            Guest Receipt Preview
          </h3>
          <span className="text-[11px] font-mono text-[#2E7D5B] flex items-center gap-1">
            <Check className="w-3 h-3" /> Live
          </span>
        </div>

        <div className="bg-[#FAF6F0] border border-dashed border-[#CBBBA9] rounded-xl p-5 font-mono text-xs text-[#231712] space-y-3">
          <div className="text-center border-b border-dashed border-[#CBBBA9] pb-3">
            <p className="font-display text-base font-bold">{form.restaurantName}</p>
            <p className="text-[11px] text-[#6E5A4F] mt-0.5">{form.address}</p>
            <p className="text-[11px] text-[#6E5A4F]">{form.phone}</p>
            {form.receiptHeader && (
              <p className="text-[11px] text-[#231712] mt-2 italic">{form.receiptHeader}</p>
            )}
          </div>

          <div className="space-y-1.5 border-b border-dashed border-[#CBBBA9] pb-3">
            <div className="flex justify-between">
              <span>2× Smoky Party Jollof</span>
              <span className="tabular-nums">{formatNaira(21000, form.currencySymbol)}</span>
            </div>
            <div className="flex justify-between">
              <span>1× Spiced Zobo Carafe</span>
              <span className="tabular-nums">{formatNaira(3000, form.currencySymbol)}</span>
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-[#6E5A4F]">
              <span>Subtotal</span>
              <span className="tabular-nums">{formatNaira(sampleSubtotal, form.currencySymbol)}</span>
            </div>
            {form.showTaxBreakdown && (
              <>
                <div className="flex justify-between text-[#6E5A4F]">
                  <span>VAT ({form.vatRate}%)</span>
                  <span className="tabular-nums">{formatNaira(sampleVat, form.currencySymbol)}</span>
                </div>
                <div className="flex justify-between text-[#6E5A4F]">
                  <span>Service ({form.serviceChargeRate}%)</span>
                  <span className="tabular-nums">
                    {formatNaira(sampleService, form.currencySymbol)}
                  </span>
                </div>
              </>
            )}
            <div className="flex justify-between text-sm font-bold pt-2 border-t border-dashed border-[#CBBBA9]">
              <span>TOTAL ({form.currencyCode})</span>
              <span className="tabular-nums">{formatNaira(sampleTotal, form.currencySymbol)}</span>
            </div>
          </div>

          {form.receiptFooter && (
            <p className="text-center text-[11px] text-[#6E5A4F] pt-2 border-t border-dashed border-[#CBBBA9]">
              {form.receiptFooter}
            </p>
          )}
        </div>
      </aside>
    </form>
  );
}
