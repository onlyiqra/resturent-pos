import React, { useState, useMemo } from 'react';
import { User, UserRole } from '../types';
import { Plus, UserCheck, Shield, Clock, TrendingUp, Award, AwardIcon, Trash2 } from 'lucide-react';

interface StaffProps {
  staffList: User[];
  onAddStaff: (member: User) => void;
  onUpdateStaff: (member: User) => void;
  onDeleteStaff: (id: string) => void;
  currencySymbol: string;
}

export default function StaffManagement({
  staffList,
  onAddStaff,
  onUpdateStaff,
  onDeleteStaff,
  currencySymbol
}: StaffProps) {
  // Editing state
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form parameters
  const [username, setUsername] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<UserRole>('waiter');
  const [shiftStart, setShiftStart] = useState('09:00');
  const [shiftEnd, setShiftEnd] = useState('17:00');

  // Find high performer (Max sales accumulated)
  const highPerformer = useMemo(() => {
    if (staffList.length === 0) return null;
    return [...staffList].sort((a,b) => b.salesPerformance - a.salesPerformance)[0];
  }, [staffList]);

  const handleEditClick = (member: User) => {
    setEditingId(member.id);
    setUsername(member.username);
    setName(member.name);
    setRole(member.role);
    setShiftStart(member.shiftStart || '09:00');
    setShiftEnd(member.shiftEnd || '17:00');
  };

  const handleClearForm = () => {
    setEditingId(null);
    setUsername('');
    setName('');
    setRole('waiter');
    setShiftStart('09:00');
    setShiftEnd('17:00');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim() || !username.trim()) {
      alert('Fill all required staff fields!');
      return;
    }

    const payload: User = {
      id: editingId || `staff-${Date.now()}`,
      username: username.trim().toLowerCase(),
      name: name.trim(),
      role,
      shiftStart,
      shiftEnd,
      salesPerformance: editingId ? (staffList.find(s => s.id === editingId)?.salesPerformance || 0) : 0,
      ordersHandled: editingId ? (staffList.find(s => s.id === editingId)?.ordersHandled || 0) : 0
    };

    if (editingId) {
      onUpdateStaff(payload);
      alert('Employee shift and registry parameters updated.');
    } else {
      onAddStaff(payload);
      alert('New staff member added to active roster.');
    }

    handleClearForm();
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to remove this employee from workspace directories?')) {
      onDeleteStaff(id);
      alert('Employee record deleted from system database.');
      if (editingId === id) handleClearForm();
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      
      {/* LEFT COLUMN: ROSTER LIST */}
      <div className="xl:col-span-8 space-y-6">
        
        {/* KPI Performance block */}
        {highPerformer && (
          <div className="bg-gradient-to-r from-gold-900/40 via-navy-900 to-navy-900 border border-gold-400/30 rounded-2xl p-6 flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-4">
              <div className="p-4 rounded-full bg-gold-500/20 text-gold-500 border border-gold-500/20 animate-pulse">
                👑
              </div>
              <div>
                <span className="text-[10px] text-gold-400 font-bold uppercase tracking-widest block">Team High-velocity Performer</span>
                <h3 className="text-lg font-bold text-white">{highPerformer.name}</h3>
                <p className="text-xs text-gray-400">Handled {highPerformer.ordersHandled} cash logs with top rating</p>
              </div>
            </div>

            <div className="text-right">
              <span className="text-xs text-gray-400">Sum Accumulated Revenue:</span>
              <div className="text-gold-400 font-mono font-extrabold text-xl">
                {currencySymbol} {highPerformer.salesPerformance.toLocaleString()}
              </div>
            </div>
          </div>
        )}

        {/* Staff grid list */}
        <div className="bg-navy-900 border border-gold-950 rounded-2xl p-5">
          <h3 className="text-md font-bold text-white mb-4">Workspace Employee Directory</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {staffList.map((member) => {
              const isHighPower = highPerformer?.id === member.id;

              return (
                <div 
                  key={member.id} 
                  className={`bg-navy-950 p-4 rounded-2xl border transition flex flex-col justify-between ${
                    isHighPower ? 'border-gold-500' : 'border-gold-950/20 hover:border-gold-800/10'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl bg-navy-900 border border-navy-850 w-10 h-10 rounded-full flex items-center justify-center">
                        {member.role === 'admin' ? '🛡️' : member.role === 'manager' ? '💼' : member.role === 'cashier' ? '💵' : '🤵'}
                      </span>
                      <div>
                        <h4 className="text-xs font-bold text-white leading-tight">{member.name}</h4>
                        <span className="text-[9px] text-gold-400 uppercase tracking-widest font-semibold font-mono">
                          {member.role} (u: {member.username})
                        </span>
                      </div>
                    </div>

                    <div className="text-right text-[10px] text-gray-500">
                      <span>Shift Timings</span>
                      <p className="font-mono text-white mt-0.5">{member.shiftStart || '09:00'} - {member.shiftEnd || '17:00'}</p>
                    </div>
                  </div>

                  <div className="mt-4 pt-3.5 border-t border-navy-900 flex justify-between items-center">
                    <div className="text-left font-mono">
                      <span className="text-[9px] text-gray-500 uppercase">Revenue contribution</span>
                      <p className="text-xs font-bold text-gold-400">{currencySymbol} {member.salesPerformance.toLocaleString()}</p>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEditClick(member)}
                        className="text-[11px] bg-navy-900 hover:bg-gold-500 hover:text-navy-950 border border-gold-900/15 p-1 px-2 rounded-lg transition"
                      >
                        Adjust
                      </button>
                      
                      {/* Prevent self delete or last fallback */}
                      {member.username !== 'admin' && (
                        <button
                          onClick={() => handleDelete(member.id)}
                          className="text-[11px] bg-navy-900 hover:bg-red-950 p-1 px-2 border border-navy-850 text-red-400 rounded-lg transition"
                        >
                          Revoke
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: DETAIL FORM (Add / Edit) */}
      <div className="xl:col-span-4 bg-navy-900 border border-gold-950 rounded-2xl p-5 shadow-2xl">
        <h4 className="text-sm font-bold text-white pb-3 border-b border-navy-950 mb-4 flex items-center gap-1.5">
          <UserCheck className="text-gold-500" size={16} />
          {editingId ? 'Modify Shift parameters' : 'Fulfill Employee Registry'}
        </h4>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs font-sans">
          
          <div>
            <label className="block text-gray-400 uppercase tracking-wider mb-1 font-semibold">Username credentials *</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. cashierno1"
              required
              className="w-full bg-navy-950 border border-gold-900/10 rounded-lg p-2.5 text-white outline-none focus:ring-1 focus:ring-gold-500"
            />
          </div>

          <div>
            <label className="block text-gray-400 uppercase tracking-wider mb-1 font-semibold font-sans">Full Human Name *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Amir Bilal Shah"
              required
              className="w-full bg-navy-950 border border-gold-900/10 rounded-lg p-2.5 text-white outline-none focus:ring-1 focus:ring-gold-500"
            />
          </div>

          <div>
            <label className="block text-gray-400 uppercase tracking-wider mb-1 font-semibold">Active Role / Permissions</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
              className="w-full bg-navy-950 border border-gold-900/10 rounded-lg p-2.5 text-white"
            >
              <option value="admin">🛡️ Administrator (Full controls)</option>
              <option value="manager">💼 Manager (Operational menus / audits)</option>
              <option value="cashier">💵 Cashier (Transaction checkout drawers)</option>
              <option value="waiter">🤵 Waiter (POS Ordering grids)</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-gray-400 uppercase tracking-wider mb-1 font-semibold">Shift Start</label>
              <input
                type="text"
                value={shiftStart}
                onChange={(e) => setShiftStart(e.target.value)}
                placeholder="09:00"
                className="w-full bg-navy-950 border border-gold-900/10 rounded-lg p-2.5 text-white font-mono text-center text-xs"
              />
            </div>

            <div>
              <label className="block text-gray-400 uppercase tracking-wider mb-1 font-semibold">Shift End</label>
              <input
                type="text"
                value={shiftEnd}
                onChange={(e) => setShiftEnd(e.target.value)}
                placeholder="17:00"
                className="w-full bg-navy-950 border border-gold-900/10 rounded-lg p-2.5 text-white font-mono text-center text-xs"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-navy-950 flex gap-2">
            {editingId && (
              <button
                type="button"
                onClick={handleClearForm}
                className="flex-1 py-2.5 rounded-lg border border-gold-900/15 text-gray-400 hover:text-white bg-navy-950 hover:bg-navy-950 text-xs font-semibold"
              >
                Close Cancel
              </button>
            )}
            <button
              type="submit"
              className="flex-1 bg-gradient-to-r from-gold-600 to-gold-500 hover:from-gold-500 hover:to-gold-400 text-navy-950 font-bold py-2.5 rounded-lg text-xs hover:scale-[1.01] transition"
            >
              Fulfill Staff Register
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
