import { useState, useMemo } from 'react';
import { Search, ShoppingCart, Tag, Share2, Pause, Shuffle, RefreshCw, Sparkles, Check, ChevronDown, Trash2 } from 'lucide-react';
import { MenuItem, CartItem, Table, Order } from '../types';

interface POSScreenProps {
  menuItems: MenuItem[];
  tables: Table[];
  activeTableId: number | null;
  onTableChange: (tableId: number | null) => void;
  onProceedToPay: (cartItems: CartItem[], discountType: 'percentage' | 'fixed', discountValue: number, couponCode: string, holdOrder?: boolean) => void;
  onHoldOrder: (cartItems: CartItem[], discountType: 'percentage' | 'fixed', discountValue: number, couponCode: string) => void;
  onTransferTable: (sourceTableId: number, targetTableId: number) => void;
  currencySymbol: string;
  heldOrdersCount: number;
  onOpenHeldOrders: () => void;
  currentWaiterName?: string;
}

export default function POSScreen({
  menuItems,
  tables,
  activeTableId,
  onTableChange,
  onProceedToPay,
  onHoldOrder,
  onTransferTable,
  currencySymbol,
  heldOrdersCount,
  onOpenHeldOrders,
  currentWaiterName
}: POSScreenProps) {
  // Local notification state
  const [localToast, setLocalToast] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const notify = (text: string, type: 'success' | 'error' = 'success') => {
    setLocalToast({ text, type });
    setTimeout(() => {
      setLocalToast(prev => prev && prev.text === text ? null : prev);
    }, 3000);
  };

  // Navigation & filtering states
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterBestSellers, setFilterBestSellers] = useState(false);
  const [filterSpecials, setFilterSpecials] = useState(false);

  // Cart internal states
  const [cart, setCart] = useState<CartItem[]>([]);
  const [discountType, setDiscountType] = useState<'percentage' | 'fixed'>('fixed');
  const [discountValue, setDiscountValue] = useState<number>(0);
  const [couponCode, setCouponCode] = useState<string>('');
  const [instructionInputId, setInstructionInputId] = useState<string | null>(null);
  const [activeInstruction, setActiveInstruction] = useState('');

  // Variants modal state
  const [selectedItemForVariant, setSelectedItemForVariant] = useState<MenuItem | null>(null);

  // Split bill states
  const [showSplitDrawer, setShowSplitDrawer] = useState(false);
  const [splitCount, setSplitCount] = useState<number>(2);

  // Table transfer modal state
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [transferTargetId, setTransferTargetId] = useState<number | null>(null);

  const categories = ['All', 'Starters', 'Main Course', 'Beverages', 'Desserts', 'Fast Food', 'Deals'];

  // Filter items
  const filteredItems = useMemo(() => {
    return menuItems.filter(item => {
      const matchCategory = selectedCategory === 'All' || item.category === selectedCategory;
      const matchSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchBest = !filterBestSellers || item.isBestSeller;
      const matchSpecial = !filterSpecials || item.isChefSpecial;
      return matchCategory && matchSearch && matchBest && matchSpecial;
    });
  }, [menuItems, selectedCategory, searchQuery, filterBestSellers, filterSpecials]);

  // Cart math
  const cartSubtotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  }, [cart]);

  const discountAmount = useMemo(() => {
    if (discountType === 'percentage') {
      return Number(((cartSubtotal * discountValue) / 100).toFixed(0));
    }
    return discountValue;
  }, [cartSubtotal, discountType, discountValue]);

  const netTotal = useMemo(() => {
    return Math.max(cartSubtotal - discountAmount, 0);
  }, [cartSubtotal, discountAmount]);

  // Methods to interact with cart
  const addToCartDirect = (item: MenuItem, variantName?: string, priceVal?: number) => {
    if (!item.available) return;

    const itemPrice = priceVal !== undefined ? priceVal : item.price;
    const finalVariantName = variantName || undefined;

    // Check if variant combination already exists
    const existingIndex = cart.findIndex(c => 
      c.itemId === item.id && c.variantName === finalVariantName
    );

    if (existingIndex > -1) {
      const updatedCart = [...cart];
      updatedCart[existingIndex].quantity += 1;
      setCart(updatedCart);
    } else {
      setCart([...cart, {
        itemId: item.id,
        name: item.name,
        variantName: finalVariantName,
        price: itemPrice,
        quantity: 1,
        specialInstructions: ''
      }]);
    }
  };

  const handleItemCardSelection = (item: MenuItem) => {
    if (item.variants && item.variants.length > 0) {
      setSelectedItemForVariant(item);
    } else {
      addToCartDirect(item);
    }
  };

  const updateCartQty = (index: number, change: number) => {
    const updated = [...cart];
    updated[index].quantity += change;
    if (updated[index].quantity <= 0) {
      updated.splice(index, 1);
    }
    setCart(updated);
  };

  const applyCouponCode = () => {
    const codeClean = couponCode.toUpperCase().trim();
    if (codeClean === "ROYAL50") {
      setDiscountType('fixed');
      setDiscountValue(50);
      notify('Coupon ROYAL50 applied: Flat PKR 50 Off!', 'success');
    } else if (codeClean === "SHAHI10") {
      setDiscountType('percentage');
      setDiscountValue(10);
      notify('Coupon SHAHI10 applied: 10% Royal Discount!', 'success');
    } else {
      notify('Invalid Promo/Coupon Code! Try ROYAL50 or SHAHI10', 'error');
    }
  };

  const triggerProceedToCheckout = () => {
    if (cart.length === 0) {
      notify('Cart is empty. Select menu items first.', 'error');
      return;
    }
    onProceedToPay(cart, discountType, discountValue, couponCode);
  };

  const triggerOrderHold = () => {
    if (cart.length === 0) {
      notify('Cart is empty. Select items to hold!', 'error');
      return;
    }
    onHoldOrder(cart, discountType, discountValue, couponCode);
    setCart([]);
    setDiscountValue(0);
    setCouponCode('');
    notify('Active checkout order held under tabs!', 'success');
  };

  const triggerTableTransfer = () => {
    if (!activeTableId) {
      notify('Cannot relocate Counter tabs!', 'error');
      return;
    }
    if (!transferTargetId) {
      notify('Select target table for relocation!', 'error');
      return;
    }
    onTransferTable(activeTableId, transferTargetId);
    setShowTransferModal(false);
    setTransferTargetId(null);
    notify(`Order logs successfully transfered from Table ${activeTableId} to Table ${transferTargetId}!`, 'success');
  };

  const saveInstruction = (index: number) => {
    const updated = [...cart];
    updated[index].specialInstructions = activeInstruction;
    setCart(updated);
    setInstructionInputId(null);
    setActiveInstruction('');
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      
      {/* LEFT SECTION - MENU & CATEGORIES GRID */}
      <div className="xl:col-span-8 space-y-6">
        
        {/* Search, filters & tabs */}
        <div className="bg-navy-900 border border-gold-950 rounded-2xl p-4 space-y-4">
          <div className="flex flex-col sm:flex-row gap-4 justify-between">
            <div className="relative flex-1">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-500">
                <Search size={16} />
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search royal flavors, snacks, biryani, burgers..."
                className="w-full bg-navy-950 border border-gold-900/10 hover:border-gold-800/30 text-white rounded-xl py-2.5 pl-10 pr-4 text-xs font-medium focus:ring-1 focus:ring-gold-500 focus:outline-none transition"
              />
            </div>
            
            <div className="flex items-center gap-2">
              <button
                onClick={() => setFilterSpecials(!filterSpecials)}
                className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition ${
                  filterSpecials 
                    ? 'bg-gold-500 text-navy-950 border-gold-500' 
                    : 'bg-navy-950 text-gold-400 border-gold-900/20 hover:border-gold-500/30'
                }`}
              >
                <Sparkles size={13} />
                ⭐ Specials
              </button>
              <button
                onClick={() => setFilterBestSellers(!filterBestSellers)}
                className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition ${
                  filterBestSellers 
                    ? 'bg-gold-500 text-navy-950 border-gold-500' 
                    : 'bg-navy-950 text-gold-400 border-gold-900/20 hover:border-gold-500/30'
                }`}
              >
                🔥 Best Sellers
              </button>
            </div>
          </div>

          {/* Categories Tab slider */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all border whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'bg-gradient-to-r from-gold-600 to-gold-500 text-navy-950 border-gold-500 font-bold'
                    : 'bg-navy-950 text-gray-300 border-gold-900/10 hover:border-gold-500/30'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Menu Items Grid Layout */}
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {filteredItems.length === 0 ? (
            <div className="col-span-full py-16 bg-navy-900 border border-navy-800 rounded-2xl text-center text-gray-500 italic">
              No flavor matching search parameters found in our category logs
            </div>
          ) : (
            filteredItems.map((item) => (
              <div
                key={item.id}
                onClick={() => handleItemCardSelection(item)}
                className={`bg-navy-900 border rounded-2xl p-4 flex flex-col justify-between h-56 transition-all duration-300 relative overflow-hidden group cursor-pointer ${
                  item.available 
                    ? 'border-gold-950/40 hover:border-gold-500/40 hover:scale-[1.01]' 
                    : 'opacity-50 border-gray-800 pointer-events-none'
                }`}
              >
                {/* Out of Stock banner */}
                {!item.available && (
                  <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-10 flex items-center justify-center">
                    <span className="bg-red-500 text-white font-bold text-xs px-3 py-1.5 rounded-full uppercase tracking-wider shadow-lg">
                      Out of Stock
                    </span>
                  </div>
                )}

                {/* Badge tags */}
                <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-20">
                  {item.isChefSpecial && (
                    <span className="bg-gradient-to-r from-amber-600 to-gold-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded shadow">
                      SPECIAL
                    </span>
                  )}
                  {item.isBestSeller && (
                    <span className="bg-rose-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded shadow">
                      BEST
                    </span>
                  )}
                </div>

                <div className="flex items-start justify-between">
                  <span className="text-4xl bg-navy-950 w-12 h-12 rounded-2xl flex items-center justify-center border border-navy-800 transition-transform group-hover:scale-110">
                    {item.image}
                  </span>
                  <span className="text-sm font-semibold font-mono text-gold-400 bg-gold-950/30 px-2.5 py-1 rounded bg-navy-950/80 border border-gold-900/10">
                    {currencySymbol} {item.price.toLocaleString()}
                  </span>
                </div>

                <div className="mt-4">
                  <h4 className="text-sm font-bold text-white group-hover:text-gold-400 transition-colors truncate">
                    {item.name}
                  </h4>
                  <p className="text-[10px] text-gray-400 mt-1 line-clamp-2 h-7">
                    {item.description}
                  </p>
                </div>

                <div className="mt-2 pt-2 border-t border-navy-950/60 flex items-center justify-between text-[10px] text-gray-500 uppercase font-semibold">
                  <span>Size: {item.variants ? `${item.variants.length} options` : 'Standard'}</span>
                  <span className="text-gold-500 group-hover:underline">Add Item +</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* RIGHT SECTION - CURRENT ACTIVE CART & TOTALS */}
      <div className="xl:col-span-4 bg-navy-900 border border-gold-950 rounded-2xl p-5 flex flex-col justify-between min-h-[600px] shadow-2xl">
        <div>
          {/* Header section with active Table details */}
          <div className="flex justify-between items-center pb-4 border-b border-navy-950 mb-4">
            <div className="flex items-center gap-2">
              <ShoppingCart size={18} className="text-gold-500" />
              <h4 className="text-md font-bold text-white">Active Order</h4>
            </div>
            {heldOrdersCount > 0 && (
              <button
                onClick={onOpenHeldOrders}
                className="bg-amber-950/50 text-amber-400 text-xs px-2.5 py-1 rounded-md font-bold hover:underline"
              >
                🕒 Held ({heldOrdersCount})
              </button>
            )}
          </div>

          {/* Table Selector block */}
          <div className="grid grid-cols-2 gap-2 mb-4">
            <div>
              <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-1.5">Target Layout</label>
              <select
                value={activeTableId || ''}
                onChange={(e) => onTableChange(e.target.value ? Number(e.target.value) : null)}
                className="bg-navy-950 border border-gold-900/15 rounded-xl text-xs py-2 px-3 text-white outline-none w-full"
              >
                <option value="">🛒 Counter Pickup</option>
                {tables.map(table => (
                  <option key={table.id} value={table.id}>
                    🍷 Table {table.id} ({table.status.toUpperCase()})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-1.5">Active Waiter</label>
              <div className="bg-navy-950 border border-gold-900/10 text-gold-400 rounded-xl text-xs py-2 px-3 truncate font-medium">
                👤 {currentWaiterName || 'Cashier Desk'}
              </div>
            </div>
          </div>

          {/* Table Transfer relocation utility */}
          {activeTableId && (
            <div className="flex justify-between items-center bg-navy-950/60 p-2 border border-navy-800/20 rounded-xl mb-4">
              <span className="text-[10px] text-gray-400 italic">Moving table orders?</span>
              <button
                onClick={() => setShowTransferModal(true)}
                className="text-[10px] bg-gold-900/20 border border-gold-500/30 text-gold-400 px-2.5 py-1 rounded hover:bg-gold-500 hover:text-navy-950 font-bold transition"
              >
                Transfer Table
              </button>
            </div>
          )}

          {/* Cart items list */}
          <div className="space-y-3.5 max-h-[220px] overflow-y-auto pr-1">
            {cart.length === 0 ? (
              <div className="text-center py-10 text-gray-500 italic flex flex-col items-center gap-1.5">
                <ShoppingCart size={32} className="opacity-15" />
                <span className="text-xs">Cart is empty. Tap menu card.</span>
              </div>
            ) : (
              cart.map((item, index) => {
                const isWritingInstruction = instructionInputId === `${index}-${item.itemId}`;

                return (
                  <div key={`${index}-${item.itemId}`} className="bg-navy-950/60 p-3 rounded-xl border border-navy-800/30 transition hover:border-gold-800/10">
                    <div className="flex justify-between items-start">
                      <div>
                        <h5 className="text-xs font-bold text-white leading-tight">{item.name}</h5>
                        {item.variantName && (
                          <span className="text-[10px] text-gold-400 font-medium tracking-wide">
                            ({item.variantName})
                          </span>
                        )}
                        <p className="text-[10px] font-mono text-gray-400 mt-1">
                          {currencySymbol} {item.price.toLocaleString()} each
                        </p>
                      </div>
                      <button
                        onClick={() => updateCartQty(index, -item.quantity)}
                        className="text-gray-500 hover:text-red-400 p-0.5 rounded transition"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>

                    {/* Quantity controls and instructions button */}
                    <div className="flex justify-between items-center mt-3 pt-2 border-t border-navy-900/60">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setInstructionInputId(isWritingInstruction ? null : `${index}-${item.itemId}`);
                            setActiveInstruction(item.specialInstructions || '');
                          }}
                          className={`text-[9px] font-semibold px-2 py-0.5 rounded border ${
                            item.specialInstructions
                              ? 'bg-amber-950/40 border-amber-500/20 text-amber-400'
                              : 'bg-navy-950 border-gold-900/20 text-gray-400'
                          }`}
                        >
                          ✎ Note
                        </button>
                        {item.specialInstructions && (
                          <span className="text-[9px] text-gray-400 italic max-w-[100px] truncate">
                            "{item.specialInstructions}"
                          </span>
                        )}
                      </div>

                      <div className="flex items-center bg-navy-950 rounded-lg p-0.5 border border-gold-900/10">
                        <button
                          onClick={() => updateCartQty(index, -1)}
                          className="w-5 h-5 flex items-center justify-center text-xs text-gray-300 hover:bg-navy-800 rounded font-semibold"
                        >
                          -
                        </button>
                        <span className="w-6 text-center text-xs font-bold text-white font-mono">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateCartQty(index, 1)}
                          className="w-5 h-5 flex items-center justify-center text-xs text-gray-300 hover:bg-navy-800 rounded font-semibold"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    {/* Instructions writing sub-pane */}
                    {isWritingInstruction && (
                      <div className="mt-3 space-y-1.5">
                        <input
                          type="text"
                          value={activeInstruction}
                          onChange={(e) => setActiveInstruction(e.target.value)}
                          placeholder="e.g. No mayo, extra hot, double spice..."
                          className="w-full bg-navy-950 border border-gold-500/20 rounded p-1.5 text-[10px] text-white focus:outline-none focus:ring-1 focus:ring-gold-500"
                        />
                        <div className="flex justify-end gap-1.5 text-[9px]">
                          <button
                            onClick={() => setInstructionInputId(null)}
                            className="bg-navy-900 border border-gold-900/15 text-gray-400 px-2 py-0.5 rounded hover:text-white"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={() => saveInstruction(index)}
                            className="bg-gold-500 text-navy-950 font-bold px-2 py-0.5 rounded"
                          >
                            Save
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Pricing totals, Split calculations, Promo coupons */}
        <div className="pt-4 border-t border-navy-950 space-y-4">
          
          {/* Coupon / Promocodes */}
          <div className="flex gap-2">
            <input
              type="text"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              placeholder="ROYAL50, SHAHI10"
              className="bg-navy-950 border border-gold-900/10 hover:border-gold-500/20 text-white font-mono text-xs font-semibold px-2.5 py-1.5 rounded-lg flex-1 outline-none focus:ring-1 focus:ring-gold-500 transition"
            />
            <button
              onClick={applyCouponCode}
              className="bg-navy-950 hover:bg-navy-950 border border-gold-500/30 text-gold-400 px-3.5 py-1.5 text-xs font-semibold rounded-lg hover:border-gold-500 transition-colors"
            >
              Apply
            </button>
          </div>

          {/* Discount Manual Override */}
          <div className="flex items-center justify-between text-xs p-1 bg-navy-950/40 rounded-lg">
            <span className="text-gray-400">Fixed/Perc. Discount:</span>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setDiscountType(discountType === 'percentage' ? 'fixed' : 'percentage')}
                className="bg-gold-900/20 border border-gold-500/20 text-gold-400 rounded px-1.5 py-0.5 text-[9px] font-bold uppercase transition"
              >
                {discountType}
              </button>
              <input
                type="number"
                value={discountValue || ''}
                onChange={(e) => setDiscountValue(Number(e.target.value))}
                className="bg-navy-950 border border-gold-900/10 w-16 text-center text-xs font-mono font-bold text-white rounded p-1"
                placeholder="0"
                min="0"
              />
            </div>
          </div>

          {/* Split Bill controls */}
          <div className="bg-navy-950/60 p-2 rounded-xl border border-navy-800/30 space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="text-gray-400">Divide Bill / Split</span>
              <button
                onClick={() => setShowSplitDrawer(!showSplitDrawer)}
                className="text-[10px] text-gold-400 underline hover:text-gold-300 font-semibold"
              >
                {showSplitDrawer ? 'Hide Details' : 'Split Calculator'}
              </button>
            </div>
            {showSplitDrawer && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-gray-500">Split headcount:</span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setSplitCount(Math.max(2, splitCount - 1))}
                      className="w-5 h-5 bg-navy-800 rounded flex items-center justify-center text-xs text-white"
                    >
                      -
                    </button>
                    <span className="text-xs font-mono text-white font-bold w-6 text-center">{splitCount}</span>
                    <button
                      onClick={() => setSplitCount(splitCount + 1)}
                      className="w-5 h-5 bg-navy-800 rounded flex items-center justify-center text-xs text-white"
                    >
                      +
                    </button>
                  </div>
                </div>
                <div className="flex justify-between items-center text-xs p-1.5 bg-navy-950 rounded border border-gold-900/10">
                  <span className="text-[10px] text-gold-400">Per guest share:</span>
                  <span className="font-mono text-white font-bold">
                    {currencySymbol} {Math.round(netTotal / splitCount).toLocaleString()}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Subtotal and taxes summaries */}
          <div className="space-y-1.5 bg-navy-950/50 p-3 rounded-xl border border-navy-800/10 text-xs">
            <div className="flex justify-between text-gray-400">
              <span>Subtotal:</span>
              <span className="font-mono text-white">{currencySymbol} {cartSubtotal.toLocaleString()}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-rose-400">
                <span>Discount applied:</span>
                <span className="font-mono">-{currencySymbol} {discountAmount.toLocaleString()}</span>
              </div>
            )}
            <div className="flex justify-between text-gray-400">
              <span>Taxes & charges:</span>
              <span className="text-gray-500">Calculated on Checkout</span>
            </div>
            <div className="flex justify-between font-bold text-white border-t border-navy-800 pt-1.5 text-sm">
              <span>Payable Total:</span>
              <span className="font-mono text-gold-400 text-base">{currencySymbol} {netTotal.toLocaleString()}</span>
            </div>
          </div>

          {/* Core Checkout Buttons */}
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={triggerOrderHold}
              className="flex items-center gap-1.5 justify-center py-2 px-3 border border-amber-500/30 text-amber-400 rounded-xl hover:bg-amber-950/20 text-xs font-semibold transition"
            >
              <Pause size={14} /> Hold Tab
            </button>
            <button
              onClick={triggerProceedToCheckout}
              disabled={cart.length === 0}
              className="bg-gradient-to-r from-gold-600 to-gold-500 hover:from-gold-500 hover:to-gold-400 text-navy-950 font-bold py-2 px-4 rounded-xl transition duration-200 shadow-xl flex items-center justify-center gap-1.5 text-xs disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Checkout Pay <ChevronDown size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* SELECT THEME/VARIANTS POPUP MODAL */}
      {selectedItemForVariant && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-navy-900 border border-gold-800/40 rounded-2xl w-full max-w-sm p-6 relative shadow-2xl gold-glow">
            <h3 className="text-md font-bold text-white mb-1">Select Variant Size</h3>
            <p className="text-xs text-gray-400 mb-4">Choose layout variant size option for {selectedItemForVariant.name}</p>

            <div className="space-y-2">
              {selectedItemForVariant.variants?.map((v) => (
                <button
                  key={v.name}
                  onClick={() => {
                    addToCartDirect(selectedItemForVariant, v.name, v.price);
                    setSelectedItemForVariant(null);
                  }}
                  className="w-full flex justify-between items-center bg-navy-950 border border-gold-900/10 hover:border-gold-500 text-left p-3.5 rounded-xl transition text-xs"
                >
                  <span className="font-bold text-white uppercase">{v.name}</span>
                  <span className="font-mono text-gold-500 font-extrabold">{currencySymbol} {v.price.toLocaleString()}</span>
                </button>
              ))}
            </div>

            <button
              onClick={() => setSelectedItemForVariant(null)}
              className="w-full mt-4 text-center text-xs text-gray-400 hover:text-white"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* TABLE TRANSFER UTILITY MODAL */}
      {showTransferModal && activeTableId && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-navy-900 border border-gold-800/40 rounded-2xl p-6 max-w-sm w-full shadow-2xl gold-glow">
            <h4 className="text-md font-bold text-white">Relocate Active Table</h4>
            <p className="text-xs text-gray-400 mt-1 mb-4">Move order details of Table {activeTableId} to</p>

            <div className="grid grid-cols-4 gap-2 mb-4">
              {tables
                .filter(t => t.id !== activeTableId)
                .map(t => (
                  <button
                    key={t.id}
                    onClick={() => setTransferTargetId(t.id)}
                    className={`p-2 rounded font-mono text-xs border font-bold transition ${
                      transferTargetId === t.id
                        ? 'bg-gold-500 text-navy-950 border-gold-500'
                        : 'bg-navy-950 text-white border-gold-900/20 hover:border-gold-500/30'
                    }`}
                  >
                    T{t.id}
                  </button>
                ))}
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => { setShowTransferModal(false); setTransferTargetId(null); }}
                className="flex-1 py-2 text-xs border border-gold-900/10 bg-navy-950 rounded-lg text-gray-400"
              >
                Close Cancel
              </button>
              <button
                onClick={triggerTableTransfer}
                disabled={!transferTargetId}
                className="flex-1 py-2 text-xs bg-gold-500 text-navy-950 font-bold rounded-lg hover:bg-gold-400 disabled:opacity-40 transition"
              >
                Confirm Move
              </button>
            </div>
          </div>
        </div>
      )}

      {/* LOCAL NOTIFICATION POPUP PANEL */}
      {localToast && (
        <div className="fixed bottom-4 right-4 z-50 flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg border shadow-xl animate-fade-in bg-navy-900 border-slate-800 max-w-sm">
          <span className="text-sm">{localToast.type === 'success' ? '⚡' : '⚠️'}</span>
          <span className="text-xs font-bold text-white">{localToast.text}</span>
        </div>
      )}
    </div>
  );
}
