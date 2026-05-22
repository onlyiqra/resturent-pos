import React, { useState } from 'react';
import { RestaurantConfig } from '../types';
import { Save, Sliders, Receipt, RefreshCw, FileText, Download, Upload } from 'lucide-react';

interface SettingsProps {
  config: RestaurantConfig;
  onUpdateConfig: (newConfig: RestaurantConfig) => void;
  onBackupState: () => void;
  onRestoreState: (parsedJson: any) => void;
}

export default function Settings({
  config,
  onUpdateConfig,
  onBackupState,
  onRestoreState
}: SettingsProps) {
  // Config form state
  const [name, setName] = useState(config.name);
  const [logo, setLogo] = useState(config.logo);
  const [address, setAddress] = useState(config.address);
  const [phone, setPhone] = useState(config.phone);
  const [currency, setCurrency] = useState<'PKR' | 'USD'>(config.currency);
  const [taxRate, setTaxRate] = useState<number>(config.taxRate);
  const [receiptHeader, setReceiptHeader] = useState(config.receiptHeader);
  const [receiptFooter, setReceiptFooter] = useState(config.receiptFooter);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      alert('Restaurant name cannot be blank!');
      return;
    }
    const updated: RestaurantConfig = {
      name: name.trim(),
      logo: logo.trim(),
      address: address.trim(),
      phone: phone.trim(),
      currency,
      taxRate: Number(taxRate),
      receiptHeader: receiptHeader.trim(),
      receiptFooter: receiptFooter.trim()
    };
    onUpdateConfig(updated);
    alert('Restaurant configuration parameters saved successfully!');
  };

  const handleJsonRestoreUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target?.result as string);
          if (parsed && typeof parsed === 'object') {
            onRestoreState(parsed);
            alert('System active database recovered successfully! All records refreshed.');
          } else {
            alert('Invalid backup structure!');
          }
        } catch (err) {
          alert('Failed to parse uploaded backup file. Ensure it is a valid POS JSON backup.');
        }
      };
      reader.readAsText(file);
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      
      {/* LEFT COLUMN: INFORMATION CONFIGS */}
      <div className="xl:col-span-8 bg-navy-900 border border-gold-950 rounded-2xl p-6">
        <h3 className="text-xl font-extrabold text-white mb-2 flex items-center gap-1.5">
          <Sliders className="text-gold-500" size={20} />
          Terminal Configurations
        </h3>
        <p className="text-xs text-gray-400 mb-6">Modify business credentials, tax metrics, and receipt layouts</p>

        <form onSubmit={handleSubmit} className="space-y-6 text-xs font-sans">
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-400 uppercase tracking-wider mb-1 font-semibold">Restaurant Name *</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full bg-navy-950 border border-gold-900/10 rounded-lg p-2.5 text-white outline-none focus:ring-1 focus:ring-gold-500 text-xs"
              />
            </div>

            <div>
              <label className="block text-gray-400 uppercase tracking-wider mb-1 font-semibold">Brand Logo emoji / icon</label>
              <input
                type="text"
                value={logo}
                onChange={(e) => setLogo(e.target.value)}
                className="w-full bg-navy-950 border border-gold-900/10 rounded-lg p-2.5 text-white outline-none focus:ring-1 focus:ring-gold-500 text-xs text-center font-bold"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-400 uppercase tracking-wider mb-1 font-semibold">Enterprise Phone contact</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-navy-950 border border-gold-900/10 rounded-lg p-2.5 text-white outline-none focus:ring-1 focus:ring-gold-500 text-xs"
              />
            </div>

            <div>
              <label className="block text-gray-400 uppercase tracking-wider mb-1 font-semibold">Address text</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full bg-navy-950 border border-gold-900/10 rounded-lg p-2.5 text-white outline-none focus:ring-1 focus:ring-gold-500 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-navy-950">
            <div>
              <label className="block text-gray-400 uppercase tracking-wider mb-1 font-semibold font-sans">Active Currency</label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value as any)}
                className="w-full bg-navy-950 border border-gold-900/10 rounded-lg p-2.5 text-white"
              >
                <option value="PKR">Pakistani Rupee (PKR)</option>
                <option value="USD">US Dollar (USD)</option>
              </select>
            </div>

            <div>
              <label className="block text-gray-400 uppercase tracking-wider mb-1 font-semibold font-sans">GST Tax Rate (%)</label>
              <input
                type="number"
                value={taxRate || ''}
                onChange={(e) => setTaxRate(Number(e.target.value))}
                min="0"
                max="50"
                className="w-full bg-navy-950 border border-gold-900/10 rounded-lg p-2.5 text-white font-mono text-center font-bold"
              />
            </div>
          </div>

          <div className="space-y-4 pt-4 border-t border-navy-950">
            <h4 className="text-[10px] uppercase font-bold text-gray-500 tracking-wider flex items-center gap-1">
              <Receipt size={12} className="text-gold-500" /> Print Receipt Templates
            </h4>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-400 uppercase tracking-wider mb-1 font-semibold">Header Greeting message</label>
                <textarea
                  value={receiptHeader}
                  onChange={(e) => setReceiptHeader(e.target.value)}
                  rows={3}
                  className="w-full bg-navy-950 border border-gold-900/10 rounded-lg p-2.5 text-white font-sans text-xs"
                />
              </div>

              <div>
                <label className="block text-gray-400 uppercase tracking-wider mb-1 font-semibold">Footer Thank-you message</label>
                <textarea
                  value={receiptFooter}
                  onChange={(e) => setReceiptFooter(e.target.value)}
                  rows={3}
                  className="w-full bg-navy-950 border border-gold-900/10 rounded-lg p-2.5 text-white font-sans text-xs"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-gradient-to-r from-gold-600 to-gold-500 hover:from-gold-500 hover:to-gold-400 text-navy-950 font-bold py-3 px-4 rounded-xl shadow-lg transition flex items-center justify-center gap-1.5 uppercase"
          >
            <Save size={15} /> Save Configurations
          </button>
        </form>
      </div>

      {/* RIGHT COLUMN: DATA BACKUPS AND RESTORE */}
      <div className="xl:col-span-4 bg-navy-900 border border-gold-950 rounded-2xl p-6 space-y-6 shadow-2xl">
        
        <div>
          <h3 className="text-md font-bold text-white mb-1.5 flex items-center gap-1.5">
            <RefreshCw className="text-gold-500" size={16} />
            Backup Database
          </h3>
          <p className="text-[10px] text-gray-400 mb-4">
            Download your entire POS offline state (inventory, sales report, loyalty, menus) as a persistent JSON file
          </p>

          <button
            onClick={onBackupState}
            className="w-full bg-navy-950 hover:bg-gold-500/10 border border-gold-500/20 text-gold-400 font-bold py-2.5 rounded-lg text-xs transition flex items-center justify-center gap-1.5"
          >
            <Download size={15} /> Download State Backup
          </button>
        </div>

        <div className="pt-6 border-t border-navy-950">
          <h3 className="text-md font-bold text-white mb-1.5 flex items-center gap-1.5">
            <Upload className="text-gold-500" size={16} />
            Restore Database
          </h3>
          <p className="text-[10px] text-gray-400 mb-4">
            Recover previous databases by uploading a valid JSON file. This overrides local storage.
          </p>

          <div className="relative">
            <input
              type="file"
              accept=".json"
              onChange={handleJsonRestoreUpload}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            <div className="border border-dashed border-gold-500/20 rounded-lg p-4 text-center hover:bg-navy-950 hover:border-gold-500 transition">
              <span className="text-xs font-bold text-gold-500">Choose Backup JSON</span>
              <p className="text-[9px] text-gray-500 mt-1">Accepts .json backup files</p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
