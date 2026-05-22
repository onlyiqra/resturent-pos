import React, { useState, useMemo } from 'react';
import { Plus, Edit2, Trash2, Check, AlertTriangle, Sparkles, Filter, RefreshCw, X } from 'lucide-react';
import { MenuItem, MenuItemVariant } from '../types';

interface MenuManagementProps {
  menuItems: MenuItem[];
  onAddMenuItem: (item: MenuItem) => void;
  onUpdateMenuItem: (item: MenuItem) => void;
  onDeleteMenuItem: (id: string) => void;
  currencySymbol: string;
}

export default function MenuManagement({
  menuItems,
  onAddMenuItem,
  onUpdateMenuItem,
  onDeleteMenuItem,
  currencySymbol
}: MenuManagementProps) {
  // Filtering and selection states
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [price, setPrice] = useState<number>(0);
  const [category, setCategory] = useState('Starters');
  const [description, setDescription] = useState('');
  const [available, setAvailable] = useState(true);
  const [isChefSpecial, setIsChefSpecial] = useState(false);
  const [isBestSeller, setIsBestSeller] = useState(false);
  const [image, setImage] = useState('🍔'); // default emoji
  
  // Variants creator array
  const [variants, setVariants] = useState<MenuItemVariant[]>([]);
  const [newVarName, setNewVarName] = useState('');
  const [newVarPrice, setNewVarPrice] = useState<number>(0);

  const categories = ['Starters', 'Main Course', 'Beverages', 'Desserts', 'Fast Food', 'Deals'];
  const emojisPool = ['🍢', '🥗', '🍲', '🥘', '🍛', '🍱', '🍖', '🍗', '🍟', '🍕', '🍔', '🌭', '🥪', '🥟', '🍤', '🍣', '🍰', '🧁', '🍦', '🍩', '🍪', '🍮', '🍨', '🍿', '🥤', '🍺', '🧉', '🍹', '🍷', '🍼', '☕', '🥛', '🍎', '🍓', '🍋', '🍇', '🍉', '🍍', '🍒', '🥭'];

  const filteredItems = useMemo(() => {
    if (selectedCategory === 'All') return menuItems;
    return menuItems.filter(item => item.category === selectedCategory);
  }, [menuItems, selectedCategory]);

  const handleEditClick = (item: MenuItem) => {
    setEditingItem(item);
    setName(item.name);
    setPrice(item.price);
    setCategory(item.category);
    setDescription(item.description);
    setAvailable(item.available);
    setIsChefSpecial(item.isChefSpecial);
    setIsBestSeller(item.isBestSeller);
    setImage(item.image);
    setVariants(item.variants || []);
  };

  const handleClearForm = () => {
    setEditingItem(null);
    setName('');
    setPrice(0);
    setCategory('Starters');
    setDescription('');
    setAvailable(true);
    setIsChefSpecial(false);
    setIsBestSeller(false);
    setImage('🍢');
    setVariants([]);
  };

  const handleAddVariant = () => {
    if (newVarName.trim() && newVarPrice > 0) {
      setVariants([...variants, { name: newVarName.trim(), price: newVarPrice }]);
      setNewVarName('');
      setNewVarPrice(0);
    }
  };

  const handleRemoveVariant = (index: number) => {
    const updated = [...variants];
    updated.splice(index, 1);
    setVariants(updated);
  };

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      alert('Flavor name is required!');
      return;
    }

    const payload: MenuItem = {
      id: editingItem ? editingItem.id : `item-${Date.now()}`,
      name: name.trim(),
      price: Number(price),
      category,
      description: description.trim(),
      available,
      isChefSpecial,
      isBestSeller,
      variants: variants.length > 0 ? variants : undefined,
      image,
      ingredients: editingItem?.ingredients || [] // preserve ingredients links if editing
    };

    if (editingItem) {
      onUpdateMenuItem(payload);
      alert('Menu culinary item updated successfully!');
    } else {
      onAddMenuItem(payload);
      alert('New culinary delight registered to active menu catalog!');
    }

    handleClearForm();
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you absolutely sure you want to remove this culinary delight from the POS catalogue?')) {
      onDeleteMenuItem(id);
      alert('Item deleted.');
      if (editingItem?.id === id) {
        handleClearForm();
      }
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      
      {/* LEFT COLUMN: LIST OF DISHES */}
      <div className="xl:col-span-7 space-y-4">
        <div className="bg-navy-900 border border-gold-950 rounded-2xl p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
            <div>
              <h3 className="text-xl font-extrabold text-white">Menu Catalog database</h3>
              <p className="text-xs text-gray-400 mt-1">Configure individual ingredients variants and metadata status</p>
            </div>
            
            <div className="flex items-center gap-2">
              <Filter size={14} className="text-gold-500" />
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="bg-navy-950 border border-gold-900/10 text-white rounded-lg py-1.5 px-3 text-xs focus:ring-1 focus:ring-gold-500 outline-none"
              >
                <option value="All">All Categories</option>
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          {/* Table display */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-gray-400 border-collapse">
              <thead>
                <tr className="border-b border-navy-800 text-gray-500 uppercase font-bold font-mono">
                  <th className="py-2.5 px-3">Visual representation</th>
                  <th className="py-2.5 px-3">Dish / Special</th>
                  <th className="py-2.5 px-3">Price Level</th>
                  <th className="py-2.5 px-3 text-center">Status</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.map(item => (
                  <tr key={item.id} className="border-b border-navy-950 hover:bg-navy-950/20 transition">
                    <td className="py-3 px-3">
                      {item.image.startsWith('data:') ? (
                        <img src={item.image} alt={item.name} className="w-7 h-7 rounded bg-navy-950 object-cover" />
                      ) : (
                        <span className="text-2xl bg-navy-950 w-8 h-8 rounded flex items-center justify-center border border-navy-800">{item.image}</span>
                      )}
                    </td>
                    <td className="py-3 px-3 capitalize">
                      <div className="font-bold text-white leading-tight">{item.name}</div>
                      <div className="text-[10px] text-gray-500 mt-0.5">{item.category}</div>
                    </td>
                    <td className="py-3 px-3 font-mono font-semibold text-gold-400">
                      {item.variants ? (
                        <span className="text-[10px] text-gray-400">Var options (from {currencySymbol} {item.variants[0].price})</span>
                      ) : (
                        <span>{currencySymbol} {item.price.toLocaleString()}</span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span className={`inline-block w-2.5 h-2.5 rounded-full ${item.available ? 'bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.6)]' : 'bg-red-500'}`}></span>
                    </td>
                    <td className="py-3 px-3 text-right space-x-1">
                      <button
                        onClick={() => handleEditClick(item)}
                        className="bg-navy-950 hover:bg-gold-500/10 border border-gold-900/15 p-1 px-2.5 rounded text-[11px] text-gold-400 hover:text-gold-500 transition-colors"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="bg-navy-950 hover:bg-red-950 border border-navy-800 p-1 px-2.5 rounded text-[11px] text-red-400 transition"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: DETAIL FORM (Add / Edit) */}
      <div className="xl:col-span-5 bg-navy-900 border border-gold-950 rounded-2xl p-5 shadow-2xl">
        <div className="flex justify-between items-center pb-3 border-b border-navy-950 mb-4">
          <h4 className="text-md font-bold text-white">
            {editingItem ? '✏️ Modify Culinary Item' : '✨ Design Culinary Delight'}
          </h4>
          {editingItem && (
            <button
              onClick={handleClearForm}
              className="text-xs text-gray-400 hover:text-white flex items-center gap-1 bg-navy-950 px-2 py-1 rounded"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs font-sans">
          
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-gray-400 uppercase tracking-wider mb-1 font-semibold">Dish Name *</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Royal Shahi Pulao"
                className="w-full bg-navy-950 border border-gold-900/10 rounded-lg p-2.5 text-white outline-none focus:ring-1 focus:ring-gold-500 transition"
              />
            </div>
            
            <div>
              <label className="block text-gray-400 uppercase tracking-wider mb-1 font-semibold font-sans">Base Price ({currencySymbol}) *</label>
              <input
                type="number"
                value={price || ''}
                onChange={(e) => setPrice(Number(e.target.value))}
                placeholder="e.g. 1250"
                className="w-full bg-navy-950 border border-gold-900/10 rounded-lg p-2.5 text-white outline-none focus:ring-1 focus:ring-gold-500 transition font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-gray-400 uppercase tracking-wider mb-1 font-semibold">Food Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-navy-950 border border-gold-900/10 rounded-lg p-2.5 text-white outline-none focus:ring-1 focus:ring-gold-500 transition"
              >
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            
            <div>
              <label className="block text-gray-400 uppercase tracking-wider mb-1 font-semibold">Stock Availability</label>
              <select
                value={available ? 'yes' : 'no'}
                onChange={(e) => setAvailable(e.target.value === 'yes')}
                className="w-full bg-navy-950 border border-gold-900/10 rounded-lg p-2.5 text-white outline-none focus:ring-1 focus:ring-gold-500 transition"
              >
                <option value="yes">✅ Available (In Stock)</option>
                <option value="no">❌ Out Of Stock</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-gray-400 uppercase tracking-wider mb-1 font-semibold">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Flavor notes, serving recommendation, ingredients base etc..."
              rows={2}
              className="w-full bg-navy-950 border border-gold-900/10 rounded-lg p-2.5 text-white outline-none focus:ring-1 focus:ring-gold-500 transition text-xs font-sans"
            />
          </div>

          {/* Spec/Chef special flags */}
          <div className="flex gap-4 p-2 bg-navy-950/60 rounded-xl border border-navy-800/20">
            <label className="flex-1 flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={isChefSpecial}
                onChange={(e) => setIsChefSpecial(e.target.checked)}
                className="rounded border-gold-500 text-gold-500 focus:ring-gold-500 bg-navy-950 w-4 h-4"
              />
              <div>
                <div className="font-bold text-white flex items-center gap-1">⭐ Chef's Special</div>
                <div className="text-[10px] text-gray-500">Premium placement</div>
              </div>
            </label>

            <label className="flex-1 flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={isBestSeller}
                onChange={(e) => setIsBestSeller(e.target.checked)}
                className="rounded border-gold-500 text-gold-500 focus:ring-gold-500 bg-navy-950 w-4 h-4"
              />
              <div>
                <div className="font-bold text-white flex items-center gap-1">🔥 Best Seller</div>
                <div className="text-[10px] text-gray-500">High velocity velocity</div>
              </div>
            </label>
          </div>

          {/* Visual selector - Emoji or Base64 upload */}
          <div>
            <label className="block text-gray-400 uppercase tracking-wider mb-1 font-semibold">Culinary Visual Symbol</label>
            <div className="space-y-2">
              <div className="flex flex-wrap gap-1 bg-navy-950 p-2.5 rounded-xl border border-gold-900/10 max-h-[100px] overflow-y-auto">
                {emojisPool.map(emo => (
                  <button
                    key={emo}
                    type="button"
                    onClick={() => setImage(emo)}
                    className={`w-7 h-7 text-lg rounded flex items-center justify-center hover:bg-navy-900 transition ${image === emo ? 'bg-gold-500 text-navy-950 font-bold scale-110' : ''}`}
                  >
                    {emo}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-3">
                <span className="text-3xl bg-navy-950 border border-gold-800 w-12 h-12 rounded-xl flex items-center justify-center shadow-inner select-none font-sans">
                  {image.startsWith('data:') ? '📸' : image}
                </span>
                <div className="flex-1">
                  <span className="text-[10px] text-gray-500 block mb-1">Or upload high quality image banner</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageFileChange}
                    className="text-[10px] text-gray-400 file:mr-2 file:py-1 file:px-2 file:rounded-xl file:border-0 file:text-[10px] file:font-semibold file:bg-gold-900 file:text-gold-200 hover:file:bg-gold-500"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Custom size variants configuration */}
          <div className="bg-navy-950/60 p-3.5 rounded-xl border border-navy-800/40 space-y-2">
            <h5 className="font-bold text-white flex items-center gap-1.5 uppercase tracking-wider text-[10px] text-gold-400">
              📏 Configuration Size Options / Variants
            </h5>
            <p className="text-[10px] text-gray-500 italic">Add multiple serving levels (leave blank for standard single size)</p>
            
            {variants.length > 0 && (
              <div className="space-y-1.5 mb-2.5">
                {variants.map((v, i) => (
                  <div key={i} className="flex justify-between items-center bg-navy-900/80 rounded border border-gold-900/5 p-2 font-mono text-[11px] text-white">
                    <span>{v.name} ({currencySymbol} {v.price})</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveVariant(i)}
                      className="text-red-400 hover:underline hover:text-red-300 font-semibold"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="flex gap-2">
              <input
                type="text"
                value={newVarName}
                onChange={(e) => setNewVarName(e.target.value)}
                placeholder="Size e.g. Half KG"
                className="bg-navy-950 border border-gold-900/10 rounded px-2 py-1.5 flex-1 focus:ring-1 focus:ring-gold-500 outline-none text-[10px]"
              />
              <input
                type="number"
                value={newVarPrice || ''}
                onChange={(e) => setNewVarPrice(Number(e.target.value))}
                placeholder="Price"
                className="bg-navy-950 border border-gold-900/10 rounded w-20 text-center px-1 py-1.5 focus:ring-1 focus:ring-gold-500 outline-none text-[10px] font-mono"
              />
              <button
                type="button"
                onClick={handleAddVariant}
                className="bg-gold-900 text-gold-300 font-bold px-3 py-1.5 rounded text-[11.5px] hover:bg-gold-500 hover:text-navy-950 transition"
              >
                Add Variant
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-gradient-to-r from-gold-600 to-gold-500 hover:from-gold-500 hover:to-gold-400 text-navy-950 font-bold py-3 px-4 rounded-xl transition duration-200 tracking-wider shadow-lg uppercase"
          >
            {editingItem ? 'Update Dish Details' : 'Register Culinary Item'}
          </button>
        </form>
      </div>
    </div>
  );
}
