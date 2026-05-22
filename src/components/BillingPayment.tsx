import { useState, useMemo } from 'react';
import { CartItem, RestaurantConfig, User, Order } from '../types';
import { DollarSign, Printer, MessageSquare, CreditCard, ChevronRight } from 'lucide-react';

interface BillingProps {
  cartItems: CartItem[];
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  couponCode: string;
  config: RestaurantConfig;
  currentUser: User | null;
  activeTableId: number | null;
  customerPhone?: string;
  onPaymentSuccess: (finalOrder: Order) => void;
  onCancel: () => void;
  currencySymbol: string;
}

export default function BillingPayment({
  cartItems,
  discountType,
  discountValue,
  couponCode,
  config,
  currentUser,
  activeTableId,
  customerPhone = "None",
  onPaymentSuccess,
  onCancel,
  currencySymbol
}: BillingProps) {
  // Taxes and payment states
  const [gstEnabled, setGstEnabled] = useState(true);
  const [serviceChargePercent, setServiceChargePercent] = useState<number>(5); // default standard 5% service charge
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | 'jazzcash' | 'easypaisa' | 'bank_transfer'>('cash');
  const [cashTendered, setCashTendered] = useState<number>(0);

  // Math aggregates
  const subtotal = useMemo(() => {
    return cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  }, [cartItems]);

  const discountAmount = useMemo(() => {
    if (discountType === 'percentage') {
      return Number(((subtotal * discountValue) / 100).toFixed(0));
    }
    return discountValue;
  }, [subtotal, discountType, discountValue]);

  const afterDiscountSubtotal = useMemo(() => {
    return Math.max(subtotal - discountAmount, 0);
  }, [subtotal, discountAmount]);

  const gstAmount = useMemo(() => {
    if (!gstEnabled) return 0;
    // Standard 16% GST
    return Number((afterDiscountSubtotal * 0.16).toFixed(0));
  }, [afterDiscountSubtotal, gstEnabled]);

  const serviceChargeAmount = useMemo(() => {
    return Number(((afterDiscountSubtotal * serviceChargePercent) / 100).toFixed(0));
  }, [afterDiscountSubtotal, serviceChargePercent]);

  const total = useMemo(() => {
    return afterDiscountSubtotal + gstAmount + serviceChargeAmount;
  }, [afterDiscountSubtotal, gstAmount, serviceChargeAmount]);

  const cashChange = useMemo(() => {
    if (paymentMethod !== 'cash') return 0;
    return Math.max(cashTendered - total, 0);
  }, [paymentMethod, cashTendered, total]);

  const generateWhatsAppString = () => {
    const msg = `👑 *${config.name}* Receipt 👑
Plot 42, Sector F-11, Islamabad
Invoice: ${Math.floor(Math.random() * 100000)}
Items Ordered:
${cartItems.map(i => `-${i.name} [x${i.quantity}] -> ${currencySymbol} ${(i.price * i.quantity).toLocaleString()}`).join('\n')}
Subtotal: ${currencySymbol} ${subtotal.toLocaleString()}
Discount: ${currencySymbol} ${discountAmount.toLocaleString()}
GST Tax (16%): ${currencySymbol} ${gstAmount.toLocaleString()}
Service (5%): ${currencySymbol} ${serviceChargeAmount.toLocaleString()}
*Payable Net Total: ${currencySymbol} ${total.toLocaleString()}*
Payment: ${paymentMethod.toUpperCase()}
Thank you for your visit!`;

    const cleanPhone = customerPhone.replace(/\D/g, ''); // leave numbers only
    const waLink = `https://wa.me/${cleanPhone || "923001234567"}?text=${encodeURIComponent(msg)}`;
    return waLink;
  };

  const fulfillCheckout = () => {
    if (paymentMethod === 'cash' && cashTendered < total) {
      alert(`Amount Tendered must be equal to or greater than total price: ${currencySymbol} ${total.toLocaleString()}`);
      return;
    }

    const completedOrder: Order = {
      id: `ord-${Date.now()}`,
      invoiceNo: `INV-${Date.now().toString().slice(-10)}`,
      tableId: activeTableId || undefined,
      customerPhone: customerPhone !== "None" ? customerPhone : undefined,
      items: cartItems,
      subtotal,
      discountType,
      discountValue,
      couponCode: couponCode || undefined,
      gstEnabled,
      gstAmount,
      serviceChargePercent,
      serviceChargeAmount,
      total,
      status: 'paid',
      paymentMethod,
      paymentAmountPaid: paymentMethod === 'cash' ? cashTendered : total,
      paymentChange: paymentMethod === 'cash' ? cashChange : 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      waiterId: currentUser?.id,
      waiterName: currentUser?.name
    };

    onPaymentSuccess(completedOrder);
    alert('Transaction final settlement registered. Checkout complete!');
  };

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-navy-900 border border-gold-800/40 rounded-2xl w-full max-w-4xl p-6 relative shadow-2xl grid grid-cols-1 md:grid-cols-12 gap-6 gold-glow my-8">
        
        {/* LEFT COLUMN: RECEIPT PREVIEW DESIGN */}
        <div className="md:col-span-5 bg-white text-gray-900 p-5 rounded-xl font-mono text-xs space-y-4 shadow-inner max-h-[500px] overflow-y-auto border border-gray-300">
          <div className="text-center space-y-1">
            <span className="text-lg font-bold block">{config.logo} {config.name}</span>
            <p className="text-[10px] text-gray-500">{config.address}</p>
            <p className="text-[10px] text-gray-500">Contact: {config.phone}</p>
          </div>

          <div className="border-t border-b border-dashed border-gray-400 py-2 space-y-1 text-[10px]">
            <div className="flex justify-between">
              <span>Date Tracker:</span>
              <span>{new Date().toLocaleDateString()} {new Date().toLocaleTimeString()}</span>
            </div>
            <div className="flex justify-between">
              <span>Target:</span>
              <span>{activeTableId ? `Table ${activeTableId}` : 'Counter Takeaway'}</span>
            </div>
            <div className="flex justify-between">
              <span>Host server:</span>
              <span>{currentUser?.name || "Cashier Desk"}</span>
            </div>
            {customerPhone && customerPhone !== "None" && (
              <div className="flex justify-between">
                <span>VIP Phone:</span>
                <span>{customerPhone}</span>
              </div>
            )}
          </div>

          {/* Receipt items list */}
          <div className="space-y-2">
            <div className="flex justify-between font-bold border-b pb-1 text-[10px] text-gray-500">
              <span>Dish desc</span>
              <span>Qty</span>
              <span className="text-right">Price Tally</span>
            </div>
            {cartItems.map((item, id) => (
              <div key={id} className="space-y-0.5 font-mono text-[11px]">
                <div className="flex justify-between">
                  <span>{item.name} {item.variantName ? `(${item.variantName})` : ''}</span>
                  <span>{item.quantity}</span>
                  <span className="text-right">{(item.price * item.quantity).toLocaleString()}</span>
                </div>
                {item.specialInstructions && (
                  <span className="text-[9px] text-gray-500 italic block">-{item.specialInstructions}</span>
                )}
              </div>
            ))}
          </div>

          {/* Aggregations list */}
          <div className="border-t border-dashed border-gray-400 pt-2 space-y-1">
            <div className="flex justify-between text-[11px]">
              <span>Subtotal:</span>
              <span>{subtotal.toLocaleString()}</span>
            </div>
            
            {discountAmount > 0 && (
              <div className="flex justify-between text-red-600 text-[11px]">
                <span>Coupon Discount ({couponCode || 'Manual'}):</span>
                <span>-{discountAmount.toLocaleString()}</span>
              </div>
            )}

            <div className="flex justify-between text-[11px]">
              <span>GST Tax (16%):</span>
              <span>{gstAmount.toLocaleString()}</span>
            </div>

            <div className="flex justify-between text-[11px]">
              <span>Service Charge ({serviceChargePercent}%):</span>
              <span>{serviceChargeAmount.toLocaleString()}</span>
            </div>

            <div className="flex justify-between font-extrabold text-sm border-t pt-1.5 mt-1 border-gray-300">
              <span>TOTAL DUE ({currencySymbol}):</span>
              <span>{total.toLocaleString()}</span>
            </div>
          </div>

          {/* Cash payments change */}
          {paymentMethod === 'cash' && cashTendered > 0 && (
            <div className="bg-gray-100 p-2 rounded space-y-0.5 text-[10px]">
              <div className="flex justify-between">
                <span>Money Tendered:</span>
                <span>{cashTendered.toLocaleString()}</span>
              </div>
              <div className="flex justify-between font-bold text-green-700">
                <span>Calculated Change:</span>
                <span>{cashChange.toLocaleString()}</span>
              </div>
            </div>
          )}

          <div className="text-center pt-4 border-t border-dashed border-gray-400 space-y-1">
            <p className="text-[10px] font-bold uppercase">{config.receiptHeader}</p>
            <p className="text-[9px] text-gray-500 whitespace-pre-line">{config.receiptFooter}</p>
          </div>
        </div>

        {/* RIGHT COLUMN: INTERACTIVE CONTROLS */}
        <div className="md:col-span-7 flex flex-col justify-between space-y-6">
          <div>
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-lg font-bold text-white">Payment Gateway Settlement</h3>
                <p className="text-xs text-gold-400 mt-1">Configure tax parameters and final payment method</p>
              </div>
              <button
                onClick={onCancel}
                className="text-gray-400 hover:text-white p-1 text-sm font-semibold bg-navy-950 border border-gold-900/10 rounded-lg hover:border-gold-500/20"
              >
                Cancel / Return
              </button>
            </div>

            {/* Surcharges Adjusters */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              
              {/* GST Toggle */}
              <div className="bg-navy-950/60 p-3.5 border border-navy-850 rounded-xl space-y-1.5 flex flex-col justify-between">
                <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">GST Sales Tax (16%)</span>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-xs font-semibold text-white">Toggle Active</span>
                  <button
                    onClick={() => setGstEnabled(!gstEnabled)}
                    className={`w-12 h-6 rounded-full p-0.5 transition ${gstEnabled ? 'bg-gold-500' : 'bg-navy-900'}`}
                  >
                    <div className={`w-5 h-5 rounded-full bg-navy-950 transition ${gstEnabled ? 'translate-x-6' : 'translate-x-0'}`} />
                  </button>
                </div>
              </div>

              {/* Service charge percentage */}
              <div className="bg-navy-950/60 p-3.5 border border-navy-850 rounded-xl space-y-1.5">
                <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">Service Charges (%)</span>
                <select
                  value={serviceChargePercent}
                  onChange={(e) => setServiceChargePercent(Number(e.target.value))}
                  className="bg-navy-950 border border-gold-900/10 rounded-lg text-xs py-1 px-2.5 text-white w-full outline-none focus:ring-1 focus:ring-gold-500"
                >
                  <option value={0}>0% None</option>
                  <option value={5}>5% Standard</option>
                  <option value={10}>10% Fine Dining</option>
                  <option value={15}>15% Royal Luxury</option>
                </select>
              </div>
            </div>

            {/* Payment Method Selector */}
            <div className="space-y-2">
              <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider block mb-1">Choose Payment Channel</span>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { value: 'cash', label: '💵 CASH' },
                  { value: 'card', label: '💳 CARD' },
                  { value: 'jazzcash', label: '📱 JAZZCASH' },
                  { value: 'easypaisa', label: '🍏 EASYPAISA' },
                  { value: 'bank_transfer', label: '🏦 BANK' },
                ].map((channel) => (
                  <button
                    key={channel.value}
                    onClick={() => setPaymentMethod(channel.value as any)}
                    className={`py-3 px-2 rounded-xl text-xs font-extrabold border transition ${
                      paymentMethod === channel.value
                        ? 'bg-gradient-to-r from-gold-600 to-gold-500 border-gold-500 text-navy-950 shadow-md'
                        : 'bg-navy-950 border-gold-900/10 text-gray-300 hover:text-white'
                    }`}
                  >
                    {channel.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Cash dynamic helper inputs */}
            {paymentMethod === 'cash' && (
              <div className="mt-6 bg-navy-950 border border-gold-500/20 p-5 rounded-2xl space-y-4">
                <div className="flex justify-between items-center">
                  <div>
                    <span className="text-[10px] uppercase font-extrabold text-gold-400 tracking-wider block">Specify Cash Tendered</span>
                    <span className="text-xs text-gray-400">Enter cash handed by guest</span>
                  </div>
                  <input
                    type="number"
                    value={cashTendered || ''}
                    onChange={(e) => setCashTendered(Number(e.target.value))}
                    className="bg-navy-900 border border-gold-500 w-36 px-3 py-2 text-center text-sm font-bold font-mono text-white rounded-lg focus:outline-none"
                    placeholder="0"
                  />
                </div>

                {/* Quick cash shortcut entries */}
                <div className="flex justify-between gap-1.5">
                  {[total, total + 100, Math.ceil(total / 500) * 500, Math.ceil(total / 1000) * 1000].map((val, id) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setCashTendered(Math.round(val))}
                      className="bg-navy-900 hover:bg-gold-500 hover:text-navy-950 border border-gold-900/10 text-[10px] font-mono font-semibold px-2 py-1.5 rounded transition"
                    >
                      {currencySymbol} {Math.round(val).toLocaleString()}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Fulfill actions */}
          <div className="pt-4 border-t border-navy-950 space-y-3">
            <div className="flex gap-2">
              <button
                onClick={() => window.print()}
                className="flex items-center gap-1.5 py-2.5 px-4 rounded-xl border border-gold-900/20 text-gold-400 bg-navy-950 font-bold hover:border-gold-500 transition text-xs"
              >
                <Printer size={15} /> Print Physical Receipt
              </button>
              
              {customerPhone && customerPhone !== "None" && (
                <a
                  href={generateWhatsAppString()}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 py-2.5 px-4 rounded-xl bg-green-600/20 hover:bg-green-600 text-green-400 text-xs font-bold border border-green-500/20 hover:text-white transition flex-1 justify-center text-center"
                >
                  <MessageSquare size={15} /> Send PDF on WhatsApp link
                </a>
              )}
            </div>

            <button
              onClick={fulfillCheckout}
              className="w-full bg-gradient-to-r from-gold-600 to-gold-500 hover:from-gold-500 hover:to-gold-400 text-navy-950 font-extrabold py-3.5 rounded-xl shadow-2xl hover:scale-[1.005] active:scale-95 transition flex items-center justify-center gap-2 tracking-wider text-sm uppercase"
            >
              Verify & Complete Settlement <ChevronRight size={18} />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
