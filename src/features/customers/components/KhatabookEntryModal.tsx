import React, { useState, useEffect } from 'react';
import { CustomerEntity } from '../../../shared/types';
import { DueFormData } from '../../dues/types';
import { X, ArrowUpRight, ArrowDownLeft, Calendar, FileText, IndianRupee, Tag, Check } from 'lucide-react';
import { useToast } from '../../../shared/components/Toast';

interface KhatabookEntryModalProps {
  isOpen: boolean;
  customer: CustomerEntity;
  initialType?: 'GIVE' | 'GET';
  language?: 'gu' | 'hi' | 'en';
  onClose: () => void;
  onSubmit: (formData: DueFormData) => void;
}

const QUICK_AMOUNTS = [100, 500, 1000, 2000, 5000];

const SUGGESTIONS_GU = [
  'માલ સામાન ખરીદી',
  'રોકડ જમા',
  'એડવાન્સ પેમેન્ટ',
  'બિલ પેમેન્ટ',
  'કાપડ વેચાણ',
  'બાકી હિસાબ'
];

const SUGGESTIONS_HI = [
  'सामान बिक्री / खरीद',
  'नकद जमा',
  'अग्रिम भुगतान (Advance)',
  'बिल भुगतान',
  'बकाया हिसाब'
];

const SUGGESTIONS_EN = [
  'Goods / Stock Purchase',
  'Cash Received',
  'Advance Payment',
  'Bill Payment',
  'Balance Settlement'
];

