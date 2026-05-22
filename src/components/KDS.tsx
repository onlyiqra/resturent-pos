import { useState, useEffect } from 'react';
import { ChefHat, CheckSquare, Clock, Flame, AlertTriangle, ShieldAlert } from 'lucide-react';
import { Order, OrderStatus } from '../types';

interface KDSProps {
  orders: Order[];
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  currencySymbol: string;
}

export default function KDS({ orders, onUpdateOrderStatus, currencySymbol }: KDSProps) {
  const [secondsTick, setSecondsTick] = useState(0);

  // Live timer tick for active order calculations
  useEffect(() => {
    const interval = setInterval(() => {
      setSecondsTick(prev => prev + 1);
    }, 10000); // refresh time calculation every 10 seconds
    return () => clearInterval(interval);
  }, []);

  // Filter KDS active orders (we don't show paid, archived or held orders on active cooks display)
  const activeKDSOrders = orders.filter(o => 
    o.status === 'pending' || o.status === 'preparing' || o.status === 'ready'
  );

  const getElapsedTimeMins = (createdAtStr: string) => {
    const elapsedMs = Date.now() - new Date(createdAtStr).getTime();
    return Math.floor(elapsedMs / 60000);
  };

  const statusMilestones: Array<{ label: string; status: OrderStatus; style: string }> = [
    { label: '🔥 Preparing', status: 'preparing', style: 'bg-amber-900/30 text-amber-400 border-amber-500/20 hover:bg-amber-500 hover:text-navy-950' },
    { label: '⭐ Mark Ready', status: 'ready', style: 'bg-green-900/30 text-green-400 border-green-500/20 hover:bg-green-500 hover:text-navy-950' },
    { label: '🤵 Hand to Server', status: 'served', style: 'bg-blue-900/30 text-blue-400 border-blue-500/20 hover:bg-blue-500 hover:text-navy-950' }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-2.5">
            <ChefHat className="text-gold-500 animate-pulse" size={28} />
            Kitchen Display System (KDS)
          </h1>
          <p className="text-gray-400 mt-1">Cook execution status logs, dish priorities, and fulfillment</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-xs bg-navy-900 border border-gold-900/20 p-2.5 rounded-xl text-gray-300">
            Active KDS Tabs count: <span className="text-gold-500 font-bold font-mono">{activeKDSOrders.length}</span>
          </div>
        </div>
      </div>

      {activeKDSOrders.length === 0 ? (
        <div className="py-20 bg-navy-900 border border-navy-800 rounded-2xl text-center">
          <Flame size={48} className="mx-auto text-gray-700 animate-pulse mb-3" />
          <h3 className="text-lg font-bold text-gray-400">Kitchen Calm / Compliant</h3>
          <p className="text-sm text-gray-500 mt-1">No pending orders registered on live screen terminal</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {activeKDSOrders.map((order) => {
            const elapsedMins = getElapsedTimeMins(order.createdAt);
            const isDelayed = elapsedMins >= 15; // turns red border on delay
            const isPriority = order.isPriority;

            return (
              <div
                key={order.id}
                className={`bg-navy-900 rounded-2xl border-2 shadow-xl flex flex-col justify-between overflow-hidden relative transition transition-all duration-300 ${
                  isDelayed 
                    ? 'border-red-500/50 glow-red animate-pulse' 
                    : isPriority
                    ? 'border-gold-500/50 shadow-[0_0_15px_rgba(212,175,55,0.15)] bg-gradient-to-b from-navy-900 via-navy-900 to-gold-950/20'
                    : 'border-gold-950/40 hover:border-gold-500/20'
                }`}
              >
                {/* Delayed Timer Alert */}
                {isDelayed && (
                  <div className="bg-red-500 text-white text-center py-1 text-[10px] font-bold uppercase tracking-widest flex items-center justify-center gap-1">
                    <AlertTriangle size={12} /> CRITICAL DELAY: EXCEEDED 15 MINS!
                  </div>
                )}

                {/* Priority highlight */}
                {isPriority && !isDelayed && (
                  <div className="bg-gradient-to-r from-gold-600 to-gold-500 text-navy-950 text-center py-1 text-[10px] font-bold uppercase tracking-widest flex items-center justify-center gap-1.5 shadow">
                    <ShieldAlert size={12} /> Priority Express VIP Order
                  </div>
                )}

                {/* Header portion */}
                <div className="p-4 border-b border-navy-950 space-y-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[10px] uppercase font-bold tracking-widest text-gold-400 font-mono">Invoice</span>
                      <h4 className="text-sm font-bold text-white font-mono">{order.invoiceNo}</h4>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] uppercase font-bold tracking-widest text-gray-500">Grid Target</span>
                      <div className="text-white font-bold text-xs">
                        {order.tableId ? `Table ${order.tableId}` : 'Counter'}
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-between items-center text-xs pt-1 border-t border-navy-950/40">
                    <span className="text-[10px] text-gray-400">Server: {order.waiterName || 'Cashier Desk'}</span>
                    <span className={`flex items-center gap-1 font-mono font-bold ${isDelayed ? 'text-red-400' : 'text-gold-400'}`}>
                      <Clock size={12} /> {elapsedMins} mins elapsed
                    </span>
                  </div>
                </div>

                {/* Cooking Items details */}
                <div className="p-4 flex-1 space-y-3">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="bg-navy-950/60 p-2.5 rounded-lg border border-navy-800/10 flex justify-between items-start gap-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="text-white text-xs font-bold leading-tight uppercase font-sans">
                            {item.name}
                          </span>
                          {item.variantName && (
                            <span className="text-[9px] bg-gold-950 text-gold-400 px-1 py-0.5 rounded font-bold font-mono">
                              {item.variantName}
                            </span>
                          )}
                        </div>
                        {item.specialInstructions && (
                          <div className="text-[10px] text-amber-400 font-semibold italic mt-1 bg-amber-950/20 p-1 rounded">
                            ⚠️ "{item.specialInstructions}"
                          </div>
                        )}
                      </div>
                      <span className="text-xs font-bold font-mono text-gold-500 bg-navy-950 px-2 py-1 rounded border border-navy-900 leading-none">
                        x{item.quantity}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Status Transitions buttons footer */}
                <div className="p-3 bg-navy-950 border-t border-navy-850 space-y-2 mt-auto">
                  <div className="flex justify-between items-center mb-1 text-[10px] uppercase font-bold text-gray-500">
                    <span>Active Status:</span>
                    <span className="text-white font-semibold">{order.status.toUpperCase()}</span>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-1.5">
                    {statusMilestones.map((mile) => (
                      <button
                        key={mile.status}
                        onClick={() => onUpdateOrderStatus(order.id, mile.status)}
                        className={`py-2 px-1 rounded-lg text-[10px] font-bold border transition text-center ${mile.style} ${
                          order.status === mile.status ? 'grayscale-[40%] border-white' : ''
                        }`}
                      >
                        {mile.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
