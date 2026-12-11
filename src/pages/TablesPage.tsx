import { useMemo, useState } from 'react';
import {
  ChefHat,
  Check,
  Plus,
  Sparkles,
  User,
  Users,
} from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';
import { formatNaira } from '../data/seedData';
import { RestaurantTable, TableStatus, TableZone } from '../types/restaurant';

interface TablesPageProps {
  onNewOrderForTable: (tableId: string) => void;
}

const STATUS_META: Record<
  TableStatus,
  { surface: string; border: string; chair: string; text: string; badge: string }
> = {
  Available: {
    surface: 'bg-[#FFFDF9]',
    border: 'border-[#2E7D5B]',
    chair: 'bg-[#A7D3BE]',
    text: 'text-[#2E7D5B]',
    badge: 'bg-[#EAF4EE] text-[#2E7D5B]',
  },
  Occupied: {
    surface: 'bg-[#FCECE8]',
    border: 'border-[#B84A2C]',
    chair: 'bg-[#DCA191]',
    text: 'text-[#B84A2C]',
    badge: 'bg-[#FCECE8] text-[#B84A2C]',
  },
  Reserved: {
    surface: 'bg-[#FEF3E6]',
    border: 'border-[#D97736]',
    chair: 'bg-[#EDC5A1]',
    text: 'text-[#B45309]',
    badge: 'bg-[#FEF3E6] text-[#B45309]',
  },
  Cleaning: {
    surface: 'bg-[#EFE9E0]',
    border: 'border-[#8C7A6B]',
    chair: 'bg-[#C9BDB1]',
    text: 'text-[#6E5A4F]',
    badge: 'bg-[#E5DBD0] text-[#4A372E]',
  },
};

function FloorTableNode({
  table,
  isSelected,
  orderTotal,
  currencySymbol,
  onSelect,
}: {
  table: RestaurantTable;
  isSelected: boolean;
  orderTotal?: number;
  currencySymbol: string;
  onSelect: () => void;
}) {
  const style = STATUS_META[table.status];
  const isRect = table.shape === 'rectangle';
  const isRound = table.shape === 'round';

  const topChairs = isRect ? 3 : table.capacity >= 4 ? 2 : 1;
  const bottomChairs = isRect ? 3 : table.capacity >= 4 ? 2 : 1;

  return (
    <button
      type="button"
      onClick={onSelect}
      className={`group relative flex flex-col items-center justify-center p-2 transition-transform hover:-translate-y-0.5 cursor-pointer ${
        isRect ? 'col-span-2 sm:col-span-1' : ''
      }`}
    >
      {/* Top chairs */}
      <div className="flex items-center justify-center gap-3 mb-1.5">
        {Array.from({ length: topChairs }).map((_, idx) => (
          <span
            key={idx}
            className={`w-6 h-2 rounded-t-md ${style.chair} transition-colors`}
            aria-hidden="true"
          />
        ))}
      </div>

      {/* Table surface */}
      <div
        className={`relative flex flex-col items-center justify-center border-2 px-4 py-3 transition-shadow ${
          style.surface
        } ${style.border} ${
          isRound
            ? 'rounded-full w-32 h-32'
            : isRect
            ? 'rounded-2xl w-full min-w-[165px] h-28'
            : 'rounded-2xl w-32 h-32'
        } ${isSelected ? 'ring-3 ring-[#231712] shadow-md' : 'shadow-xs'}`}
      >
        <span className="font-mono text-base font-bold text-[#231712] tabular-nums">
          {table.number}
        </span>
        <span className={`text-[11px] font-semibold mt-0.5 ${style.text}`}>
          {table.status}
        </span>
        <span className="text-[10px] text-[#6E5A4F] mt-0.5 flex items-center gap-1">
          <Users className="w-2.5 h-2.5" />
          {table.capacity}
        </span>
        {table.customerName && (
          <span className="mt-1 text-[10px] font-medium text-[#231712] truncate max-w-[110px]">
            {table.customerName.split(' ')[0]}
            {orderTotal ? ` · ${formatNaira(orderTotal, currencySymbol)}` : ''}
          </span>
        )}
      </div>

      {/* Bottom chairs */}
      <div className="flex items-center justify-center gap-3 mt-1.5">
        {Array.from({ length: bottomChairs }).map((_, idx) => (
          <span
            key={idx}
            className={`w-6 h-2 rounded-b-md ${style.chair} transition-colors`}
            aria-hidden="true"
          />
        ))}
      </div>
    </button>
  );
}

