import { useState, useEffect } from 'react';
import { Layers, CheckCircle2, AlertTriangle, Coffee, Timer, Sparkles } from 'lucide-react';
import { Table, TableStatus } from '../types';

interface TableManagementProps {
  tables: Table[];
  onTableAction: (tableId: number, status: TableStatus) => void;
  onTableSelect: (tableId: number) => void;
  onTableMerge: (sourceId: number, targetId: number) => void;
  currencySymbol: string;
}

export default function TableManagement({
  tables,
  onTableAction,
  onTableSelect,
  onTableMerge,
  currencySymbol
}: TableManagementProps) {
  const [selectedTable, setSelectedTable] = useState<Table | null>(null);
  const [mergeSource, setMergeSource] = useState<number | null>(null);
  const [minutesCounter, setMinutesCounter] = useState(0);

  // Live timer tick to update occupied durations reactively
  useEffect(() => {
    const timer = setInterval(() => {
      setMinutesCounter(prev => prev + 1);
    }, 15000); // refresh time readings every 15 seconds
    return () => clearInterval(timer);
  }, []);

  const calculateDuration = (occupiedSince?: string) => {
    if (!occupiedSince) return null;
    const diffMs = Date.now() - new Date(occupiedSince).getTime();
    const diffMins = Math.floor(diffMs / 60000);
    return diffMins;
  };

  const handleMergeSubmit = (targetId: number) => {
    if (mergeSource && mergeSource !== targetId) {
      onTableMerge(mergeSource, targetId);
      setMergeSource(null);
      setSelectedTable(null);
    }
  };

  // Get color configurations by status
  const getStatusConfig = (status: TableStatus) => {
    switch (status) {
      case 'available':
        return {
          bg: 'bg-green-950/20 hover:bg-green-950/30 border-green-500/40 text-green-400',
          badge: 'bg-green-500/20 text-green-400 border-green-500/30',
          label: 'Available'
        };
      case 'occupied':
        return {
          bg: 'bg-red-950/20 hover:bg-red-950/30 border-red-500/40 text-red-400',
          badge: 'bg-red-500/20 text-red-400 border-red-500/30',
          label: 'Occupied'
        };
      case 'reserved':
        return {
          bg: 'bg-amber-950/20 hover:bg-amber-950/30 border-amber-500/40 text-amber-400',
          badge: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
          label: 'Reserved'
        };
      case 'cleaning':
        return {
          bg: 'bg-slate-800/30 hover:bg-slate-800/40 border-slate-500/40 text-slate-400',
          badge: 'bg-slate-500/20 text-slate-400 border-slate-500/30',
          label: 'Cleaning'
        };
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Guest Table Floor Plan</h1>
          <p className="text-gray-400 mt-1">Manage guest floor layouts, visual timers, and merges</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-full bg-green-500/10 border border-green-500/20 text-green-400">
            <span className="w-2.5 h-2.5 rounded-full bg-green-500"></span>
            Available
          </div>
          <div className="flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-full bg-red-500/10 border border-red-500/20 text-red-400">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500"></span>
            Occupied
          </div>
          <div className="flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
            Reserved
          </div>
          <div className="flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-full bg-slate-500/10 border border-slate-500/20 text-slate-400">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-400"></span>
            Cleaning
          </div>
        </div>
      </div>

      {/* Grid Floor plan */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
        {tables.map((table) => {
          const config = getStatusConfig(table.status);
          const duration = calculateDuration(table.occupiedSince);

          return (
            <div
              key={table.id}
              onClick={() => setSelectedTable(table)}
              className={`cursor-pointer group flex flex-col justify-between p-5 rounded-2xl border-2 transition-all min-h-[140px] relative overflow-hidden ${config.bg} hover:scale-[1.02] shadow-lg`}
            >
              {/* Backglow element */}
              <div className="absolute -right-6 -bottom-6 text-7xl font-bold opacity-5 select-none font-mono group-hover:scale-110 transition-transform">
                {table.id}
              </div>

              <div className="flex justify-between items-start z-10">
                <span className="text-xl font-bold tracking-tight text-white group-hover:text-gold-400 transition-colors">
                  {table.name}
                </span>
                <span className={`text-[10px] px-2 py-0.5 rounded-md font-semibold font-sans border ${config.badge}`}>
                  {config.label}
                </span>
              </div>

              {/* Status details & Table merges */}
              <div className="z-10 mt-4 space-y-1">
                {table.mergedWith && table.mergedWith.length > 0 && (
                  <div className="text-[10px] text-gold-400 font-semibold flex items-center gap-1.5">
                    <Layers size={11} />
                    Merged: T{table.mergedWith.join(', T')}
                  </div>
                )}

                {duration !== null && (
                  <div className="text-[11px] font-mono text-gray-400 flex items-center gap-1">
                    <Timer size={12} className={duration >= 45 ? 'text-red-400 animate-pulse' : 'text-gold-400'} />
                    {duration}m seated
                  </div>
                )}
              </div>

              {/* Action hints */}
              <div className="mt-3 text-[10px] text-gray-500 font-semibold uppercase tracking-wider group-hover:text-gold-400/80 transition-colors z-10 flex items-center gap-0.5">
                Manage Table <Sparkles size={10} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Interactive Detail Modal Drawer */}
      {selectedTable && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-navy-900 border border-gold-800/40 rounded-2xl w-full max-w-md p-6 relative shadow-2xl overflow-hidden gold-glow">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-xl font-extrabold text-white">{selectedTable.name} Command</h3>
                <p className="text-xs text-gold-400 mt-1">Status management & POS integration</p>
              </div>
              <button
                onClick={() => { setSelectedTable(null); setMergeSource(null); }}
                className="text-gray-400 hover:text-white text-xl p-1 bg-navy-950 rounded-lg hover:border-gold-500/30 border border-transparent transition"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 my-6">
              {/* Table Seated details */}
              <div className="p-4 bg-navy-950 rounded-xl border border-gold-900/10 space-y-2">
                <div className="flex justify-between text-xs text-gray-400">
                  <span>Capacity Level:</span>
                  <span className="font-semibold text-white">4 Seats standard</span>
                </div>
                <div className="flex justify-between text-xs text-gray-400">
                  <span>Current Status:</span>
                  <span className="font-semibold text-gold-400 uppercase">{selectedTable.status}</span>
                </div>
                {selectedTable.occupiedSince && (
                  <div className="flex justify-between text-xs text-gray-400">
                    <span>Occupied Duration:</span>
                    <span className="font-semibold text-white font-mono">
                      {calculateDuration(selectedTable.occupiedSince)} mins
                    </span>
                  </div>
                )}
              </div>

              {/* Transition commands */}
              <div>
                <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Change Status</h4>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => { onTableAction(selectedTable.id, 'available'); setSelectedTable(null); }}
                    className="flex items-center gap-1.5 justify-center py-2 px-3 border border-green-500/30 text-green-400 text-xs font-semibold rounded-lg hover:bg-green-950/20 transition-colors"
                  >
                    <CheckCircle2 size={14} /> Available
                  </button>
                  <button
                    onClick={() => { onTableAction(selectedTable.id, 'occupied'); setSelectedTable(null); }}
                    className="flex items-center gap-1.5 justify-center py-2 px-3 border border-red-500/30 text-red-400 text-xs font-semibold rounded-lg hover:bg-red-950/20 transition-colors"
                  >
                    <Timer size={14} /> Occupied
                  </button>
                  <button
                    onClick={() => { onTableAction(selectedTable.id, 'reserved'); setSelectedTable(null); }}
                    className="flex items-center gap-1.5 justify-center py-2 px-3 border border-amber-500/30 text-amber-400 text-xs font-semibold rounded-lg hover:bg-amber-950/20 transition-colors"
                  >
                    <AlertTriangle size={14} /> Reserved
                  </button>
                  <button
                    onClick={() => { onTableAction(selectedTable.id, 'cleaning'); setSelectedTable(null); }}
                    className="flex items-center gap-1.5 justify-center py-2 px-3 border border-slate-500/40 text-slate-400 text-xs font-semibold rounded-lg hover:bg-slate-950/20 transition-colors"
                  >
                    <Coffee size={14} /> Cleaning
                  </button>
                </div>
              </div>

              {/* Merge Actions */}
              <div className="pt-4 border-t border-navy-950">
                <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Merge layout with</h4>
                {mergeSource === null ? (
                  <button
                    onClick={() => setMergeSource(selectedTable.id)}
                    className="w-full flex items-center justify-center gap-1.5 py-2 px-3 border border-gold-500/30 text-gold-400 rounded-lg hover:bg-gold-500/10 text-xs font-semibold transition"
                  >
                    <Layers size={14} /> Initiate Table Merge
                  </button>
                ) : (
                  <div className="space-y-2">
                    <p className="text-[11px] text-gold-400 text-center italic">
                      Choose destination table from grid below:
                    </p>
                    <div className="grid grid-cols-4 gap-2">
                      {tables
                        .filter(t => t.id !== selectedTable.id)
                        .map(t => (
                          <button
                            key={t.id}
                            onClick={() => handleMergeSubmit(t.id)}
                            className="bg-navy-950 hover:bg-gold-500 hover:text-navy-950 border border-gold-900/40 font-mono text-xs font-semibold p-1.5 rounded transition"
                          >
                            T{t.id}
                          </button>
                        ))}
                    </div>
                    <button
                      onClick={() => setMergeSource(null)}
                      className="w-full py-1 text-center text-xs text-red-400 hover:underline mt-1"
                    >
                      Cancel Merge Mode
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* POS shortcut */}
            <button
              onClick={() => {
                onTableSelect(selectedTable.id);
                setSelectedTable(null);
              }}
              className="w-full mt-2 bg-gradient-to-r from-gold-600 to-gold-500 hover:from-gold-500 hover:to-gold-400 text-navy-950 font-bold py-2.5 rounded-xl transition text-xs shadow-lg"
            >
              Open Active POS Order
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
