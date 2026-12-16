import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { CustomerEntity, DueFormData } from '../types';
import { ArrowLeft, Check } from 'lucide-react';
import { convertIndicText, loc, AppLanguage } from '../../../shared/utils/localeStrings';
import { generateUuid } from '../../../shared/lib/syncService';

interface AddDueModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (formData: DueFormData) => void;
  customers: CustomerEntity[];
  language: AppLanguage;
}

export const AddDueModal: React.FC<AddDueModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  customers,
  language,
}) => {
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>(customers[0]?.id || 'new');
  const [customName, setCustomName] = useState('');
  const [customPhone, setCustomPhone] = useState('');
  const [googleSuggestedName, setGoogleSuggestedName] = useState('');
  const [amount, setAmount] = useState<string>('');
  const [transactionType, setTransactionType] = useState<'GIVE' | 'GET'>('GIVE');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState<string>(() => new Date().toISOString().split('T')[0]);

  useEffect(() => {
    const trimmed = customName.trim();
    if (!trimmed || trimmed.length < 2) {
      setGoogleSuggestedName('');
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const hasLatin = /[a-zA-Z]/.test(trimmed);
        const targetLang = language === 'hi' ? 'hi' : hasLatin ? 'gu' : 'en';
        const converted = await convertIndicText(trimmed, targetLang);
        if (converted && converted.toLowerCase() !== trimmed.toLowerCase()) {
          setGoogleSuggestedName(converted);
        } else {
          setGoogleSuggestedName('');
        }
      } catch {
        setGoogleSuggestedName('');
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [customName, language]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isGive = transactionType === 'GIVE';

  const handleQuickAddDays = (days: number) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    setDueDate(d.toISOString().split('T')[0]);
  };

  const handleQuickAmount = (val: number) => {
    const current = parseFloat(amount) || 0;
    setAmount((current + val).toString());
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) return;

    let custName = customName;
    let custPhone = customPhone;

    if (selectedCustomerId !== 'new') {
      const found = customers.find(c => c.id === selectedCustomerId);
      if (found) {
        custName = found.name;
        custPhone = found.whatsappNumber;
      }
    }

    if (!custName.trim()) return;

    onSubmit({
      customerId: selectedCustomerId === 'new' ? generateUuid() : selectedCustomerId,
      customerName: custName.trim(),
      customerPhone: custPhone.trim() || '-',
      amountInRupees: Math.round(numAmount),
      transactionType,
      description: description.trim(),
      dueDate,
    });

    onClose();
  };

  const modalContent = (
    <div
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[60] bg-[#F3F5F9] sm:bg-slate-900/55 sm:backdrop-blur-[2px] flex items-stretch sm:items-center justify-center sm:p-4"
    >
      <form
        onSubmit={handleSubmit}
        className="bg-[#F3F5F9] sm:rounded-lg sm:shadow-2xl sm:border sm:border-slate-200 w-full h-[100dvh] sm:h-auto sm:max-h-[92dvh] sm:max-w-lg overflow-hidden flex flex-col"
      >
        {/* Solid Red / Green Khatabook Top Header */}
        <header
          className={`px-2 sm:px-3.5 h-14 flex items-center justify-between gap-2 text-white shrink-0 transition-colors ${
            isGive ? 'bg-[#D92D20]' : 'bg-[#15803D]'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={onClose}
              aria-label="Back"
              className="w-11 h-11 rounded-md hover:bg-white/10 flex items-center justify-center shrink-0 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h3 className="font-bold text-[15px] leading-tight truncate">
                {isGive
                  ? loc(language, 'તમે આપ્યા ₹ (નવી એન્ટ્રી)', 'आपने दिए ₹ (नई एंट्री)', 'You Gave ₹ (New Entry)')
                  : loc(language, 'તમે લીધા ₹ (નવી એન્ટ્રી)', 'आपने लिए ₹ (नई एंट्री)', 'You Got ₹ (New Entry)')}
              </h3>
              <p className="text-[11px] text-white/85 truncate">
                {loc(language, 'ખાતાવહીમાં વ્યવહાર નોંધો', 'बहीखाते में लेन-देन दर्ज करें', 'Record Khatabook ledger entry')}
              </p>
            </div>
          </div>
        </header>

        {/* Form Body */}
        <div className="p-3.5 sm:p-4 overflow-y-auto flex-1 min-h-0 space-y-3">
          {/* Khatabook Type Toggle */}
          <div className="bg-white rounded-md border border-slate-200 p-1 grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => setTransactionType('GIVE')}
              className={`min-h-[42px] rounded-md font-extrabold text-xs uppercase tracking-wide transition-colors ${
                isGive ? 'bg-[#D92D20] text-white' : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              {loc(language, 'તમે આપ્યા ₹ (GAVE)', 'आपने दिए ₹ (GAVE)', 'YOU GAVE ₹')}
            </button>

            <button
              type="button"
              onClick={() => setTransactionType('GET')}
              className={`min-h-[42px] rounded-md font-extrabold text-xs uppercase tracking-wide transition-colors ${
                !isGive ? 'bg-[#15803D] text-white' : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              {loc(language, 'તમે લીધા ₹ (GOT)', 'आपने लिए ₹ (GOT)', 'YOU GOT ₹')}
            </button>
          </div>

          {/* Giant Amount Input */}
          <div className="bg-white rounded-md border border-slate-200 p-3.5">
            <label className="block text-[11px] font-bold text-slate-500 mb-1">
              {loc(language, 'રકમ (₹) *', 'राशि (₹) *', 'Enter Amount (₹) *')}
            </label>
            <div className="flex items-center">
              <span
                className={`text-3xl font-extrabold mr-2 ${
                  isGive ? 'text-[#D92D20]' : 'text-[#15803D]'
                }`}
              >
                ₹
              </span>
              <input
                type="number"
                inputMode="decimal"
                min="1"
                step="any"
                required
                autoFocus
                placeholder="0"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                className={`w-full py-1 text-3xl font-extrabold tabular-nums bg-transparent focus:outline-none ${
                  isGive
                    ? 'text-[#D92D20] placeholder:text-rose-200'
                    : 'text-[#15803D] placeholder:text-emerald-200'
                }`}
              />
            </div>

            <div className="flex flex-wrap gap-1.5 pt-2.5 mt-2 border-t border-slate-100">
              {[100, 500, 1000, 2000, 5000].map(val => (
                <button
                  key={val}
                  type="button"
                  onClick={() => handleQuickAmount(val)}
                  className="px-2.5 py-1.5 text-xs font-bold rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 tabular-nums transition-colors"
                >
                  +₹{val.toLocaleString('en-IN')}
                </button>
              ))}
            </div>
          </div>

          {/* Party Selection */}
          <div className="bg-white rounded-md border border-slate-200 p-3.5 space-y-2.5">
            <label className="block text-xs font-bold text-slate-700">
              {loc(language, 'ગ્રાહક / પાર્ટી પસંદ કરો', 'पार्टी / ग्राहक चुनें', 'Select Party / Customer')}
            </label>
            <select
              value={selectedCustomerId}
              onChange={e => setSelectedCustomerId(e.target.value)}
              className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-md text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1155CC] font-semibold text-sm"
            >
              {customers.map(c => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.whatsappNumber})
                </option>
              ))}
              <option value="new">
                + {loc(language, 'નવા ગ્રાહકનું નામ દાખલ કરો', 'नई पार्टी का नाम दर्ज करें', 'Enter New Party')}
              </option>
            </select>

            {selectedCustomerId === 'new' && (
              <div className="space-y-2 pt-1">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    placeholder={loc(language, 'ગ્રાહકનું નામ', 'पार्टी का नाम', 'Party Name')}
                    value={customName}
                    onChange={e => setCustomName(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#1155CC]"
                  />
                  <input
                    type="tel"
                    required
                    placeholder="+91 98765 43210"
                    value={customPhone}
                    onChange={e => setCustomPhone(e.target.value)}
                    className="px-3 py-2 bg-white border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#1155CC] font-mono"
                  />
                </div>
                {googleSuggestedName && (
                  <button
                    type="button"
                    onClick={() => setCustomName(googleSuggestedName)}
                    className="px-2.5 py-1.5 rounded-md bg-blue-50 text-[#1155CC] text-xs font-semibold border border-blue-200 hover:bg-blue-100 transition-colors"
                  >
                    {loc(language, 'સૂચિત નામ:', 'सुझाव:', 'Apply:')}{' '}
                    <strong>{googleSuggestedName}</strong>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Details & Date */}
          <div className="bg-white rounded-md border border-slate-200 p-3.5 space-y-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {loc(language, 'વિગત / બિલ નંબર / માલસામાન', 'विवरण / बिल नंबर / सामान', 'Details (Items, bill no., quantity)')}
              </label>
              <input
                type="text"
                placeholder={loc(language, 'દા.ત. 4 માવા, બિલ #1024...', 'उदा. 4 मावा, बिल #1024...', 'e.g. 4 mava, bill #1024...')}
                value={description}
                onChange={e => setDescription(e.target.value)}
                className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-md text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#1155CC]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {loc(language, 'તારીખ / ઉઘરાણી મુદત', 'तारीख / अंतिम तिथि', 'Entry / Due Date')}
              </label>
              <input
                type="date"
                required
                value={dueDate}
                onChange={e => setDueDate(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-md text-slate-900 text-xs font-semibold tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1155CC]"
              />
              <div className="flex items-center gap-1.5 mt-2">
                {[
                  { days: 0, label: loc(language, 'આજ', 'आज', 'Today') },
                  { days: 7, label: loc(language, '+7 દિવસ', '+7 दिन', '+7 Days') },
                  { days: 15, label: loc(language, '+15 દિવસ', '+15 दिन', '+15 Days') },
                  { days: 30, label: loc(language, '+30 દિવસ', '+30 दिन', '+30 Days') },
                ].map(item => (
                  <button
                    key={item.days}
                    type="button"
                    onClick={() => handleQuickAddDays(item.days)}
                    className="text-[11px] font-semibold px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Flush Bottom SAVE Bar */}
        <div className="bg-white border-t border-slate-200 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shrink-0">
          <button
            type="submit"
            className={`w-full min-h-[48px] rounded-md text-white font-extrabold text-sm uppercase tracking-wide flex items-center justify-center gap-2 shadow-xs active:scale-[0.98] transition-all ${
              isGive ? 'bg-[#D92D20] hover:bg-red-700' : 'bg-[#15803D] hover:bg-emerald-700'
            }`}
          >
            <Check className="w-4 h-4" />
            <span>{loc(language, 'હિસાબ સાચવો (SAVE)', 'हिसाब सेव करें (SAVE)', 'SAVE ENTRY')}</span>
          </button>
        </div>
      </form>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : modalContent;
};
