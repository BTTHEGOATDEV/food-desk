import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  Clock,
  Edit3,
  Phone,
  Plus,
  Search,
  Users,
  X,
} from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';
import { Reservation, ReservationStatus } from '../types/restaurant';

const STATUS_STYLE: Record<ReservationStatus, string> = {
  Pending: 'bg-[#FEF3E6] text-[#B45309]',
  Confirmed: 'bg-[#EAF4EE] text-[#2E7D5B]',
  Seated: 'bg-[#E5DBD0] text-[#231712]',
  Cancelled: 'bg-[#FCECE8] text-[#B84A2C]',
};

export function ReservationsPage() {
  const {
    reservations,
    tables,
    addReservation,
    updateReservation,
    updateReservationStatus,
    requestConfirm,
  } = useRestaurant();

  const [statusFilter, setStatusFilter] = useState<'All' | ReservationStatus>('All');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Reservation | null>(null);

  // Form
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [date, setDate] = useState('2026-12-11');
  const [time, setTime] = useState('19:30');
  const [guests, setGuests] = useState('4');
  const [tableId, setTableId] = useState(tables[0]?.id || '');
  const [specialRequests, setSpecialRequests] = useState('');
  const [status, setStatus] = useState<ReservationStatus>('Confirmed');

  const filtered = useMemo(() => {
    return reservations.filter((r) => {
      const matchesStatus = statusFilter === 'All' || r.status === statusFilter;
      const q = search.trim().toLowerCase();
      const matchesQuery =
        !q ||
        r.customerName.toLowerCase().includes(q) ||
        r.phone.toLowerCase().includes(q) ||
        r.tableNumber.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [reservations, statusFilter, search]);

  const openAdd = () => {
    setEditing(null);
    setCustomerName('');
    setPhone('+234 ');
    setDate('2026-12-11');
    setTime('19:30');
    setGuests('4');
    setTableId(tables.find((t) => t.status === 'Available')?.id || tables[0]?.id || '');
    setSpecialRequests('');
    setStatus('Confirmed');
    setModalOpen(true);
  };

  const openEdit = (res: Reservation) => {
    setEditing(res);
    setCustomerName(res.customerName);
    setPhone(res.phone);
    setDate(res.date);
    setTime(res.time);
    setGuests(String(res.guests));
    setTableId(res.tableId);
    setSpecialRequests(res.specialRequests);
    setStatus(res.status);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim()) return;
    const tbl = tables.find((t) => t.id === tableId) || tables[0];
    const payload = {
      customerName: customerName.trim(),
      phone: phone.trim(),
      date,
      time,
      guests: Math.max(1, Number(guests) || 2),
      tableId: tbl.id,
      tableNumber: tbl.number,
      specialRequests: specialRequests.trim(),
      status,
    };

    if (editing) {
      updateReservation({ ...payload, id: editing.id });
    } else {
      addReservation(payload);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-1.5 p-1 bg-[#F2EAE0] rounded-xl overflow-x-auto">
          {(['All', 'Confirmed', 'Pending', 'Seated', 'Cancelled'] as const).map((st) => {
            const count =
              st === 'All'
                ? reservations.length
                : reservations.filter((r) => r.status === st).length;
            return (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  statusFilter === st
                    ? 'bg-[#FFFDF9] text-[#231712] shadow-xs'
                    : 'text-[#6E5A4F] hover:text-[#231712]'
                }`}
              >
                {st} <span className="font-mono opacity-75 ml-1">{count}</span>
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
              placeholder="Search guest, phone, table..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-[#FFFDF9] border border-[#E5DBD0] rounded-lg focus:outline-none focus:border-[#B84A2C]"
            />
          </div>
          <button
            onClick={openAdd}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#B84A2C] hover:bg-[#9E3D22] text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New Reservation</span>
          </button>
        </div>
      </div>

      {/* Reservations Grid */}
      {filtered.length === 0 ? (
        <div className="bg-[#FFFDF9] border border-[#E5DBD0] rounded-2xl p-10 text-center">
          <p className="font-display text-lg font-semibold text-[#231712]">No reservations found</p>
          <p className="text-sm text-[#6E5A4F] mt-1">Create a table booking for upcoming dinner guests.</p>
          <button
            onClick={openAdd}
            className="mt-4 px-4 py-2 bg-[#B84A2C] text-white text-sm font-medium rounded-lg"
          >
            Add Reservation
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((res) => (
            <article
              key={res.id}
              className="bg-[#FFFDF9] border border-[#E5DBD0] rounded-2xl p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-lg font-semibold text-[#231712]">
                      {res.customerName}
                    </h2>
                    <p className="text-xs text-[#6E5A4F] flex items-center gap-1.5 mt-0.5 font-mono">
                      <Phone className="w-3 h-3" />
                      {res.phone}
                    </p>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-md text-xs font-semibold ${STATUS_STYLE[res.status]}`}>
                    {res.status}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2 p-3 rounded-xl bg-[#FAF6F0] border border-[#E5DBD0] text-xs">
                  <div>
                    <span className="text-[#6E5A4F] flex items-center gap-1">
                      <Calendar className="w-3 h-3" /> Date
                    </span>
                    <p className="font-mono font-semibold text-[#231712] mt-0.5 tabular-nums">
                      {res.date.slice(5)}
                    </p>
                  </div>
                  <div>
                    <span className="text-[#6E5A4F] flex items-center gap-1">
                      <Clock className="w-3 h-3" /> Time
                    </span>
                    <p className="font-mono font-semibold text-[#231712] mt-0.5 tabular-nums">
                      {res.time}
                    </p>
                  </div>
                  <div>
                    <span className="text-[#6E5A4F] flex items-center gap-1">
                      <Users className="w-3 h-3" /> Party
                    </span>
                    <p className="font-mono font-semibold text-[#231712] mt-0.5 tabular-nums">
                      {res.guests} · {res.tableNumber}
                    </p>
                  </div>
                </div>

                {res.specialRequests && (
                  <p className="mt-3 text-xs text-[#6E5A4F] leading-relaxed">
                    <span className="font-semibold text-[#231712]">Request:</span>{' '}
                    {res.specialRequests}
                  </p>
                )}
              </div>

              <div className="pt-3 border-t border-[#E5DBD0] flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  {res.status === 'Pending' && (
                    <button
                      onClick={() => updateReservationStatus(res.id, 'Confirmed')}
                      className="px-2.5 py-1.5 text-xs font-semibold bg-[#2E7D5B] text-white rounded-lg hover:bg-[#236348] transition-colors cursor-pointer flex items-center gap-1"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Confirm
                    </button>
                  )}
                  {(res.status === 'Confirmed' || res.status === 'Pending') && (
                    <button
                      onClick={() => updateReservationStatus(res.id, 'Seated')}
                      className="px-2.5 py-1.5 text-xs font-semibold bg-[#231712] text-white rounded-lg hover:bg-[#3A2820] transition-colors cursor-pointer"
                    >
                      Seat Guests
                    </button>
                  )}
                  {res.status !== 'Cancelled' && res.status !== 'Seated' && (
                    <button
                      onClick={() =>
                        requestConfirm({
                          title: `Cancel reservation for ${res.customerName}?`,
                          message: `Table ${res.tableNumber} at ${res.time} will be released.`,
                          confirmLabel: 'Cancel Booking',
                          destructive: true,
                          onConfirm: () => updateReservationStatus(res.id, 'Cancelled'),
                        })
                      }
                      className="px-2.5 py-1.5 text-xs font-semibold text-[#B84A2C] bg-[#FCECE8] rounded-lg hover:bg-[#F8DAD2] transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                  )}
                </div>

                <button
                  onClick={() => openEdit(res)}
                  className="p-1.5 rounded-lg text-[#6E5A4F] hover:text-[#231712] hover:bg-[#F2EAE0] transition-colors cursor-pointer"
                  aria-label={`Edit reservation for ${res.customerName}`}
                >
                  <Edit3 className="w-4 h-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#231712]/50 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg bg-[#FFFDF9] border border-[#E5DBD0] rounded-2xl shadow-xl overflow-hidden">
            <div className="px-5 py-4 bg-[#FAF6F0] border-b border-[#E5DBD0] flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-[#231712]">
                {editing ? 'Edit Reservation' : 'New Table Reservation'}
              </h2>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-[#6E5A4F] hover:bg-[#EDE3D6]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#6E5A4F] mb-1">Guest Name</label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Folake Adeyemi"
                    className="w-full px-3 py-2 text-sm bg-[#FAF6F0] border border-[#E5DBD0] rounded-lg focus:outline-none focus:border-[#B84A2C]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#6E5A4F] mb-1">Phone Number</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+234 803 ..."
                    className="w-full px-3 py-2 text-sm font-mono bg-[#FAF6F0] border border-[#E5DBD0] rounded-lg focus:outline-none focus:border-[#B84A2C]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-xs font-semibold text-[#6E5A4F] mb-1">Date</label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-2.5 py-2 text-xs font-mono bg-[#FAF6F0] border border-[#E5DBD0] rounded-lg focus:outline-none focus:border-[#B84A2C]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#6E5A4F] mb-1">Time</label>
                  <input
                    type="time"
                    required
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full px-2.5 py-2 text-xs font-mono bg-[#FAF6F0] border border-[#E5DBD0] rounded-lg focus:outline-none focus:border-[#B84A2C]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#6E5A4F] mb-1">Guests</label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={guests}
                    onChange={(e) => setGuests(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#FAF6F0] border border-[#E5DBD0] rounded-lg focus:outline-none focus:border-[#B84A2C]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#6E5A4F] mb-1">Table</label>
                  <select
                    value={tableId}
                    onChange={(e) => setTableId(e.target.value)}
                    className="w-full px-2.5 py-2 text-sm bg-[#FAF6F0] border border-[#E5DBD0] rounded-lg focus:outline-none focus:border-[#B84A2C]"
                  >
                    {tables.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.number} ({t.capacity}p)
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#6E5A4F] mb-1">Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as ReservationStatus)}
                  className="w-full px-3 py-2 text-sm bg-[#FAF6F0] border border-[#E5DBD0] rounded-lg focus:outline-none focus:border-[#B84A2C]"
                >
                  <option value="Confirmed">Confirmed</option>
                  <option value="Pending">Pending</option>
                  <option value="Seated">Seated</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#6E5A4F] mb-1">Special Requests</label>
                <textarea
                  rows={2}
                  value={specialRequests}
                  onChange={(e) => setSpecialRequests(e.target.value)}
                  placeholder="Dietary notes, celebration setup, seating preference..."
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
                  {editing ? 'Save Reservation' : 'Book Table'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
