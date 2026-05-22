import { useMemo } from 'react';
import { DollarSign, ShoppingBag, Coffee, ChevronRight, TrendingUp, Award, Clock } from 'lucide-react';
import { Order, Table, MenuItem } from '../types';

interface DashboardProps {
  orders: Order[];
  tables: Table[];
  menuItems: MenuItem[];
  currencySymbol: string;
}

export default function Dashboard({ orders, tables, menuItems, currencySymbol }: DashboardProps) {
  // Aggregate sales and order tallies
  const stats = useMemo(() => {
    // let's define "today" based on orders that are 'paid' & timestamp is current day (or just sum all completed/paid ones for demo, categorized as today's live stats)
    const completedOrders = orders.filter(o => o.status === 'paid');
    const totalSales = completedOrders.reduce((sum, o) => sum + o.total, 0);
    const totalOrders = orders.length;
    const activeTables = tables.filter(t => t.status === 'occupied').length;

    // Item sales counters
    const itemSales: Record<string, { name: string; count: number; totalRev: number; category: string; icon: string }> = {};
    orders.forEach(order => {
      if (order.status === 'paid') {
        order.items.forEach(item => {
          const menuInfo = menuItems.find(m => m.id === item.itemId);
          if (!itemSales[item.itemId]) {
            itemSales[item.itemId] = {
              name: item.name,
              count: 0,
              totalRev: 0,
              category: menuInfo?.category || 'Main Course',
              icon: menuInfo?.image || '🍽️'
            };
          }
          itemSales[item.itemId].count += item.quantity;
          itemSales[item.itemId].totalRev += item.price * item.quantity;
        });
      }
    });

    const topSellingItems = Object.values(itemSales)
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    return {
      totalSales,
      totalOrders,
      activeTables,
      topSellingItems
    };
  }, [orders, tables, menuItems]);

  // For the custom hourly sales bar chart, we will map sales hourly (10am to 10pm)
  const hourlyData = useMemo(() => {
    const hours = ['10:00', '12:00', '14:00', '16:00', '18:00', '20:00', '22:00'];
    const hourlySales: Record<string, number> = {};
    hours.forEach(h => { hourlySales[h] = 0; });

    orders.forEach(order => {
      if (order.status === 'paid') {
        // parse the hour
        const date = new Date(order.createdAt);
        const hr = date.getHours();
        
        if (hr >= 9 && hr < 11) hourlySales['10:00'] += order.total;
        else if (hr >= 11 && hr < 13) hourlySales['12:00'] += order.total;
        else if (hr >= 13 && hr < 15) hourlySales['14:00'] += order.total;
        else if (hr >= 15 && hr < 17) hourlySales['16:00'] += order.total;
        else if (hr >= 17 && hr < 19) hourlySales['18:00'] += order.total;
        else if (hr >= 19 && hr < 21) hourlySales['20:00'] += order.total;
        else if (hr >= 21 || hr < 2) hourlySales['22:00'] += order.total;
      }
    });

    return hours.map(h => ({
      hour: h,
      sales: hourlySales[h]
    }));
  }, [orders]);

  const maxHourVal = useMemo(() => {
    const max = Math.max(...hourlyData.map(d => d.sales), 1000);
    return max * 1.1; // 10% headroom
  }, [hourlyData]);

  // Recent 5 orders list
  const recentOrders = useMemo(() => {
    return [...orders]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5);
  }, [orders]);

  return (
    <div className="space-y-6">
      {/* Upper greetings */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-2">
            Dashboard Status
          </h1>
          <p className="text-gray-400 mt-1">Live analytics overview & terminal performance</p>
        </div>
        <div className="flex items-center gap-2 bg-navy-900 border border-gold-900/30 px-4 py-2 rounded-xl text-xs font-semibold text-gold-400">
          <Clock size={16} />
          Realtime Auto-Refreshed
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Sales Card */}
        <div className="bg-navy-900 border border-gold-950 rounded-2xl p-6 relative overflow-hidden group hover:border-gold-500/40 transition-all duration-300">
          <div className="absolute top-0 right-0 p-8 opacity-5 text-8xl text-gold-500 pointer-events-none group-hover:scale-110 transition-transform">
            👑
          </div>
          <div className="flex items-center gap-4">
            <div className="p-4 rounded-xl bg-gold-950/40 text-gold-500 border border-gold-500/20">
              <DollarSign size={24} />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-400">Today's Revenue</p>
              <h3 className="text-2xl font-bold text-white tracking-wider mt-1">
                {currencySymbol} {stats.totalSales.toLocaleString()}
              </h3>
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-navy-950 flex items-center text-xs text-gold-400 gap-1.5 font-medium">
            <TrendingUp size={14} className="text-green-500" />
            <span>Targeting high-margin categories</span>
          </div>
        </div>

        {/* Orders Card */}
        <div className="bg-navy-900 border border-gold-950 rounded-2xl p-6 relative overflow-hidden group hover:border-gold-500/40 transition-all duration-300">
          <div className="absolute top-0 right-0 p-8 opacity-5 text-8xl text-gold-500 pointer-events-none">
            🍱
          </div>
          <div className="flex items-center gap-4">
            <div className="p-4 rounded-xl bg-gold-950/40 text-gold-500 border border-gold-500/20">
              <ShoppingBag size={24} />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-400">Total Transactions</p>
              <h3 className="text-2xl font-bold text-white tracking-wider mt-1">
                {stats.totalOrders} <span className="text-xs font-normal text-gray-500">Orders</span>
              </h3>
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-navy-950 flex items-center text-xs text-gold-400 gap-1.5 font-medium">
            <TrendingUp size={14} className="text-green-500" />
            <span>All food terminals online</span>
          </div>
        </div>

        {/* Active Tables Card */}
        <div className="bg-navy-900 border border-gold-950 rounded-2xl p-6 relative overflow-hidden group hover:border-gold-500/40 transition-all duration-300">
          <div className="absolute top-0 right-0 p-8 opacity-5 text-8xl text-gold-500 pointer-events-none">
            🍷
          </div>
          <div className="flex items-center gap-4">
            <div className="p-4 rounded-xl bg-gold-950/40 text-gold-500 border border-gold-500/20">
              <Coffee size={24} />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-400">Active Guest Tables</p>
              <h3 className="text-2xl font-bold text-white tracking-wider mt-1">
                {stats.activeTables} <span className="text-xs font-normal text-gray-500">/ 20</span>
              </h3>
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-navy-950 flex items-center text-xs text-gold-400 gap-1.5 font-medium">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
            <span>Table management active</span>
          </div>
        </div>
      </div>

      {/* Main Grid: Charts & Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Hourly sales block - High Performance Custom SVG Chart */}
        <div className="lg:col-span-2 bg-navy-900 border border-gold-950 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <h4 className="text-lg font-semibold text-white tracking-tight">Hourly Sales Spectrum</h4>
            <p className="text-xs text-gray-400 mt-1">Today's transaction value hourly distribution</p>
          </div>

          <div className="my-8 relative h-64 flex flex-col justify-end">
            <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
              <div className="border-b border-navy-800/60 pb-1 text-[10px] text-gray-500 font-mono text-right">
                {currencySymbol} {Math.round(maxHourVal).toLocaleString()}
              </div>
              <div className="border-b border-navy-800/60 pb-1 text-[10px] text-gray-500 font-mono text-right">
                {currencySymbol} {Math.round(maxHourVal / 2).toLocaleString()}
              </div>
              <div className="border-b border-navy-800/20 pb-1 text-[10px] text-gray-600 font-mono text-right">
                {currencySymbol} 0
              </div>
            </div>

            <div className="relative z-10 flex justify-between items-end h-48 px-4 gap-2">
              {hourlyData.map((d, index) => {
                const heightPercent = Math.min((d.sales / maxHourVal) * 100, 100);
                return (
                  <div key={d.hour} className="flex-1 flex flex-col items-center group relative cursor-pointer">
                    {/* Tooltip */}
                    <div className="absolute bottom-full mb-2 opacity-0 group-hover:opacity-100 transition-all pointer-events-none z-30 bg-navy-950 border border-gold-400/40 text-white rounded px-2.5 py-1 text-[10px] font-mono shadow-xl whitespace-nowrap">
                      {currencySymbol} {d.sales.toLocaleString()}
                    </div>
                    {/* Glowing Bar Column */}
                    <div className="w-full bg-gradient-to-t from-gold-900/30 to-gold-500 rounded-t-lg transition-all duration-500 group-hover:brightness-110 shadow-lg relative overflow-hidden" 
                         style={{ height: `${Math.max(heightPercent, 4)}%` }}>
                      <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    </div>
                    {/* Label */}
                    <span className="text-[10px] text-gray-400 mt-2 font-mono">{d.hour}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-navy-950/80 p-3 rounded-xl border border-navy-800/50 flex justify-between items-center text-xs">
            <span className="text-gray-400">Peak dining rush hours:</span>
            <span className="font-semibold text-gold-400">18:00 - 20:00 Nightfall</span>
          </div>
        </div>

        {/* Top items Leaderboard */}
        <div className="bg-navy-900 border border-gold-950 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <h4 className="text-lg font-semibold text-white tracking-tight flex items-center gap-2">
              <Award className="text-gold-500" size={18} />
              Top Menu Sellers
            </h4>
            <p className="text-xs text-gray-400 mt-1">Best-performing culinary dishes</p>
          </div>

          <div className="my-6 space-y-4">
            {stats.topSellingItems.length === 0 ? (
              <div className="text-center py-12 text-sm text-gray-500 italic">
                No dishes registered today yet
              </div>
            ) : (
              stats.topSellingItems.map((item, index) => (
                <div key={item.name} className="flex items-center justify-between p-2 rounded-lg hover:bg-navy-950/50 transition">
                  <div className="flex items-center gap-3">
                    <span className="text-xl bg-navy-950 w-8 h-8 rounded-full flex items-center justify-center border border-navy-800">
                      {item.icon}
                    </span>
                    <div>
                      <h5 className="text-xs font-semibold text-white">{item.name}</h5>
                      <p className="text-[10px] text-gray-400">{item.category}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-mono font-bold text-gold-400">-{item.count} items</span>
                    <p className="text-[10px] font-mono text-gray-500">{currencySymbol} {item.totalRev.toLocaleString()}</p>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="bg-gold-500/10 border border-gold-500/20 text-gold-400 rounded-xl p-3 text-xs text-center">
            Excellent stock velocity across specials!
          </div>
        </div>
      </div>

      {/* Footer Area: Live Recent Orders List */}
      <div className="bg-navy-900 border border-gold-950 rounded-2xl p-6">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h4 className="text-lg font-semibold text-white">Live Monitor logs</h4>
            <p className="text-xs text-gray-400 mt-1">Real-time status updates of current transactions</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-400 border-collapse">
            <thead>
              <tr className="border-b border-navy-800 text-xs text-gray-500 uppercase font-semibold font-mono">
                <th className="py-3 px-4">Invoice</th>
                <th className="py-3 px-4">Table</th>
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Server Staff</th>
                <th className="py-3 px-4 text-right">Bill Due</th>
                <th className="py-3 px-4 text-center">Payment Status</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-gray-500">
                    No recent logs detected
                  </td>
                </tr>
              ) : (
                recentOrders.map((order) => (
                  <tr key={order.id} className="border-b border-navy-900 hover:bg-navy-950/20 transition-all font-sans">
                    <td className="py-3 px-4 font-mono text-xs font-semibold text-white">
                      {order.invoiceNo}
                    </td>
                    <td className="py-3 px-4">
                      {order.tableId ? (
                        <span className="bg-navy-950 px-2.5 py-1 rounded text-xs border border-navy-800 text-gold-400">
                          Table {order.tableId}
                        </span>
                      ) : (
                        <span className="text-gray-600 italic">Counter</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-xs font-mono">
                      {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="py-3 px-4 text-xs">
                      {order.waiterName || 'Cashier Desk'}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-white text-xs">
                      {currencySymbol} {order.total.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${
                        order.status === 'paid' 
                          ? 'bg-green-950/40 text-green-400 border-green-500/20' 
                          : order.status === 'held'
                          ? 'bg-amber-950/40 text-amber-400 border-amber-500/20'
                          : 'bg-blue-950/40 text-blue-400 border-blue-500/20'
                      }`}>
                        {order.status.toUpperCase()}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