export const KhatabookEntryModal: React.FC<KhatabookEntryModalProps> = ({
  isOpen,
  customer,
  initialType = 'GIVE',
  language = 'gu',
  onClose,
  onSubmit,
}) => {
  const toast = useToast();
  const [transactionType, setTransactionType] = useState<'GIVE' | 'GET'>(initialType);
  const [amount, setAmount] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [dueDate, setDueDate] = useState<string>(() => new Date().toISOString().split('T')[0]);
  const [billRef, setBillRef] = useState<string>('');
  const [paymentMode, setPaymentMode] = useState<'cash' | 'upi' | 'bank' | 'credit'>('credit');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setTransactionType(initialType);
    setAmount('');
    setDescription('');
    setBillRef('');
    setDueDate(new Date().toISOString().split('T')[0]);
    setError(null);
  }, [initialType, isOpen]);

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const quickSuggestions = language === 'gu' ? SUGGESTIONS_GU : language === 'hi' ? SUGGESTIONS_HI : SUGGESTIONS_EN;

  const handleAddAmount = (addVal: number) => {
    const current = parseFloat(amount) || 0;
    setAmount((current + addVal).toString());
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      setError(language === 'gu' ? 'કૃપા કરીને માન્ય રકમ દાખલ કરો.' : 'Please enter a valid amount.');
      toast.error('રકમ દાખલ કરવી જરૂરી છે');
      return;
    }

    const noteText = description.trim() || (transactionType === 'GIVE' ? 'માલ / ઉધાર આપ્યા' : 'રકમ જમા લીધી');
    const fullDesc = billRef.trim() ? `${noteText} (બિલ: ${billRef.trim()})` : noteText;

    onSubmit({
      customerId: customer.id,
      customerName: customer.name,
      customerPhone: customer.whatsappNumber,
      amountInRupees: Math.round(numAmount),
      transactionType,
      description: fullDesc,
      dueDate: dueDate || new Date().toISOString().split('T')[0],
    });

    toast.success(
      transactionType === 'GIVE'
        ? `₹${numAmount.toLocaleString('en-IN')} આપ્યા ની એન્ટ્રી ઉમેરાઈ!`
        : `₹${numAmount.toLocaleString('en-IN')} લીધા ની એન્ટ્રી ઉમેરાઈ!`
    );

    onClose();
  };

  return (
    <div
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn"
    >
      <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header with Type Toggle Tabs (Khatabook Style) */}
        <div className="p-4 bg-slate-50 border-b border-slate-200/80">
          <div className="flex items-center justify-between mb-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {language === 'gu' ? 'ખાતાબુક નવી એન્ટ્રી' : 'Khatabook Entry'}
              </span>
              <h3 className="font-bold text-slate-900 text-base leading-tight truncate">
                {customer.name}
              </h3>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-slate-200 text-slate-400 hover:text-slate-700 transition-colors"
            >
              <X size={18} />
            </button>
          </div>

          {/* Toggle Red / Green Buttons */}
          <div className="grid grid-cols-2 gap-2 bg-slate-200/70 p-1 rounded-2xl">
            <button
              type="button"
              onClick={() => setTransactionType('GIVE')}
              className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                transactionType === 'GIVE'
                  ? 'bg-rose-600 text-white shadow-md'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ArrowUpRight size={16} />
              <span>{language === 'gu' ? 'તમે આપ્યા (Gave ₹)' : 'You Gave (-)'}</span>
            </button>

            <button
              type="button"
              onClick={() => setTransactionType('GET')}
              className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                transactionType === 'GET'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ArrowDownLeft size={16} />
              <span>{language === 'gu' ? 'તમે લીધા (Got ₹)' : 'You Got (+)'}</span>
            </button>
          </div>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto flex-1">
          {error && (
            <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
              {error}
            </div>
          )}

          {/* Big Amount Input */}
          <div>
            <label className="text-xs font-bold text-slate-600 block mb-1.5">
              {transactionType === 'GIVE'
                ? (language === 'gu' ? 'આપેલી રકમ (Amount Given) *' : 'Amount You Gave *')
                : (language === 'gu' ? 'મળેલી રકમ (Amount Received) *' : 'Amount You Got *')}
            </label>
            <div className="relative">
              <span className={`absolute left-4 top-1/2 -translate-y-1/2 font-black text-2xl ${
                transactionType === 'GIVE' ? 'text-rose-600' : 'text-emerald-600'
              }`}>
                ₹
              </span>
              <input
                type="number"
                step="any"
                min="1"
                required
                autoFocus
                placeholder="0"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                className={`w-full pl-10 pr-4 py-3 rounded-2xl border text-2xl font-black focus:outline-none focus:ring-2 shadow-inner transition-colors ${
                  transactionType === 'GIVE'
                    ? 'border-rose-200 text-rose-700 focus:border-rose-500 focus:ring-rose-200 bg-rose-50/20'
                    : 'border-emerald-200 text-emerald-700 focus:border-emerald-500 focus:ring-emerald-200 bg-emerald-50/20'
                }`}
              />
            </div>

            {/* Quick Amount Chips */}
            <div className="flex flex-wrap gap-1.5 mt-2">
              {QUICK_AMOUNTS.map(val => (
                <button
                  type="button"
                  key={val}
                  onClick={() => handleAddAmount(val)}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors"
                >
                  +₹{val.toLocaleString('en-IN')}
                </button>
              ))}
            </div>
          </div>

          {/* Description & Suggestions */}
          <div>
            <label className="text-xs font-bold text-slate-600 block mb-1">
              {language === 'gu' ? 'વિગત / નોંધ (Description / Items)' : 'Description / Items'}
            </label>
            <input
              type="text"
              placeholder={language === 'gu' ? 'દા.ત. કોટન કુર્તી 10 નંગ, એડવાન્સ...' : 'e.g. Cotton sarees, advance payment...'}
              value={description}
              onChange={e => setDescription(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {/* Suggestion Chips */}
            <div className="flex flex-wrap gap-1 mt-1.5">
              {quickSuggestions.slice(0, 4).map(s => (
                <button
                  type="button"
                  key={s}
                  onClick={() => setDescription(s)}
                  className="px-2 py-0.5 rounded-md bg-slate-100 hover:bg-blue-50 hover:text-blue-600 text-slate-500 text-[10px] transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Date and Bill Number Grid */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-600 block mb-1">
                {language === 'gu' ? 'તારીખ (Date)' : 'Date'}
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={dueDate}
                  onChange={e => setDueDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-600 block mb-1">
                {language === 'gu' ? 'બિલ નં. (વૈકલ્પિક)' : 'Bill / Ref No.'}
              </label>
              <input
                type="text"
                placeholder="#1042"
                value={billRef}
                onChange={e => setBillRef(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono uppercase"
              />
            </div>
          </div>

          {/* Payment Mode Selector */}
          <div>
            <label className="text-xs font-bold text-slate-600 block mb-1.5">
              {language === 'gu' ? 'ચુકવણી માધ્યમ (Payment Mode)' : 'Payment Mode'}
            </label>
            <div className="grid grid-cols-4 gap-1.5">
              {[
                { id: 'credit', label: language === 'gu' ? 'ઉધાર' : 'Credit' },
                { id: 'cash', label: language === 'gu' ? 'રોકડ' : 'Cash' },
                { id: 'upi', label: 'UPI' },
                { id: 'bank', label: language === 'gu' ? 'બેંક' : 'Bank' },
              ].map(mode => (
                <button
                  type="button"
                  key={mode.id}
                  onClick={() => setPaymentMode(mode.id as any)}
                  className={`py-1.5 px-2 rounded-xl text-xs font-bold border transition-all ${
                    paymentMode === mode.id
                      ? 'border-blue-600 bg-blue-50 text-blue-700'
                      : 'border-slate-200 text-slate-600 hover:border-slate-300'
                  }`}
                >
                  {mode.label}
                </button>
              ))}
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              className={`w-full py-3.5 rounded-2xl text-white text-sm font-bold shadow-lg transition-all flex items-center justify-center gap-2 ${
                transactionType === 'GIVE'
                  ? 'bg-rose-600 hover:bg-rose-700 shadow-rose-600/25'
                  : 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/25'
              }`}
            >
              <Check size={18} />
              <span>
                {transactionType === 'GIVE'
                  ? (language === 'gu' ? 'તમે આપ્યા સેવ કરો (Save You Gave)' : 'Save You Gave')
                  : (language === 'gu' ? 'તમે લીધા સેવ કરો (Save You Got)' : 'Save You Got')}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
