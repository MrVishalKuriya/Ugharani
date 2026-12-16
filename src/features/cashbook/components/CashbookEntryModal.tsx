import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import {
  CashbookCategory,
  CashbookEntry,
  CashbookEntryType,
  CashbookPaymentMode,
  CustomerEntity,
} from '../../../shared/types';
import { AppLanguage, loc, formatPartyName } from '../../../shared/utils/localeStrings';
import { evaluateAmountExpression } from '../../../shared/utils/safeMath';
import { ArrowLeft, ArrowDownLeft, ArrowUpRight, Banknote, Smartphone, Calculator, Check } from 'lucide-react';
import { NewCashbookEntryInput } from '../hooks/useCashbook';

interface CashbookEntryModalProps {
  isOpen: boolean;
  initialType: CashbookEntryType;
  editingEntry?: CashbookEntry | null;
  defaultDate: string;
  customers: CustomerEntity[];
  language: AppLanguage;
  onClose: () => void;
  onSave: (input: NewCashbookEntryInput) => void;
  onUpdate?: (entry: CashbookEntry) => void;
}

const CATEGORIES: {
  id: CashbookCategory;
  gu: string;
  hi: string;
  en: string;
}[] = [
  { id: 'SALES', gu: 'રોકડ વેચાણ', hi: 'दैनिक बिक्री', en: 'Daily Sales' },
  { id: 'COLLECTION', gu: 'ઉઘરાણી જમા', hi: 'वसूली प्राप्त', en: 'Collection' },
  { id: 'PURCHASE', gu: 'માલ ખરીદી', hi: 'माल खरीदी', en: 'Stock Purchase' },
  { id: 'SHOP_EXPENSE', gu: 'દુકાન ખર્ચ', hi: 'दुकान खर्च', en: 'Shop Expense' },
  { id: 'TRANSPORT', gu: 'ભાડું / ટ્રાન્સપોર્ટ', hi: 'भाड़ा / ट्रांसपोर्ट', en: 'Transport' },
  { id: 'SALARY', gu: 'પગાર / મજૂરી', hi: 'वेतन / मजदूरी', en: 'Staff Salary' },
  { id: 'RENT_BILL', gu: 'ભાડું / લાઈટ બિલ', hi: 'किराया / बिल', en: 'Rent & Utility' },
  { id: 'OTHER', gu: 'અન્ય હિસાબ', hi: 'अन्य', en: 'Other' },
];

const QUICK_AMOUNTS = [100, 500, 1000, 5000, 10000];
const CALC_OPERATORS = ['+', '-', '×', '÷'] as const;

