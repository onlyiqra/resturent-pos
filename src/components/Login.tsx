import React, { useState } from 'react';
import { Shield, Lock, User as UserIcon, Eye, EyeOff } from 'lucide-react';
import { User, UserRole } from '../types';

interface LoginProps {
  onLoginSuccess: (user: User) => void;
  staffList: User[];
}

export default function Login({ onLoginSuccess, staffList }: LoginProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorValue, setErrorValue] = useState('');
  const [loading, setLoading] = useState(false);

  // Quick credentials to help testers and users speed up testing
  const quickLogins: Array<{ label: string; role: UserRole; user: string; pass: string }> = [
    { label: '👑 Admin', role: 'admin', user: 'admin', pass: 'admin123' },
    { label: '💼 Manager', role: 'manager', user: 'manager', pass: 'manager123' },
    { label: '💵 Cashier', role: 'cashier', user: 'cashier', pass: 'cashier123' },
    { label: '🤵 Waiter', role: 'waiter', user: 'waiter', pass: 'waiter123' },
  ];

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorValue('');

    setTimeout(() => {
      // Direct verification of roles against defined specifications
      let matchedStaff = staffList.find(s => s.username === username.toLowerCase());
      
      // Let's check password matching
      let isValid = false;
      if (username.toLowerCase() === 'admin' && password === 'admin123') isValid = true;
      else if (username.toLowerCase() === 'manager' && password === 'manager123') isValid = true;
      else if (username.toLowerCase() === 'cashier' && password === 'cashier123') isValid = true;
      else if (username.toLowerCase() === 'waiter' && password === 'waiter123') isValid = true;

      if (isValid && matchedStaff) {
        onLoginSuccess(matchedStaff);
      } else {
        setErrorValue('Invalid username or password. Please try again.');
        setLoading(false);
      }
    }, 800);
  };

  const handleQuickLogin = (uname: string, pass: string) => {
    setUsername(uname);
    setPassword(pass);
    setErrorValue('');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-navy-950 px-4 py-12 relative overflow-hidden">
      {/* Background radial overlay */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-blue-900/10 via-navy-950 to-navy-950 pointer-events-none" />

      <div className="relative w-full max-w-md bg-navy-900 border border-gold-800/40 rounded-2xl shadow-2xl p-8 gold-glow">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gold-900/20 border border-gold-500/30 text-gold-500 text-3xl mb-4 animate-bounce">
            👑
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">RESTAURANT POS</h1>
          <p className="text-sm text-gold-400 mt-1">Royal Spice System Management</p>
        </div>

        {errorValue && (
          <div className="mb-6 p-4 rounded-lg bg-red-950/40 border border-red-500/30 text-red-400 text-sm flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-red-500 inline-block mr-1 flex-shrink-0 animate-ping"></span>
            {errorValue}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Username</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gold-500/60">
                <UserIcon size={18} />
              </span>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className="block w-full pl-10 pr-4 py-3 bg-navy-950 text-white rounded-xl border border-gold-900/40 focus:border-gold-500 focus:ring-1 focus:ring-gold-500 outline-none transition text-sm"
                placeholder="Enter username"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Password</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gold-500/60">
                <Lock size={18} />
              </span>
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="block w-full pl-10 pr-12 py-3 bg-navy-950 text-white rounded-xl border border-gold-900/40 focus:border-gold-500 focus:ring-1 focus:ring-gold-500 outline-none transition text-sm"
                placeholder="Enter password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-gold-500/60 hover:text-gold-500"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-gold-600 to-gold-500 hover:from-gold-500 hover:to-gold-400 text-navy-950 font-bold py-3 px-4 rounded-xl transition duration-200 transform hover:scale-[1.01] active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_4px_20px_rgba(212,175,55,0.2)] flex items-center justify-center gap-2"
          >
            {loading ? (
              <span className="w-5 h-5 border-2 border-navy-900 border-t-transparent rounded-full animate-spin"></span>
            ) : (
              <>
                <Shield size={18} />
                Access POS Terminal
              </>
            )}
          </button>
        </form>

        {/* Quick logs for convenience */}
        <div className="mt-8 pt-6 border-t border-gold-900/20">
          <h3 className="text-xs font-semibold text-gold-400 uppercase tracking-wider text-center mb-3">
            Quick System Demo Autologin
          </h3>
          <div className="grid grid-cols-2 gap-2">
            {quickLogins.map((role) => (
              <button
                key={role.role}
                type="button"
                onClick={() => handleQuickLogin(role.user, role.pass)}
                className="bg-navy-950 hover:bg-navy-950/80 border border-gold-900/20 hover:border-gold-500/30 text-gray-300 rounded-lg p-2 text-xs transition duration-150 text-left truncate flex flex-col justify-between"
              >
                <span className="font-semibold text-white">{role.label}</span>
                <span className="text-[10px] text-gray-500 mt-1 font-mono">pw: {role.pass}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
