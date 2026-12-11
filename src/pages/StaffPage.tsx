import React, { useMemo, useState } from 'react';
import { Clock, Edit3, Phone, Plus, Search, Trash2, X } from 'lucide-react';
import { useRestaurant } from '../context/RestaurantContext';
import { StaffMember, StaffRole, StaffWorkStatus } from '../types/restaurant';

const STATUS_STYLE: Record<StaffWorkStatus, string> = {
  'On Duty': 'bg-[#EAF4EE] text-[#2E7D5B]',
  'On Break': 'bg-[#FEF3E6] text-[#B45309]',
  'Off Duty': 'bg-[#E5DBD0] text-[#6E5A4F]',
};

const ROLE_STYLE: Record<StaffRole, string> = {
  Chef: 'text-[#B84A2C]',
  Waiter: 'text-[#D97736]',
  Cashier: 'text-[#2E7D5B]',
  Manager: 'text-[#231712]',
};

export function StaffPage() {
  const {
    staff,
    addStaffMember,
    updateStaffMember,
    updateStaffStatus,
    deleteStaffMember,
    requestConfirm,
  } = useRestaurant();

  const [roleFilter, setRoleFilter] = useState<'All' | StaffRole>('All');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<StaffMember | null>(null);

  const [name, setName] = useState('');
  const [role, setRole] = useState<StaffRole>('Waiter');
  const [phone, setPhone] = useState('+234 ');
  const [email, setEmail] = useState('');
  const [shift, setShift] = useState('11:00 AM – 09:00 PM');
  const [status, setStatus] = useState<StaffWorkStatus>('On Duty');
  const [assignment, setAssignment] = useState('');

  const filtered = useMemo(() => {
    return staff.filter((m) => {
      const matchesRole = roleFilter === 'All' || m.role === roleFilter;
      const q = search.trim().toLowerCase();
      const matchesQuery =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.assignment.toLowerCase().includes(q) ||
        m.role.toLowerCase().includes(q);
      return matchesRole && matchesQuery;
    });
  }, [staff, roleFilter, search]);

  const openAdd = () => {
    setEditing(null);
    setName('');
    setRole('Waiter');
    setPhone('+234 ');
    setEmail('');
    setShift('11:00 AM – 09:00 PM');
    setStatus('On Duty');
    setAssignment('');
    setModalOpen(true);
  };

  const openEdit = (member: StaffMember) => {
    setEditing(member);
    setName(member.name);
    setRole(member.role);
    setPhone(member.phone);
    setEmail(member.email);
    setShift(member.shift);
    setStatus(member.status);
    setAssignment(member.assignment);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (editing) {
      updateStaffMember({
        ...editing,
        name: name.trim(),
        role,
        phone: phone.trim(),
        email: email.trim(),
        shift: shift.trim(),
        status,
        assignment: assignment.trim(),
      });
    } else {
      addStaffMember({
        name: name.trim(),
        role,
        phone: phone.trim(),
        email: email.trim(),
        shift: shift.trim(),
        status,
        assignment: assignment.trim() || 'General Floor Support',
      });
    }
    setModalOpen(false);
  };

  const getInitials = (fullName: string) =>
    fullName
      .replace(/^Chef\s+/i, '')
      .split(' ')
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase();

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-1.5 p-1 bg-[#F2EAE0] rounded-xl overflow-x-auto">
          {(['All', 'Waiter', 'Chef', 'Cashier', 'Manager'] as const).map((r) => {
            const count =
              r === 'All' ? staff.length : staff.filter((s) => s.role === r).length;
            return (
              <button
                key={r}
                onClick={() => setRoleFilter(r)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  roleFilter === r
                    ? 'bg-[#FFFDF9] text-[#231712] shadow-xs'
                    : 'text-[#6E5A4F] hover:text-[#231712]'
                }`}
              >
                {r === 'All' ? 'All Team' : `${r}s`}{' '}
                <span className="font-mono opacity-75 ml-1">{count}</span>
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
              placeholder="Search staff or station..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-[#FFFDF9] border border-[#E5DBD0] rounded-lg focus:outline-none focus:border-[#B84A2C]"
            />
          </div>
          <button
            onClick={openAdd}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#B84A2C] hover:bg-[#9E3D22] text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Staff</span>
          </button>
        </div>
      </div>

      {/* Staff Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filtered.map((member) => (
          <article
            key={member.id}
            className="bg-[#FFFDF9] border border-[#E5DBD0] rounded-2xl p-5 flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-[#231712] text-[#FAF6F0] font-display font-bold text-sm flex items-center justify-center shrink-0">
                    {getInitials(member.name)}
                  </div>
                  <div>
                    <h2 className="font-display text-base font-bold text-[#231712]">
                      {member.name}
                    </h2>
                    <p className={`text-xs font-semibold ${ROLE_STYLE[member.role]}`}>
                      {member.role}
                    </p>
                  </div>
                </div>
                <span className={`px-2.5 py-0.5 rounded-md text-xs font-semibold ${STATUS_STYLE[member.status]}`}>
                  {member.status}
                </span>
              </div>

              <div className="mt-4 p-3 rounded-xl bg-[#FAF6F0] border border-[#E5DBD0] space-y-1.5 text-xs">
                <p className="text-[#6E5A4F]">
                  Station / Tables:{' '}
                  <span className="font-semibold text-[#231712]">{member.assignment}</span>
                </p>
                <p className="text-[#6E5A4F] flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  <span className="font-mono">{member.shift}</span>
                </p>
                <p className="text-[#6E5A4F] flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5" />
                  <span className="font-mono">{member.phone}</span>
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-[#E5DBD0] flex items-center justify-between gap-2">
              <select
                value={member.status}
                onChange={(e) => updateStaffStatus(member.id, e.target.value as StaffWorkStatus)}
                aria-label={`Work status for ${member.name}`}
                className="px-2.5 py-1.5 text-xs font-medium bg-[#FAF6F0] border border-[#E5DBD0] rounded-lg focus:outline-none focus:border-[#B84A2C]"
              >
                <option value="On Duty">On Duty</option>
                <option value="On Break">On Break</option>
                <option value="Off Duty">Off Duty</option>
              </select>

              <div className="flex items-center gap-1.5">
                <span className="text-xs font-mono text-[#6E5A4F] mr-1 tabular-nums">
                  {member.ordersHandled} tickets
                </span>
                <button
                  onClick={() => openEdit(member)}
                  className="p-1.5 rounded-lg text-[#6E5A4F] hover:text-[#231712] hover:bg-[#F2EAE0]"
                  aria-label={`Edit ${member.name}`}
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  onClick={() =>
                    requestConfirm({
                      title: `Remove ${member.name}?`,
                      message: 'This removes the team member from the active staff roster.',
                      confirmLabel: 'Remove',
                      destructive: true,
                      onConfirm: () => deleteStaffMember(member.id),
                    })
                  }
                  className="p-1.5 rounded-lg text-[#6E5A4F] hover:text-[#B84A2C] hover:bg-[#FCECE8]"
                  aria-label={`Delete ${member.name}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </article>
        ))}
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
                {editing ? 'Edit Staff Profile' : 'Add Team Member'}
              </h2>
              <button onClick={() => setModalOpen(false)} className="p-1.5 rounded-lg text-[#6E5A4F]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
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
                  <label className="block text-xs font-semibold text-[#6E5A4F] mb-1">Role</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as StaffRole)}
                    className="w-full px-3 py-2 text-sm bg-[#FAF6F0] border border-[#E5DBD0] rounded-lg focus:outline-none focus:border-[#B84A2C]"
                  >
                    <option value="Waiter">Waiter</option>
                    <option value="Chef">Chef</option>
                    <option value="Cashier">Cashier</option>
                    <option value="Manager">Manager</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#6E5A4F] mb-1">Work Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as StaffWorkStatus)}
                    className="w-full px-3 py-2 text-sm bg-[#FAF6F0] border border-[#E5DBD0] rounded-lg focus:outline-none focus:border-[#B84A2C]"
                  >
                    <option value="On Duty">On Duty</option>
                    <option value="On Break">On Break</option>
                    <option value="Off Duty">Off Duty</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#6E5A4F] mb-1">Phone</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono bg-[#FAF6F0] border border-[#E5DBD0] rounded-lg focus:outline-none focus:border-[#B84A2C]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#6E5A4F] mb-1">Shift Hours</label>
                  <input
                    type="text"
                    value={shift}
                    onChange={(e) => setShift(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#FAF6F0] border border-[#E5DBD0] rounded-lg focus:outline-none focus:border-[#B84A2C]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#6E5A4F] mb-1">
                  Assigned Tables / Kitchen Station
                </label>
                <input
                  type="text"
                  value={assignment}
                  onChange={(e) => setAssignment(e.target.value)}
                  placeholder="e.g. Tables T1–T4 or Charcoal Grill Station"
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
                  Save Staff
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
