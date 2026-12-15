import React, { useState, useEffect } from 'react';
import {
  CashbookCategory,
  CashbookEntry,
  CashbookEntryType,
  CashbookPaymentMode,
  CustomerEntity,
} from '../../../shared/types';
import { AppLanguage, loc, formatPartyName } from '../../../shared/utils/localeStrings';
import { X, ArrowDownLeft, ArrowUpRight, Banknote, Smartphone } from 'lucide-react';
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

  if (!isOpen) return null;

  const isAavak = type === 'AAVAK';

  const handleAddQuickAmount = (val: number) => {
    const current = parseFloat(amount) || 0;
    setAmount(String(current + val));
    setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = parseFloat(amount);
    if (!numeric || numeric <= 0) {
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
        amount: numeric,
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
        amount: numeric,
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

  return (
    <div
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fadeIn"
    >
      <div className="w-full max-w-lg bg-white rounded-t-lg sm:rounded-lg border border-slate-300 shadow-2xl max-h-[92vh] overflow-y-auto animate-slideUp">
        {/* Top Modal Header */}
        <div
          className={`px-5 py-4 border-b flex items-center justify-between ${
            isAavak
              ? 'bg-emerald-50 border-emerald-200'
              : 'bg-rose-50 border-rose-200'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div
              className={`w-9 h-9 rounded-md flex items-center justify-center text-white ${
                isAavak ? 'bg-emerald-600' : 'bg-rose-600'
              }`}
            >
              {isAavak ? <ArrowDownLeft className="w-5 h-5" /> : <ArrowUpRight className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 text-base leading-tight">
                {editingEntry
                  ? loc(language, 'રોજમેળ એન્ટ્રી સુધારો', 'कैशबुक एंट्री संपादित करें', 'Edit Cashbook Entry')
                  : isAavak
                  ? loc(language, 'નવી આવક ઉમેરો (Cash In)', 'नई आवक जोड़ें (Cash In)', 'Add Business Aavak (Cash In)')
                  : loc(language, 'નવી જાવક ઉમેરો (Cash Out)', 'नई जावक जोड़ें (Cash Out)', 'Add Business Javak (Cash Out)')}
              </h3>
              <p className="text-[11px] text-slate-600">
                {loc(language, 'દૈનિક વેપાર રોજમેળ હિસાબ', 'दैनिक व्यापार रोकड़ बही', 'Daily Business Cashbook Ledger')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-white/70 transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Type Switcher (Aavak / Javak) */}
          <div className="grid grid-cols-2 rounded-lg border border-slate-200 bg-slate-100 p-1 gap-1">
            <button
              type="button"
              onClick={() => {
                setType('AAVAK');
                if (category === 'SHOP_EXPENSE' || category === 'PURCHASE') setCategory('SALES');
              }}
              className={`py-2.5 px-3 rounded-md text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
                isAavak
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-white'
              }`}
            >
              <ArrowDownLeft className="w-4 h-4" />
              <span>{loc(language, 'આવક (+ IN)', 'आवक (+ IN)', 'Aavak (+ Cash In)')}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setType('JAVAK');
                if (category === 'SALES' || category === 'COLLECTION') setCategory('SHOP_EXPENSE');
              }}
              className={`py-2.5 px-3 rounded-md text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
                !isAavak
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-white'
              }`}
            >
              <ArrowUpRight className="w-4 h-4" />
              <span>{loc(language, 'જાવક (- OUT)', 'जावक (- OUT)', 'Javak (- Cash Out)')}</span>
            </button>
          </div>

          {/* Amount Input */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              {loc(language, 'રકમ (₹) *', 'राशि (₹) *', 'Amount (₹) *')}
            </label>
            <div className="relative">
              <span
                className={`absolute left-3.5 top-1/2 -translate-y-1/2 text-xl font-black ${
                  isAavak ? 'text-emerald-700' : 'text-rose-700'
                }`}
              >
                ₹
              </span>
              <input
                type="number"
                inputMode="decimal"
                step="any"
                min="1"
                required
                autoFocus
                value={amount}
                onChange={e => {
                  setAmount(e.target.value);
                  setError('');
                }}
                placeholder="0"
                className={`w-full pl-9 pr-4 py-3 text-2xl font-black tabular-nums border bg-white focus:outline-none focus:ring-2 ${
                  isAavak
                    ? 'border-emerald-300 text-emerald-800 focus:ring-emerald-500'
                    : 'border-rose-300 text-rose-800 focus:ring-rose-500'
                }`}
              />
            </div>

            {/* Quick Amount Buttons */}
            <div className="mt-2 flex flex-wrap gap-1.5">
              {QUICK_AMOUNTS.map(val => (
                <button
                  key={val}
                  type="button"
                  onClick={() => handleAddQuickAmount(val)}
                  className="px-2.5 py-1 text-[11px] font-bold tabular-nums bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700 border border-slate-200 transition-colors"
                >
                  +₹{val.toLocaleString('en-IN')}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <p className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 px-3 py-2">
              {error}
            </p>
          )}

          {/* Payment Mode Toggle (Cash vs Online / UPI) */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              {loc(language, 'ચુકવણી માધ્યમ', 'भुगतान माध्यम', 'Payment Mode')}
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPaymentMode('CASH')}
                className={`py-2.5 px-3 border text-xs font-bold flex items-center justify-center gap-2 transition-colors ${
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
                className={`py-2.5 px-3 border text-xs font-bold flex items-center justify-center gap-2 transition-colors ${
                  paymentMode === 'ONLINE'
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                }`}
              >
                <Smartphone className="w-4 h-4" />
                <span>{loc(language, 'ઓનલાઇન / UPI', 'ऑनलाइन / UPI', 'Online / UPI')}</span>
              </button>
            </div>
          </div>

          {/* Category + Optional Party */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {loc(language, 'વિભાગ (Category)', 'श्रेणी (Category)', 'Category')}
              </label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value as CashbookCategory)}
                className="w-full px-3 py-2.5 border border-slate-300 bg-white text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                className="w-full px-3 py-2.5 border border-slate-300 bg-white text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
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

          {/* Description */}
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
              className="w-full px-3 py-2.5 border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Date & Time */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {loc(language, 'તારીખ', 'तारीख', 'Date')}
              </label>
              <input
                type="date"
                value={date}
                onChange={e => setDate(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 bg-white text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {loc(language, 'સમય', 'समय', 'Time')}
              </label>
              <input
                type="time"
                value={time}
                onChange={e => setTime(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 bg-white text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Submit */}
          <div className="pt-2 flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-3 border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs transition-colors"
            >
              {loc(language, 'રદ કરો', 'रद्द करें', 'Cancel')}
            </button>
            <button
              type="submit"
              className={`flex-1 py-3 px-5 text-white font-extrabold text-sm shadow-md transition-colors ${
                isAavak
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : 'bg-rose-600 hover:bg-rose-700'
              }`}
            >
              {editingEntry
                ? loc(language, 'ફેરફાર સાચવો', 'बदलाव सहेजें', 'Save Changes')
                : isAavak
                ? loc(language, 'આવક સાચવો (+ Save In)', 'आवक सहेजें (+ Save In)', 'Save Aavak (+ Cash In)')
                : loc(language, 'જાવક સાચવો (- Save Out)', 'जावक सहेजें (- Save Out)', 'Save Javak (- Cash Out)')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