export const CashbookEntryModal: React.FC<CashbookEntryModalProps> = ({
  isOpen,
  initialType,
  editingEntry,
  defaultDate,
  customers,
  language,
  onClose,
  onSave,
  onUpdate,
}) => {
  const [type, setType] = useState<CashbookEntryType>(initialType);
  const [amount, setAmount] = useState('');
  const [paymentMode, setPaymentMode] = useState<CashbookPaymentMode>('CASH');
  const [category, setCategory] = useState<CashbookCategory>(
    initialType === 'AAVAK' ? 'SALES' : 'SHOP_EXPENSE'
  );
  const [partyId, setPartyId] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(defaultDate);
  const [time, setTime] = useState(() => {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  });
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (editingEntry) {
      setType(editingEntry.type);
      setAmount(String(editingEntry.amount));
      setPaymentMode(editingEntry.paymentMode);
      setCategory(editingEntry.category);
      setPartyId(editingEntry.partyId || '');
      setDescription(editingEntry.description);
      setDate(editingEntry.date);
      setTime(editingEntry.time);
    } else {
      setType(initialType);
      setAmount('');
      setPaymentMode('CASH');
      setCategory(initialType === 'AAVAK' ? 'SALES' : 'SHOP_EXPENSE');
      setPartyId('');
      setDescription('');
      setDate(defaultDate);
      const now = new Date();
      setTime(`${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`);
    }
  }, [isOpen, initialType, editingEntry, defaultDate]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const evalResult = useMemo(() => evaluateAmountExpression(amount), [amount]);
  const computedAmount = evalResult.value !== null && evalResult.value > 0 ? Math.round(evalResult.value) : 0;

  if (!isOpen) return null;

  const isAavak = type === 'AAVAK';

  const handleAddQuickAmount = (val: number) => {
    const current = evalResult.value ?? 0;
    setAmount(String(Math.round(current + val)));
    setError('');
  };

  const handleAppendOperator = (op: string) => {
    const trimmed = amount.trim();
    if (!trimmed) return;
    const last = trimmed[trimmed.length - 1];
    if (['+', '-', '*', '/', '×', '÷'].includes(last)) {
      setAmount(trimmed.slice(0, -1) + op);
    } else {
      setAmount(trimmed + op);
    }
    setError('');
  };

  const handleApplyEquals = () => {
    if (evalResult.value !== null && evalResult.value > 0) {
      setAmount(String(Math.round(evalResult.value * 100) / 100));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = evalResult.value;
    if (numeric === null || isNaN(numeric) || numeric <= 0) {
      setError(
        loc(
          language,
          'કૃપા કરીને માન્ય રકમ દાખલ કરો',
          'कृपया मान्य राशि दर्ज करें',
          'Please enter a valid amount greater than 0'
        )
      );
      return;
    }

    const finalAmount = Math.round(numeric);
    const matchedParty = customers.find(c => c.id === partyId);
    const catMeta = CATEGORIES.find(c => c.id === category);
    const fallbackDesc = catMeta
      ? loc(language, catMeta.gu, catMeta.hi, catMeta.en)
      : isAavak
      ? 'Aavak'
      : 'Javak';

    if (editingEntry && onUpdate) {
      onUpdate({
        ...editingEntry,
        type,
        amount: finalAmount,
        paymentMode,
        category,
        partyId: matchedParty?.id,
        partyName: matchedParty ? matchedParty.name : editingEntry.partyName,
        description: description.trim() || fallbackDesc,
        date,
        time,
      });
    } else {
      onSave({
        type,
        amount: finalAmount,
        paymentMode,
        category,
        partyId: matchedParty?.id,
        partyName: matchedParty?.name,
        description: description.trim() || fallbackDesc,
        date,
        time,
      });
    }
    onClose();
  };

  const modalContent = (
    <div
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[60] bg-[#F3F5F9] sm:bg-slate-900/60 sm:backdrop-blur-[2px] flex items-stretch sm:items-center justify-center sm:p-4"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full h-[100dvh] sm:h-auto sm:max-h-[92dvh] sm:max-w-md sm:rounded-lg bg-[#F3F5F9] sm:shadow-2xl sm:border sm:border-slate-200 flex flex-col overflow-hidden"
      >
        {/* Solid Khatabook Cash In / Cash Out Header */}
        <header
          className={`px-2 sm:px-3.5 h-14 flex items-center justify-between gap-2 text-white shrink-0 transition-colors ${
            isAavak ? 'bg-[#15803D]' : 'bg-[#D92D20]'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0 flex-1">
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
                {editingEntry
                  ? loc(language, 'રોજમેળ એન્ટ્રી સુધારો', 'कैशबुक एंट्री संपादित करें', 'Edit Cashbook Entry')
                  : isAavak
                  ? loc(language, 'આવક ઉમેરો (Cash In)', 'आवक जोड़ें (Cash In)', 'Cash In (Aavak)')
                  : loc(language, 'જાવક ઉમેરો (Cash Out)', 'जावक जोड़ें (Cash Out)', 'Cash Out (Javak)')}
              </h3>
              <p className="text-[11px] text-white/85 truncate">
                {loc(language, 'દૈનિક વેપાર રોજમેળ હિસાબ', 'दैनिक व्यापार रोकड़ बही', 'Daily Business Cashbook')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              const nextType = isAavak ? 'JAVAK' : 'AAVAK';
              setType(nextType);
              if (nextType === 'AAVAK' && (category === 'SHOP_EXPENSE' || category === 'PURCHASE')) {
                setCategory('SALES');
              } else if (nextType === 'JAVAK' && (category === 'SALES' || category === 'COLLECTION')) {
                setCategory('SHOP_EXPENSE');
              }
            }}
            className="px-2.5 py-1.5 rounded-md bg-white/15 hover:bg-white/25 text-white text-[11px] font-bold whitespace-nowrap shrink-0 transition-colors"
          >
            {isAavak
              ? loc(language, 'જાવક બદલો', 'जावक बदलें', 'Switch Out')
              : loc(language, 'આવક બદલો', 'आवक बदलें', 'Switch In')}
          </button>
        </header>

        {/* Scrollable Body */}
        <div className="flex-1 min-h-0 overflow-y-auto p-3.5 sm:p-4 space-y-3.5">
          {error && (
            <p className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-md px-3 py-2">
              {error}
            </p>
          )}

          {/* Amount Input + Live Math Calculator */}
          <div className="bg-white rounded-md border border-slate-200 p-3.5 shadow-2xs">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label className="text-[11px] font-bold text-slate-500">
                {loc(language, 'રકમ દાખલ કરો (₹) *', 'राशि दर्ज करें (₹) *', 'Enter Amount (₹) *')}
              </label>
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-400">
                <Calculator className="w-3 h-3" />
                <span>250+150</span>
              </span>
            </div>

            <div className="relative flex items-center gap-2">
              <span
                className={`text-3xl font-extrabold shrink-0 ${
                  isAavak ? 'text-[#15803D]' : 'text-[#D92D20]'
                }`}
              >
                ₹
              </span>
              <input
                type="text"
                inputMode="decimal"
                required
                autoFocus
                value={amount}
                onChange={e => {
                  setAmount(e.target.value.replace(/[^0-9.+\-*/×÷]/g, ''));
                  setError('');
                }}
                placeholder="0"
                className={`w-full min-w-0 py-1.5 text-2xl sm:text-3xl font-extrabold tabular-nums bg-transparent focus:outline-none ${
                  isAavak
                    ? 'text-[#15803D] placeholder:text-emerald-200'
                    : 'text-[#D92D20] placeholder:text-rose-200'
                }`}
              />
              {evalResult.isExpression && computedAmount > 0 && (
                <button
                  type="button"
                  onClick={handleApplyEquals}
                  className={`px-2.5 py-1 rounded-md text-sm font-extrabold tabular-nums whitespace-nowrap shrink-0 border ${
                    isAavak
                      ? 'bg-emerald-50 text-[#15803D] border-emerald-200'
                      : 'bg-rose-50 text-[#D92D20] border-rose-200'
                  }`}
                >
                  = ₹{computedAmount.toLocaleString('en-IN')}
                </button>
              )}
            </div>

            {/* Inline Calculator Operator Row */}
            <div className="flex items-center gap-1.5 pt-2.5 mt-2 border-t border-slate-100">
              {CALC_OPERATORS.map(op => (
                <button
                  key={op}
                  type="button"
                  onClick={() => handleAppendOperator(op)}
                  className="flex-1 min-h-[34px] rounded-md bg-blue-50/70 hover:bg-blue-100 text-[#1155CC] border border-blue-200/80 text-sm font-extrabold transition-colors"
                >
                  {op}
                </button>
              ))}
              <button
                type="button"
                onClick={handleApplyEquals}
                disabled={!evalResult.isExpression || computedAmount <= 0}
                className="flex-1 min-h-[34px] rounded-md bg-slate-900 hover:bg-slate-800 disabled:bg-slate-100 disabled:text-slate-400 text-white text-sm font-extrabold transition-colors"
              >
                =
              </button>
              {amount && (
                <button
                  type="button"
                  onClick={() => setAmount('')}
                  className="px-2.5 min-h-[34px] rounded-md bg-slate-100 hover:bg-rose-50 hover:text-rose-700 text-slate-600 text-xs font-bold transition-colors"
                >
                  C
                </button>
              )}
            </div>

            {/* Quick Amount Buttons */}
            <div className="mt-2.5 pt-2.5 border-t border-slate-100 flex flex-wrap gap-1.5">
              {QUICK_AMOUNTS.map(val => (
                <button
                  key={val}
                  type="button"
                  onClick={() => handleAddQuickAmount(val)}
                  className="px-2.5 py-1.5 rounded-md text-xs font-bold tabular-nums bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-[#1155CC] transition-colors"
                >
                  +₹{val.toLocaleString('en-IN')}
                </button>
              ))}
            </div>
          </div>

          {/* Payment Mode Toggle (Cash vs Online / UPI) */}
          <div className="bg-white rounded-md border border-slate-200 p-3.5 shadow-2xs">
            <label className="block text-xs font-bold text-slate-700 mb-2">
              {loc(language, 'ચુકવણી માધ્યમ', 'भुगतान माध्यम', 'Payment Mode')}
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPaymentMode('CASH')}
                className={`min-h-[42px] px-3 rounded-md border text-xs font-bold flex items-center justify-center gap-2 transition-colors ${
                  paymentMode === 'CASH'
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                }`}
              >
                <Banknote className="w-4 h-4" />
                <span>{loc(language, 'રોકડ (Cash)', 'नकद (Cash)', 'Cash')}</span>
              </button>
              <button
                type="button"
                onClick={() => setPaymentMode('ONLINE')}
                className={`min-h-[42px] px-3 rounded-md border text-xs font-bold flex items-center justify-center gap-2 transition-colors ${
                  paymentMode === 'ONLINE'
                    ? 'bg-[#1155CC] text-white border-[#1155CC]'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                }`}
              >
                <Smartphone className="w-4 h-4" />
                <span>{loc(language, 'ઓનલાઇન / UPI', 'ऑनलाइन / UPI', 'Online / UPI')}</span>
              </button>
            </div>
          </div>

          {/* Description, Category, Party, Date & Time */}
          <div className="bg-white rounded-md border border-slate-200 p-3.5 shadow-2xs space-y-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {loc(language, 'વિગત / નોંધ (Remarks)', 'विवरण / नोट', 'Description / Note')}
              </label>
              <input
                type="text"
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder={
                  isAavak
                    ? loc(language, 'દા.ત. દુકાનનું રોકડ વેચાણ, બિલ નં. 45', 'जैसे: दैनिक बिक्री, बिल #45', 'e.g. Counter cash sales, Bill #45')
                    : loc(language, 'દા.ત. ચા-નાસ્તો, ટેમ્પો ભાડું, લાઈટ બિલ', 'जैसे: चाय-नाश्ता, किराया, बिजली बिल', 'e.g. Tea/snacks, delivery fare, shop supplies')
                }
                className="w-full px-3 py-2.5 rounded-md border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1155CC]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {loc(language, 'વિભાગ (Category)', 'श्रेणी (Category)', 'Category')}
                </label>
                <select
                  value={category}
                  onChange={e => setCategory(e.target.value as CashbookCategory)}
                  className="w-full px-3 py-2.5 rounded-md border border-slate-300 bg-white text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#1155CC]"
                >
                  {CATEGORIES.map(c => (
                    <option key={c.id} value={c.id}>
                      {loc(language, c.gu, c.hi, c.en)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {loc(language, 'પાર્ટી (વૈકલ્પિક)', 'पार्टी (वैकल्पिक)', 'Party (Optional)')}
                </label>
                <select
                  value={partyId}
                  onChange={e => setPartyId(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-md border border-slate-300 bg-white text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#1155CC]"
                >
                  <option value="">
                    {loc(language, '— કોઈ પાર્ટી નહીં —', '— कोई पार्टी नहीं —', '— General / Counter —')}
                  </option>
                  {customers.map(c => (
                    <option key={c.id} value={c.id}>
                      {formatPartyName(c.name, language)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="min-w-0">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {loc(language, 'તારીખ', 'तारीख', 'Date')}
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={e => setDate(e.target.value)}
                  className="w-full min-w-0 px-2.5 py-2 rounded-md border border-slate-300 bg-white text-xs font-semibold text-slate-800 tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1155CC]"
                />
              </div>
              <div className="min-w-0">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {loc(language, 'સમય', 'समय', 'Time')}
                </label>
                <input
                  type="time"
                  value={time}
                  onChange={e => setTime(e.target.value)}
                  className="w-full min-w-0 px-2.5 py-2 rounded-md border border-slate-300 bg-white text-xs font-semibold text-slate-800 tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1155CC]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Flush Bottom Save Bar */}
        <div className="bg-white border-t border-slate-200 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shrink-0">
          <button
            type="submit"
            className={`w-full min-h-[48px] rounded-md text-white font-extrabold text-sm uppercase tracking-wide flex items-center justify-center gap-2 shadow-xs transition-colors ${
              isAavak
                ? 'bg-[#15803D] hover:bg-emerald-700'
                : 'bg-[#D92D20] hover:bg-red-700'
            }`}
          >
            {isAavak ? <ArrowDownLeft className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
            <span>
              {editingEntry
                ? loc(language, 'ફેરફાર સાચવો', 'बदलाव सहेजें', 'SAVE CHANGES')
                : isAavak
                ? loc(language, 'આવક સાચવો', 'आवक सहेजें', 'SAVE CASH IN')
                : loc(language, 'જાવક સાચવો', 'जावक सहेजें', 'SAVE CASH OUT')}
              {computedAmount > 0 ? ` · ₹${computedAmount.toLocaleString('en-IN')}` : ''}
            </span>
          </button>
        </div>
      </form>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : modalContent;
};
