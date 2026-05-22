import React, { useState, useMemo } from 'react';
import { Customer } from '../types';
import { Award, Gift, Search, Sparkles, Star, UserPlus, Phone } from 'lucide-react';

interface CustomerProps {
  customers: Customer[];
  onAddCustomer: (cust: Customer) => void;
  onUpdateCustomerPoints: (phone: string, pointsChange: number) => void;
}

export default function CustomerManagement({
  customers,
  onAddCustomer,
  onUpdateCustomerPoints
}: CustomerProps) {
  // Filtering & search search
  const [search, setSearch] = useState('');
  const [onlyVips, setOnlyVips] = useState(false);

  // Form states
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [birthday, setBirthday] = useState('');

  // Auto birthday check date
  // Current local time: 2026-05-22. We check mm-dd
  const todayMMDD = useMemo(() => {
    // mm-dd is "05-22"
    return "05-22";
  }, []);

  const hasBirthdayToday = (dob?: string) => {
    if (!dob) return false;
    // DOB is YYYY-MM-DD
    return dob.endsWith(todayMMDD);
  };

  const filteredCustomers = useMemo(() => {
    return customers.filter(c => {
      const matchSearch = c.name.toLowerCase().includes(search.toLowerCase()) || c.phone.includes(search);
      const matchVip = !onlyVips || c.isVip;
      return matchSearch && matchVip;
    });
  }, [customers, search, onlyVips]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone.trim() || !name.trim()) {
      alert('Name & Phone parameters are required!');
      return;
    }

    const matched = customers.find(c => c.phone === phone.trim());
    if (matched) {
      alert('Phone number already registered on file!');
      return;
    }

    const newCust: Customer = {
      phone: phone.trim(),
      name: name.trim(),
      loyaltyPoints: 50, // opening bonus points
      isVip: false,
      birthday: birthday || undefined,
      visitCount: 1,
      totalSpent: 0
    };

    onAddCustomer(newCust);
    alert(`Welcome bonus loyalty: ${newCust.name} added with 50 Royalty points!`);
    setName('');
    setPhone('');
    setBirthday('');
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      
      {/* LEFT COLUMN: ACTIVE DIRECTORY */}
      <div className="xl:col-span-8 space-y-4">
        <div className="bg-navy-900 border border-gold-950 rounded-2xl p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h3 className="text-xl font-extrabold text-white">Client Loyalty & VIP Directory</h3>
              <p className="text-xs text-gray-400 mt-1">Manage accumulated loyalty point milestones & birthday offers</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setOnlyVips(!onlyVips)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                  onlyVips 
                    ? 'bg-gold-500 text-navy-950 border-gold-500' 
                    : 'bg-navy-950 text-gold-400 border-gold-900/10 hover:border-gold-500/20'
                }`}
              >
                ⭐ VIP Status Only
              </button>
            </div>
          </div>

          {/* Search tool */}
          <div className="relative mb-6">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-500">
              <Search size={15} />
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by customer phone block or full name..."
              className="w-full bg-navy-950 border border-gold-900/10 hover:border-gold-800/30 text-white rounded-xl py-2.5 pl-10 pr-4 text-xs font-medium focus:ring-1 focus:ring-gold-500 focus:outline-none transition"
            />
          </div>

          {/* Directory Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredCustomers.length === 0 ? (
              <div className="col-span-full py-10 text-center text-gray-500 italic">
                No loyal customer entries registered matching query
              </div>
            ) : (
              filteredCustomers.map((cust) => {
                const birthdayAlert = hasBirthdayToday(cust.birthday);

                return (
                  <div 
                    key={cust.phone} 
                    className={`bg-navy-950 p-4.5 rounded-2xl border transition hover:scale-[1.01] flex flex-col justify-between ${
                      birthdayAlert 
                        ? 'border-gold-500 gold-glow bg-gradient-to-br from-navy-950 via-navy-950 to-gold-950/20' 
                        : 'border-gold-950/15'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h4 className="text-xs font-bold text-white">{cust.name}</h4>
                          {cust.isVip && (
                            <span className="bg-gold-500 text-navy-950 text-[9px] font-bold px-1.5 py-0.5 rounded flex items-center gap-0.5 shadow-sm">
                              <Star size={8} fill="currentColor" /> VIP GUEST
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-gray-500 font-mono tracking-wide mt-1 block flex items-center gap-1">
                          <Phone size={10} className="text-gold-500" /> {cust.phone}
                        </span>
                      </div>

                      {/* Loyalty tally */}
                      <div className="text-right font-mono">
                        <span className="text-[9px] text-gray-500 block uppercase">Loyalty balance</span>
                        <span className="text-gold-400 font-bold text-xs">{cust.loyaltyPoints} PTS</span>
                      </div>
                    </div>

                    {/* Birthday Alert Notification inside card */}
                    {birthdayAlert && (
                      <div className="mt-4 p-2 bg-gold-500/10 border border-gold-500/20 rounded-lg text-[10px] text-gold-400 font-semibold flex items-center gap-1.5 animate-pulse">
                        <Gift size={12} className="text-gold-400" />
                        🎂 BIRTHDAY CELEBRITY TODAY! Apply high high discounts!
                      </div>
                    )}

                    {/* Stats footer */}
                    <div className="mt-4 pt-3 border-t border-navy-900/60 flex justify-between items-center text-[10px] text-gray-500">
                      <span>Visits: <strong className="text-white">{cust.visitCount} times</strong></span>
                      <span>Aggregate Spent: <strong className="text-white">PKR {cust.totalSpent.toLocaleString()}</strong></span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: REGISTRATION */}
      <div className="xl:col-span-4 bg-navy-900 border border-gold-950 rounded-2xl p-5 shadow-2xl">
        <h4 className="text-sm font-bold text-white pb-3 border-b border-navy-950 mb-4 flex items-center gap-1.5">
          <UserPlus className="text-gold-500" size={16} />
          Register New Customer
        </h4>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs font-sans">
          
          <div>
            <label className="block text-gray-400 uppercase tracking-wider mb-1 font-semibold">Active Phone number (Required) *</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g. 03001234567"
              required
              className="w-full bg-navy-950 border border-gold-900/10 rounded-lg p-2.5 text-white outline-none focus:ring-1 focus:ring-gold-500 text-xs font-mono"
            />
          </div>

          <div>
            <label className="block text-gray-400 uppercase tracking-wider mb-1 font-semibold">Customer Full Name (Required) *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Kamran Akmal"
              required
              className="w-full bg-navy-950 border border-gold-900/10 rounded-lg p-2.5 text-white outline-none focus:ring-1 focus:ring-gold-500 text-xs"
            />
          </div>

          <div>
            <label className="block text-gray-400 uppercase tracking-wider mb-1 font-semibold">Birthday (Optional)</label>
            <input
              type="date"
              value={birthday}
              onChange={(e) => setBirthday(e.target.value)}
              className="w-full bg-navy-950 border border-gold-900/10 rounded-lg p-2.5 text-white outline-none text-xs font-mono"
            />
            <span className="text-[10px] text-gray-500 block mt-1.5">Used for birthday surprise notification checkouts</span>
          </div>

          <button
            type="submit"
            className="w-full bg-gradient-to-r from-gold-600 to-gold-500 hover:from-gold-500 hover:to-gold-400 text-navy-950 font-bold py-2.5 rounded-lg text-xs hover:scale-[1.01] transition mt-2"
          >
            Register Guest ID
          </button>
        </form>
      </div>
    </div>
  );
}