export function TablesPage({ onNewOrderForTable }: TablesPageProps) {
  const {
    tables,
    orders,
    settings,
    updateTableStatus,
    assignOrderToTable,
    setActivePage,
  } = useRestaurant();

  const [selectedTableId, setSelectedTableId] = useState<string>(tables[0]?.id || '');
  const [zoneFilter, setZoneFilter] = useState<'All' | TableZone>('All');
  const [selectedOrderToAssign, setSelectedOrderToAssign] = useState<string>('');
  const [manualGuestName, setManualGuestName] = useState<string>('');

  const selectedTable = useMemo(
    () => tables.find((t) => t.id === selectedTableId) || tables[0],
    [tables, selectedTableId]
  );

  const assignedOrder = useMemo(
    () =>
      selectedTable?.assignedOrderId
        ? orders.find((o) => o.id === selectedTable.assignedOrderId)
        : undefined,
    [selectedTable, orders]
  );

  const openUnassignedOrders = useMemo(
    () =>
      orders.filter(
        (o) =>
          o.status !== 'Completed' &&
          (!o.tableId || o.tableId !== selectedTable?.id)
      ),
    [orders, selectedTable]
  );

  const counts = useMemo(
    () => ({
      Available: tables.filter((t) => t.status === 'Available').length,
      Occupied: tables.filter((t) => t.status === 'Occupied').length,
      Reserved: tables.filter((t) => t.status === 'Reserved').length,
      Cleaning: tables.filter((t) => t.status === 'Cleaning').length,
    }),
    [tables]
  );

  const visibleZones: TableZone[] =
    zoneFilter === 'All'
      ? ['Main Dining Hall', 'Terrace Lounge', 'Private Courtyard']
      : [zoneFilter];

  return (
    <div className="space-y-6">
      {/* Top Status Legend & Zone Tabs */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-1.5 p-1 bg-[#F2EAE0] rounded-xl overflow-x-auto">
          {(['All', 'Main Dining Hall', 'Terrace Lounge', 'Private Courtyard'] as const).map(
            (zone) => (
              <button
                key={zone}
                onClick={() => setZoneFilter(zone)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  zoneFilter === zone
                    ? 'bg-[#FFFDF9] text-[#231712] shadow-xs'
                    : 'text-[#6E5A4F] hover:text-[#231712]'
                }`}
              >
                {zone}
              </button>
            )
          )}
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs">
          {(['Available', 'Occupied', 'Reserved', 'Cleaning'] as TableStatus[]).map((st) => (
            <div key={st} className="flex items-center gap-2">
              <span className={`px-2 py-0.5 rounded font-semibold ${STATUS_META[st].badge}`}>
                {st}
              </span>
              <span className="font-mono font-semibold text-[#231712] tabular-nums">
                {counts[st]}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Floor Plan + Table Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Visual Architectural Floor Plan */}
        <div className="lg:col-span-8 space-y-5">
          {visibleZones.map((zone) => {
            const zoneTables = tables.filter((t) => t.zone === zone);
            return (
              <section
                key={zone}
                className="bg-[#F4ECE1] border border-[#E5DBD0] rounded-2xl p-5 relative overflow-hidden"
              >
                {/* Architectural Zone Header */}
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#E5DBD0]">
                  <div>
                    <h2 className="font-display text-lg font-semibold text-[#231712]">{zone}</h2>
                    <p className="text-xs text-[#6E5A4F]">
                      {zone === 'Main Dining Hall'
                        ? 'Adjacent to Kitchen Pass & Main Bar'
                        : zone === 'Terrace Lounge'
                        ? 'Open-air evening seating facing Adeola Odeku'
                        : 'Semi-private courtyard for group dining'}
                    </p>
                  </div>
                  <span className="text-xs font-mono text-[#6E5A4F] tabular-nums">
                    {zoneTables.filter((t) => t.status === 'Occupied').length}/{zoneTables.length}{' '}
                    occupied
                  </span>
                </div>

                {/* Spatial Floor Feature Marker */}
                {zone === 'Main Dining Hall' && (
                  <div className="mb-4 py-1.5 px-3 bg-[#231712] text-[#FAF6F0] rounded-lg text-[11px] font-medium flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <ChefHat className="w-3.5 h-3.5 text-[#D97736]" />
                      Kitchen Pass &amp; Service Counter
                    </span>
                    <span className="text-[#C7B8AC]">Entrance →</span>
                  </div>
                )}

                {/* Tables Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 place-items-center py-2">
                  {zoneTables.map((table) => {
                    const ord = table.assignedOrderId
                      ? orders.find((o) => o.id === table.assignedOrderId)
                      : undefined;
                    return (
                      <FloorTableNode
                        key={table.id}
                        table={table}
                        isSelected={selectedTable?.id === table.id}
                        orderTotal={ord?.totalAmount}
                        currencySymbol={settings.currencySymbol}
                        onSelect={() => setSelectedTableId(table.id)}
                      />
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>

        {/* Selected Table Inspector */}
        <aside className="lg:col-span-4 bg-[#FFFDF9] border border-[#E5DBD0] rounded-2xl overflow-hidden lg:sticky lg:top-24">
          {selectedTable && (
            <div>
              <div className="p-5 bg-[#FAF6F0] border-b border-[#E5DBD0] flex items-center justify-between">
                <div>
                  <p className="text-xs text-[#6E5A4F]">{selectedTable.zone}</p>
                  <h3 className="font-display text-2xl font-bold text-[#231712] mt-0.5">
                    Table {selectedTable.number}
                  </h3>
                </div>
                <span
                  className={`px-3 py-1 rounded-lg text-xs font-semibold ${STATUS_META[selectedTable.status].badge}`}
                >
                  {selectedTable.status}
                </span>
              </div>

              <div className="p-5 space-y-5">
                <div className="flex items-center justify-between text-sm pb-4 border-b border-[#E5DBD0]">
                  <span className="text-[#6E5A4F]">Seating Capacity</span>
                  <span className="font-mono font-semibold text-[#231712] tabular-nums">
                    {selectedTable.capacity} guests ({selectedTable.shape})
                  </span>
                </div>

                {/* Change Status */}
                <div>
                  <p className="text-xs font-semibold text-[#6E5A4F] mb-2">Change Table Status</p>
                  <div className="grid grid-cols-2 gap-2">
                    {(['Available', 'Occupied', 'Reserved', 'Cleaning'] as TableStatus[]).map(
                      (status) => {
                        const active = selectedTable.status === status;
                        return (
                          <button
                            key={status}
                            onClick={() =>
                              updateTableStatus(
                                selectedTable.id,
                                status,
                                status === 'Occupied' || status === 'Reserved'
                                  ? manualGuestName.trim() || selectedTable.customerName || 'Walk-in Guest'
                                  : undefined
                              )
                            }
                            className={`py-2 px-3 rounded-lg text-xs font-semibold border transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                              active
                                ? 'bg-[#231712] text-white border-[#231712]'
                                : 'bg-[#FAF6F0] text-[#231712] border-[#E5DBD0] hover:bg-[#F2EAE0]'
                            }`}
                          >
                            {active && <Check className="w-3.5 h-3.5" />}
                            <span>{status}</span>
                          </button>
                        );
                      }
                    )}
                  </div>
                </div>

                {/* Guest Info / Quick Seat */}
                <div className="space-y-2 pt-2 border-t border-[#E5DBD0]">
                  <label className="block text-xs font-semibold text-[#6E5A4F]">
                    Guest / Party Name
                  </label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <User className="w-4 h-4 text-[#6E5A4F] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={manualGuestName}
                        onChange={(e) => setManualGuestName(e.target.value)}
                        placeholder={selectedTable.customerName || 'Enter guest name...'}
                        className="w-full pl-9 pr-3 py-2 text-sm bg-[#FAF6F0] border border-[#E5DBD0] rounded-lg focus:outline-none focus:border-[#B84A2C]"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (!manualGuestName.trim()) return;
                        updateTableStatus(
                          selectedTable.id,
                          selectedTable.status === 'Available' ? 'Occupied' : selectedTable.status,
                          manualGuestName.trim()
                        );
                        setManualGuestName('');
                      }}
                      className="px-3 py-2 text-xs font-semibold bg-[#F2EAE0] hover:bg-[#E5DBD0] text-[#231712] rounded-lg transition-colors cursor-pointer"
                    >
                      Set
                    </button>
                  </div>
                  {selectedTable.customerName && (
                    <p className="text-xs text-[#6E5A4F]">
                      Current guest:{' '}
                      <span className="font-semibold text-[#231712]">
                        {selectedTable.customerName}
                      </span>
                    </p>
                  )}
                </div>

                {/* Assigned Order Details */}
                <div className="pt-3 border-t border-[#E5DBD0] space-y-3">
                  <p className="text-xs font-semibold text-[#6E5A4F]">Assigned Order</p>
                  {assignedOrder ? (
                    <div className="p-3.5 rounded-xl bg-[#FAF6F0] border border-[#E5DBD0] space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold text-sm text-[#231712]">
                          {assignedOrder.orderNumber}
                        </span>
                        <span className="text-xs font-semibold text-[#B84A2C]">
                          {assignedOrder.status}
                        </span>
                      </div>
                      <p className="text-xs text-[#6E5A4F]">
                        {assignedOrder.items.reduce((s, i) => s + i.quantity, 0)} items ·{' '}
                        <span className="font-mono font-semibold text-[#231712] tabular-nums">
                          {formatNaira(assignedOrder.totalAmount, settings.currencySymbol)}
                        </span>
                      </p>
                      <button
                        onClick={() => setActivePage('orders')}
                        className="w-full py-2 text-xs font-semibold text-[#231712] bg-[#FFFDF9] border border-[#E5DBD0] rounded-lg hover:bg-[#F2EAE0] transition-colors cursor-pointer"
                      >
                        View Order Ticket
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      <button
                        onClick={() => onNewOrderForTable(selectedTable.id)}
                        className="w-full py-2.5 px-4 rounded-lg bg-[#B84A2C] hover:bg-[#9E3D22] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        <span>New Order for {selectedTable.number}</span>
                      </button>

                      {openUnassignedOrders.length > 0 && (
                        <div className="flex gap-2">
                          <select
                            value={selectedOrderToAssign}
                            onChange={(e) => setSelectedOrderToAssign(e.target.value)}
                            className="flex-1 px-2.5 py-2 text-xs bg-[#FAF6F0] border border-[#E5DBD0] rounded-lg focus:outline-none focus:border-[#B84A2C]"
                          >
                            <option value="">Assign existing order...</option>
                            {openUnassignedOrders.map((o) => (
                              <option key={o.id} value={o.id}>
                                {o.orderNumber} · {o.customerName}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            disabled={!selectedOrderToAssign}
                            onClick={() => {
                              if (selectedOrderToAssign) {
                                assignOrderToTable(selectedTable.id, selectedOrderToAssign);
                                setSelectedOrderToAssign('');
                              }
                            }}
                            className="px-3 py-2 text-xs font-semibold bg-[#231712] text-white rounded-lg disabled:opacity-40 cursor-pointer"
                          >
                            Assign
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {selectedTable.status === 'Cleaning' && (
                    <button
                      onClick={() => updateTableStatus(selectedTable.id, 'Available')}
                      className="w-full py-2 px-3 rounded-lg bg-[#2E7D5B] hover:bg-[#236348] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Mark Table Clean &amp; Available</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
