import React, { useState, useMemo } from 'react';
import { ShieldAlert, Plus, Layers, Clipboard, History, RefreshCw, BarChart2 } from 'lucide-react';
import { Ingredient, StockLog, MenuItem } from '../types';

interface InventoryProps {
  ingredients: Ingredient[];
  stockLogs: StockLog[];
  menuItems: MenuItem[];
  onRestockIngredient: (ingId: string, type: 'in' | 'out', qty: number, note: string) => void;
  onAddIngredient: (ing: Ingredient) => void;
}

export default function InventoryManagement({
  ingredients,
  stockLogs,
  menuItems,
  onRestockIngredient,
  onAddIngredient
}: InventoryProps) {
  // Navigation states
  const [activeTab, setActiveTab] = useState<'status' | 'replenish' | 'logs' | 'recipes'>('status');

  // Manual creation states
  const [ingName, setIngName] = useState('');
  const [ingUnit, setIngUnit] = useState('kg');
  const [ingLimit, setIngLimit] = useState<number>(5);
  const [ingQty, setIngQty] = useState<number>(10);

  // Quick transaction adjust states
  const [selectedIngId, setSelectedIngId] = useState('');
  const [transactionType, setTransactionType] = useState<'in' | 'out'>('in');
  const [transactionQty, setTransactionQty] = useState<number>(0);
  const [transactionNote, setTransactionNote] = useState('');

  // Alerts calculations
  const lowStockCount = useMemo(() => {
    return ingredients.filter(i => i.stock < i.minLimit).length;
  }, [ingredients]);

  const handleSubmitNewIng = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ingName.trim()) {
      alert('Ingredient name is required!');
      return;
    }
    const newIng: Ingredient = {
      id: `ing-${Date.now()}`,
      name: ingName.trim(),
      stock: Number(ingQty),
      unit: ingUnit,
      minLimit: Number(ingLimit)
    };
    onAddIngredient(newIng);
    alert(`New raw ingredient supply register fulfilled: ${newIng.name}`);
    setIngName('');
    setIngLimit(5);
    setIngQty(10);
  };

  const handleApplyTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedIngId) {
      alert('Select ingredient first!');
      return;
    }
    if (transactionQty <= 0) {
      alert('Stock qty adjustment must exceed 0!');
      return;
    }
    onRestockIngredient(selectedIngId, transactionType, transactionQty, transactionNote || 'System restock override');
    alert('Stock volume audit logs updated successfully.');
    setTransactionQty(0);
    setTransactionNote('');
  };

  return (
    <div className="space-y-6">
      
      {/* KPI Header section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Stock & Inventory Core</h1>
          <p className="text-gray-400 mt-1">Audit raw stock levels, low-threshold alerts, and recipe linking</p>
        </div>

        <div className="flex items-center gap-2">
          {lowStockCount > 0 && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-red-950/50 border border-red-500/30 text-red-400 text-xs font-semibold rounded-xl">
              <ShieldAlert size={14} className="animate-bounce" />
              {lowStockCount} INGREDIENTS RUNNING LOW!
            </div>
          )}
        </div>
      </div>

      {/* Tabs list */}
      <div className="flex border-b border-navy-800 gap-1 overflow-x-auto no-scrollbar">
        <button
          onClick={() => setActiveTab('status')}
          className={`px-4 py-2.5 font-bold text-xs uppercase tracking-wider transition ${
            activeTab === 'status' 
              ? 'border-b-2 border-gold-500 text-gold-400' 
              : 'text-gray-400 hover:text-white'
          }`}
        >
          📈 Live Stock Levels
        </button>
        <button
          onClick={() => setActiveTab('replenish')}
          className={`px-4 py-2.5 font-bold text-xs uppercase tracking-wider transition ${
            activeTab === 'replenish' 
              ? 'border-b-2 border-gold-500 text-gold-400' 
              : 'text-gray-400 hover:text-white'
          }`}
        >
          🔧 Stock In & Out adjustments
        </button>
        <button
          onClick={() => setActiveTab('logs')}
          className={`px-4 py-2.5 font-bold text-xs uppercase tracking-wider transition ${
            activeTab === 'logs' 
              ? 'border-b-2 border-gold-500 text-gold-400' 
              : 'text-gray-400 hover:text-white'
          }`}
        >
          🕒 Historical Audit Logs
        </button>
        <button
          onClick={() => setActiveTab('recipes')}
          className={`px-4 py-2.5 font-bold text-xs uppercase tracking-wider transition ${
            activeTab === 'recipes' 
              ? 'border-b-2 border-gold-500 text-gold-400' 
              : 'text-gray-400 hover:text-white'
          }`}
        >
          🍽️ Dish Recipe Connections
        </button>
      </div>

      {/* CONTENT SWITCH AREA */}
      {activeTab === 'status' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          
          {/* Main levels table */}
          <div className="xl:col-span-8 bg-navy-900 border border-gold-950 rounded-2xl p-5">
            <h3 className="text-md font-bold text-white mb-4">Stock Ledger levels</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-gray-400 border-collapse">
                <thead>
                  <tr className="border-b border-navy-800 text-gray-500 uppercase font-semibold font-mono">
                    <th className="py-2.5 px-3">Ingredient</th>
                    <th className="py-2.5 px-3 uppercase text-center">Remaining Quantity</th>
                    <th className="py-2.5 px-3 text-center">Unit Type</th>
                    <th className="py-2.5 px-3 text-center">Safe Min Threshold</th>
                    <th className="py-2.5 px-3 text-center">Velocity status</th>
                  </tr>
                </thead>
                <tbody>
                  {ingredients.map((ing) => {
                    const isLow = ing.stock < ing.minLimit;
                    return (
                      <tr 
                        key={ing.id} 
                        className={`border-b border-navy-950 hover:bg-navy-950/20 transition ${
                          isLow ? 'bg-red-950/20 border-l-4 border-l-red-500' : ''
                        }`}
                      >
                        <td className="py-3.5 px-3 text-white font-bold">{ing.name}</td>
                        <td className={`py-3.5 px-3 text-center font-mono font-bold ${isLow ? 'text-red-400' : 'text-white'}`}>
                          {ing.stock.toLocaleString()}
                        </td>
                        <td className="py-3.5 px-3 text-center text-gray-500 uppercase">{ing.unit}</td>
                        <td className="py-3.5 px-3 text-center font-mono text-gray-500">{ing.minLimit}</td>
                        <td className="py-3.5 px-3 text-center">
                          <span className={`inline-block px-2.5 py-0.5 rounded-full text-[9px] font-bold ${
                            isLow ? 'bg-red-500/20 text-red-400' : 'bg-green-500/20 text-green-400'
                          }`}>
                            {isLow ? '⚠️ LOW WARNING' : '✅ SAFE COMPLIANT'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Quick additions card */}
          <div className="xl:col-span-4 bg-navy-900 border border-gold-950 rounded-2xl p-5">
            <h3 className="text-md font-bold text-white mb-3">Add Ingredient ledger</h3>
            <p className="text-[11px] text-gray-400 mb-4">Register new raw ingredient supply into system records.</p>

            <form onSubmit={handleSubmitNewIng} className="space-y-4 text-xs font-sans">
              <div>
                <label className="block text-gray-400 uppercase tracking-wider mb-1 font-semibold">Ingredient Title</label>
                <input
                  type="text"
                  value={ingName}
                  onChange={(e) => setIngName(e.target.value)}
                  placeholder="e.g. Saffron leaves, Butter"
                  className="w-full bg-navy-950 border border-gold-900/10 rounded-lg p-2.5 text-white focus:outline-none focus:ring-1 focus:ring-gold-500 transition text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-gray-400 uppercase tracking-wider mb-1 font-semibold font-sans">Stock Unit Type</label>
                  <select
                    value={ingUnit}
                    onChange={(e) => setIngUnit(e.target.value)}
                    className="w-full bg-navy-950 border border-gold-900/10 rounded-lg p-2.5 text-white"
                  >
                    <option value="kg">kg (weight)</option>
                    <option value="liters">liters (vol)</option>
                    <option value="pcs">pcs (units)</option>
                    <option value="packs">packs</option>
                  </select>
                </div>

                <div>
                  <label className="block text-gray-400 uppercase tracking-wider mb-1 font-semibold font-sans">Min Limit</label>
                  <input
                    type="number"
                    value={ingLimit || ''}
                    onChange={(e) => setIngLimit(Number(e.target.value))}
                    className="w-full bg-navy-950 border border-gold-900/10 rounded-lg p-2.5 text-white font-mono"
                    placeholder="5"
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-400 uppercase tracking-wider mb-1 font-semibold font-sans">Opening Stock Qty</label>
                <input
                  type="number"
                  value={ingQty || ''}
                  onChange={(e) => setIngQty(Number(e.target.value))}
                  className="w-full bg-navy-950 border border-gold-900/10 rounded-lg p-2.5 text-white font-mono"
                  placeholder="10"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-gradient-to-r from-gold-600 to-gold-500 hover:from-gold-500 hover:to-gold-400 text-navy-950 font-bold py-2.5 rounded-lg text-xs hover:scale-[1.01] transition"
              >
                Register Ingredient Tag
              </button>
            </form>
          </div>
        </div>
      )}

      {activeTab === 'replenish' && (
        <div className="max-w-xl mx-auto bg-navy-900 border border-gold-950 rounded-2xl p-6 shadow-2xl">
          <h3 className="text-lg font-bold text-white mb-1.5 flex items-center gap-1.5">
            <RefreshCw className="text-gold-500" size={18} />
            Stock Inventory Adjuster
          </h3>
          <p className="text-xs text-gray-400 mb-6">Fulfill stock adjustments, wastage audits or manual replenishments</p>

          <form onSubmit={handleApplyTransaction} className="space-y-4 text-xs font-sans">
            <div>
              <label className="block text-gray-400 uppercase tracking-wider mb-1 font-semibold">Select Target Ingredient</label>
              <select
                value={selectedIngId}
                onChange={(e) => setSelectedIngId(e.target.value)}
                className="w-full bg-navy-950 border border-gold-900/10 rounded-lg p-3 text-white focus:outline-none"
              >
                <option value="">Choose item ledger...</option>
                {ingredients.map(i => (
                  <option key={i.id} value={i.id}>
                    {i.name} (Now: {i.stock} {i.unit})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-400 uppercase tracking-wider mb-1 font-semibold">Adjustment Type</label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setTransactionType('in')}
                    className={`flex-1 py-2.5 rounded-lg text-xs font-bold border transition ${
                      transactionType === 'in' 
                        ? 'bg-green-950/30 text-green-400 border-green-500/40' 
                        : 'bg-navy-950 border-gold-900/10 text-gray-400 hover:text-white'
                    }`}
                  >
                    📥 STOCK IN
                  </button>
                  <button
                    type="button"
                    onClick={() => setTransactionType('out')}
                    className={`flex-1 py-2.5 rounded-lg text-xs font-bold border transition ${
                      transactionType === 'out' 
                        ? 'bg-red-950/30 text-red-400 border-red-500/40' 
                        : 'bg-navy-950 border-gold-900/10 text-gray-400 hover:text-white'
                    }`}
                  >
                    📤 STOCK OUT
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-gray-400 uppercase tracking-wider mb-1 font-semibold">Adjustment Quantity</label>
                <input
                  type="number"
                  value={transactionQty || ''}
                  onChange={(e) => setTransactionQty(Number(e.target.value))}
                  placeholder="0"
                  className="w-full bg-navy-950 border border-gold-900/10 rounded-lg p-2.5 text-white font-mono text-center font-bold"
                  min="1"
                />
              </div>
            </div>

            <div>
              <label className="block text-gray-400 uppercase tracking-wider mb-1 font-semibold">Audit Logs Note / Explanation</label>
              <input
                type="text"
                value={transactionNote}
                onChange={(e) => setTransactionNote(e.target.value)}
                placeholder="e.g. Broken packaging audit, regular batch fulfillment..."
                className="w-full bg-navy-950 border border-gold-900/10 rounded-lg p-2.5 text-white outline-none focus:ring-1 focus:ring-gold-500"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-gold-600 to-gold-500 hover:from-gold-500 hover:to-gold-400 text-navy-950 font-bold py-3 px-4 rounded-xl transition duration-200"
            >
              Fulfill Stock Balance Adjustment
            </button>
          </form>
        </div>
      )}

      {activeTab === 'logs' && (
        <div className="bg-navy-900 border border-gold-950 rounded-2xl p-5">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-md font-bold text-white flex items-center gap-1.5">
              <History className="text-gold-500" size={18} />
              Stock Ledger History Logs
            </h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-gray-400 border-collapse">
              <thead>
                <tr className="border-b border-navy-800 text-gray-500 uppercase font-semibold font-mono">
                  <th className="py-2.5 px-3">Date Timestamp</th>
                  <th className="py-2.5 px-3">Ingredient Name</th>
                  <th className="py-2.5 px-3 text-center">Log Status</th>
                  <th className="py-2.5 px-3 text-center">Volume qty</th>
                  <th className="py-2.5 px-3 text-right">Audit justification note</th>
                </tr>
              </thead>
              <tbody>
                {stockLogs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center py-10 text-gray-500">
                      No stock adjustments transaction history found
                    </td>
                  </tr>
                ) : (
                  [...stockLogs]
                    .sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                    .map((log) => (
                      <tr key={log.id} className="border-b border-navy-950 hover:bg-navy-950/20 transition text-sans">
                        <td className="py-3 px-3 font-mono text-gray-500">
                          {new Date(log.createdAt).toLocaleString()}
                        </td>
                        <td className="py-3 px-3 font-bold text-white">{log.ingredientName}</td>
                        <td className="py-3 px-3 text-center">
                          <span className={`inline-block px-2.5 py-0.5 rounded text-[10px] font-bold ${
                            log.type === 'in' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                          }`}>
                            {log.type === 'in' ? 'RESTOCK IN' : 'CONSUMED OUT'}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-center font-mono font-bold text-white">{log.quantity}</td>
                        <td className="py-3 px-3 text-right text-gray-400 truncate max-w-[200px]" title={log.note}>
                          "{log.note}"
                        </td>
                      </tr>
                    ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'recipes' && (
        <div className="bg-navy-900 border border-gold-950 rounded-2xl p-5 space-y-4">
          <div>
            <h3 className="text-md font-bold text-white">Menu Item Recipe Mapping</h3>
            <p className="text-xs text-gray-400 mt-1">
              Live consumption deduction triggers of linked ingredients upon order checkout
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {menuItems
              .filter(item => item.ingredients && item.ingredients.length > 0)
              .map(item => (
                <div key={item.id} className="bg-navy-950 p-4 rounded-xl border border-navy-850/50 flex flex-col justify-between">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{item.image}</span>
                      <h5 className="text-xs font-bold text-white leading-tight">{item.name}</h5>
                    </div>
                    <span className="text-[10px] bg-gold-900/20 text-gold-400 px-2 py-0.5 rounded border border-gold-500/15">
                      {item.category}
                    </span>
                  </div>

                  <div className="mt-4 space-y-1.5 border-t border-navy-900/60 pt-3">
                    <span className="text-[10px] uppercase font-bold text-gray-500 block">Requires per dish:</span>
                    {item.ingredients?.map(recipe => {
                      const ingDetail = ingredients.find(ing => ing.id === recipe.ingredientId);
                      return (
                        <div key={recipe.ingredientId} className="flex justify-between text-[11px] font-mono">
                          <span className="text-gray-300">-{ingDetail?.name || 'Raw Ingredient'}:</span>
                          <span className="text-gold-400 font-bold">{recipe.amount} {ingDetail?.unit || ''}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}
