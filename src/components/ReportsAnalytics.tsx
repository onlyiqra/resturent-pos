import React, { useState, useMemo } from 'react';
import { Order, User } from '../types';
import { BarChart, PieChart, Star, TrendingUp, Calendar, Printer, Download, Award } from 'lucide-react';

interface ReportsProps {
  orders: Order[];
  staffList: User[];
  currencySymbol: string;
}

export default function ReportsAnalytics({ orders, staffList, currencySymbol }: ReportsProps) {
  const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly'>('weekly');

  const filteredOrders = useMemo(() => {
    const nowMs = Date.now();
    let durationLimit = 7 * 24 * 60 * 60 * 1000; // weekly
    if (period === 'daily') durationLimit = 1 * 24 * 60 * 60 * 1000;
    else if (period === 'monthly') durationLimit = 30 * 24 * 60 * 60 * 1000;

    return orders.filter(o => {
      const orderMs = new Date(o.createdAt).getTime();
      return o.status === 'paid' && (nowMs - orderMs) <= durationLimit;
    });
  }, [orders, period]);

  // Aggregate numbers
  const reportStats = useMemo(() => {
    const totalRev = filteredOrders.reduce((sum, o) => sum + o.total, 0);
    const orderCount = filteredOrders.length;
    const avgTicket = orderCount > 0 ? Number((totalRev / orderCount).toFixed(0)) : 0;

    // Payment methods map
    const methods: Record<string, number> = { cash: 0, card: 0, jazzcash: 0, easypaisa: 0, bank_transfer: 0 };
    filteredOrders.forEach(o => {
      if (o.paymentMethod) {
        methods[o.paymentMethod] = (methods[o.paymentMethod] || 0) + o.total;
      }
    });

    // Best dishes
    const dishes: Record<string, { count: number; rev: number }> = {};
    filteredOrders.forEach(o => {
      o.items.forEach(i => {
        if (!dishes[i.name]) dishes[i.name] = { count: 0, rev: 0 };
        dishes[i.name].count += i.quantity;
        dishes[i.name].rev += i.price * i.quantity;
      });
    });

    const topDishesList = Object.entries(dishes)
      .map(([name, val]) => ({ name, ...val }))
      .sort((a,b) => b.count - a.count)
      .slice(0, 5);

    return {
      totalRev,
      orderCount,
      avgTicket,
      paymentBreakdown: methods,
      topDishesList
    };
  }, [filteredOrders]);

  // Segment proportions for customized graphics
  const totalPaymentSum = useMemo(() => {
    return (Object.values(reportStats.paymentBreakdown) as number[]).reduce((sum, v) => sum + v, 0) || 1;
  }, [reportStats]);

  const paymentColors: Record<string, string> = {
    cash: 'bg-gold-500',
    card: 'bg-cyan-500',
    jazzcash: 'bg-amber-500',
    easypaisa: 'bg-emerald-500',
    bank_transfer: 'bg-indigo-500'
  };

  const paymentLabels: Record<string, string> = {
    cash: 'Cash Drawer',
    card: 'Visa/Master Card',
    jazzcash: 'JazzCash Mobile',
    easypaisa: 'EasyPaisa Mobile',
    bank_transfer: 'Bank Wire Transfer'
  };

  const handleExportData = () => {
    // Generate simple printable JSON/Reports formatted alert
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({
      period,
      stats: {
        totalRevenue: reportStats.totalRev,
        totalOrders: reportStats.orderCount,
        averageAuditValue: reportStats.avgTicket,
        paymentDistribution: reportStats.paymentBreakdown,
        topGainsDishes: reportStats.topDishesList
      }
    }, null, 2));
    
    // Trigger download
    const dlAnchorElem = document.createElement('a');
    dlAnchorElem.setAttribute("href",     dataStr     );
    dlAnchorElem.setAttribute("download", `Royal_Spice_POS_Report_${period}_2026.json`);
    dlAnchorElem.click();
    alert('Report values exported as backup JSON successfully.');
  };

  return (
    <div className="space-y-6">
      
      {/* Upper greetings */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-2">
            System Reports & Analytics
          </h1>
          <p className="text-gray-400 mt-1">Audit operational efficiency, customer spends, and payment channels</p>
        </div>

        <div className="flex bg-navy-900 border border-gold-950 p-1 rounded-xl">
          {(['daily', 'weekly', 'monthly'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setPeriod(t)}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold uppercase transition ${
                period === t
                  ? 'bg-gradient-to-r from-gold-600 to-gold-500 text-navy-950'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-navy-900 border border-gold-950 rounded-2xl p-6">
          <span className="text-[10px] text-gray-500 uppercase font-mono block">Accumulated Income Period</span>
          <h3 className="text-2xl font-extrabold text-white mt-1">
            {currencySymbol} {reportStats.totalRev.toLocaleString()}
          </h3>
          <div className="text-[10px] text-gold-400 mt-2 font-medium flex items-center gap-1">
            <TrendingUp size={12} className="text-green-400" />
            <span>Targeting high margin specials</span>
          </div>
        </div>

        <div className="bg-navy-900 border border-gold-950 rounded-2xl p-6">
          <span className="text-[10px] text-gray-500 uppercase font-mono block">Successful Tickets Served</span>
          <h3 className="text-2xl font-extrabold text-white mt-1">
            {reportStats.orderCount} <span className="text-xs font-normal text-gray-500">Tickets</span>
          </h3>
          <div className="text-[10px] text-gray-400 mt-2">Active kitchen food logs complete</div>
        </div>

        <div className="bg-navy-900 border border-gold-950 rounded-2xl p-6">
          <span className="text-[10px] text-gray-500 uppercase font-mono block">Average Spend per ticket</span>
          <h3 className="text-2xl font-extrabold text-white mt-1">
            {currencySymbol} {reportStats.avgTicket.toLocaleString()}
          </h3>
          <div className="text-[10px] text-gray-400 mt-2">Guest retention tracking safe</div>
        </div>
      </div>

      {/* Middle analytics grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        
        {/* Payment ratios (Custom segmented bar bar layout) */}
        <div className="bg-navy-900 border border-gold-950 rounded-2xl p-6 space-y-6">
          <div>
            <h4 className="text-lg font-semibold text-white">Payment Channel Breakdown</h4>
            <p className="text-xs text-gray-400 mt-1">Proportions of income received per transaction type</p>
          </div>

          <div className="space-y-4">
            {/* Visual segmented bar block */}
            <div className="h-6 rounded-full bg-navy-950 overflow-hidden flex">
              {Object.entries(reportStats.paymentBreakdown).map(([channel, val]) => {
                const numVal = val as number;
                const widthPercent = (numVal / totalPaymentSum) * 100;
                if (widthPercent === 0) return null;
                return (
                  <div
                    key={channel}
                    className={`${paymentColors[channel]} h-full transition-all`}
                    style={{ width: `${widthPercent}%` }}
                    title={`${paymentLabels[channel]}: PKR ${numVal}`}
                  />
                );
              })}
            </div>

            {/* Labels ledger list */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              {Object.entries(reportStats.paymentBreakdown).map(([channel, val]) => {
                const numVal = val as number;
                const widthPercent = (numVal / totalPaymentSum) * 100;
                return (
                  <div key={channel} className="flex justify-between items-center bg-navy-950 p-2.5 rounded-xl border border-navy-850/50">
                    <div className="flex items-center gap-2">
                      <span className={`w-2.5 h-2.5 rounded-full ${paymentColors[channel]}`} />
                      <span className="text-[10px] text-gray-300 font-semibold">{paymentLabels[channel]}</span>
                    </div>
                    <span className="text-[10px] font-mono text-white font-bold">
                      {widthPercent.toFixed(0)}%
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Best dishes velocity list */}
        <div className="bg-navy-900 border border-gold-950 rounded-2xl p-6">
          <div>
            <h4 className="text-lg font-semibold text-white flex items-center gap-2">
              <Award className="text-gold-500" size={18} />
              Culinary Item Rank velocity
            </h4>
            <p className="text-xs text-gray-400 mt-1">Dishes with maximum customer order volume</p>
          </div>

          <div className="my-6 space-y-3">
            {reportStats.topDishesList.length === 0 ? (
              <div className="text-center py-10 text-gray-500 italic">
                No tickets checked out in selected time period
              </div>
            ) : (
              reportStats.topDishesList.map((dish, idx) => (
                <div key={dish.name} className="flex justify-between items-center bg-navy-950 p-3 rounded-xl border border-navy-850/40">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-extrabold text-gold-500 bg-navy-900 w-6 h-6 rounded flex items-center justify-center">
                      #{idx + 1}
                    </span>
                    <span className="text-xs font-bold text-white">{dish.name}</span>
                  </div>
                  <div className="text-right font-mono">
                    <span className="text-xs text-gold-400 font-bold">{dish.count} ordered</span>
                    <p className="text-[9px] text-gray-500">{currencySymbol} {dish.rev.toLocaleString()}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Staff scoreboard list */}
      <div className="bg-navy-900 border border-gold-950 rounded-2xl p-6">
        <h4 className="text-lg font-semibold text-white mb-4">Host Waiter Sales scorecard</h4>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-gray-400 border-collapse">
            <thead>
              <tr className="border-b border-navy-800 text-gray-500 uppercase font-semibold font-mono">
                <th className="py-2.5 px-3">Staff Name</th>
                <th className="py-2.5 px-3">Active Perm Role</th>
                <th className="py-2.5 px-3 text-center">Fulfillments</th>
                <th className="py-2.5 px-3 text-right">Sum Generated Sales</th>
              </tr>
            </thead>
            <tbody>
              {staffList
                .map(s => {
                  // live calculate totals from filtered list
                  const handled = filteredOrders.filter(o => o.waiterId === s.id);
                  const sumHandled = handled.reduce((sum, o) => sum + o.total, 0);
                  return {
                    ...s,
                    liveHandled: handled.length,
                    liveTotal: sumHandled
                  };
                })
                .sort((a,b) => b.liveTotal - a.liveTotal)
                .map((member) => (
                  <tr key={member.id} className="border-b border-navy-950 hover:bg-navy-950/20 transition text-sans">
                    <td className="py-3 px-3 text-white font-bold flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-green-500" />
                      {member.name}
                    </td>
                    <td className="py-3 px-3 uppercase text-gold-500 font-semibold text-[10px] font-mono">{member.role}</td>
                    <td className="py-3 px-3 text-center font-mono text-white">{member.liveHandled} orders</td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-white">
                      {currencySymbol} {member.liveTotal.toLocaleString()}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Export/Print Footer buttons */}
      <div className="flex justify-end gap-3.5">
        <button
          onClick={() => window.print()}
          className="flex items-center gap-1.5 py-2.5 px-4 bg-navy-900 border border-gold-900/20 text-gold-400 hover:border-gold-500 font-bold transition rounded-xl text-xs"
        >
          <Printer size={15} /> Print Active Report Sheet
        </button>
        <button
          onClick={handleExportData}
          className="flex items-center gap-1.5 py-2.5 px-4 bg-gradient-to-r from-gold-600 to-gold-500 text-navy-950 font-extrabold rounded-xl text-xs hover:scale-[1.01] transition shadow-lg"
        >
          <Download size={15} /> Export Report Backup
        </button>
      </div>

    </div>
  );
}
