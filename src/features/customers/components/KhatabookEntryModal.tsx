import React, { useState, useEffect, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import { CustomerEntity } from '../../../shared/types';
import { DueFormData } from '../../dues/types';
import { ArrowLeft, Calendar, Check, FileText, Receipt, Calculator, Camera, X } from 'lucide-react';
import { useToast } from '../../../shared/components/Toast';
import { formatPartyName, loc, AppLanguage } from '../../../shared/utils/localeStrings';
import { evaluateAmountExpression } from '../../../shared/utils/safeMath';
import { getLocalTodayDateStr } from '../../../shared/utils/notifications';

interface KhatabookEntryModalProps {
  isOpen: boolean;
  customer: CustomerEntity;
  initialType?: 'GIVE' | 'GET';
  language?: AppLanguage;
  onClose: () => void;
  onSubmit: (formData: DueFormData) => void;
}

const QUICK_AMOUNTS = [100, 500, 1000, 2000, 5000];
const CALC_OPERATORS = ['+', '-', '×', '÷'] as const;

const SUGGESTIONS_GU = [
  'માલ સામાન ખરીદી',
  'રોકડ જમા',
  'એડવાન્સ પેમેન્ટ',
  'બિલ પેમેન્ટ',
  'બાકી હિસાબ',
];

const SUGGESTIONS_HI = [
  'सामान बिक्री / खरीद',
  'नकद जमा',
  'अग्रिम भुगतान',
  'बिल भुगतान',
  'बकाया हिसाब',
];

const SUGGESTIONS_EN = [
  'Goods / Stock Purchase',
  'Cash Received',
  'Advance Payment',
  'Bill Payment',
  'Balance Settlement',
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
  const [dueDate, setDueDate] = useState<string>(() => getLocalTodayDateStr());
  const [billRef, setBillRef] = useState<string>('');
  const [paymentMode, setPaymentMode] = useState<'credit' | 'cash' | 'upi' | 'bank'>('credit');
  const [receiptImageUrl, setReceiptImageUrl] = useState<string | undefined>(undefined);
  const [isCompressingPhoto, setIsCompressingPhoto] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setTransactionType(initialType);
    setAmount('');
    setDescription('');
    setBillRef('');
    setReceiptImageUrl(undefined);
    setIsCompressingPhoto(false);
    setDueDate(getLocalTodayDateStr());
    setPaymentMode(initialType === 'GIVE' ? 'credit' : 'cash');
    setError(null);
  }, [initialType, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const evalResult = useMemo(() => evaluateAmountExpression(amount), [amount]);
  const computedAmount = evalResult.value !== null && evalResult.value > 0 ? Math.round(evalResult.value) : 0;

  if (!isOpen) return null;

  const isGive = transactionType === 'GIVE';
  const partyName = formatPartyName(customer.name, language);
  const quickSuggestions =
    language === 'gu' ? SUGGESTIONS_GU : language === 'hi' ? SUGGESTIONS_HI : SUGGESTIONS_EN;

  const handleAddAmount = (addVal: number) => {
    const current = evalResult.value ?? 0;
    setAmount(String(Math.round(current + addVal)));
    setError(null);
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
    setError(null);
  };

  const handleApplyEquals = () => {
    if (evalResult.value !== null && evalResult.value > 0) {
      setAmount(String(Math.round(evalResult.value * 100) / 100));
    }
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error(
        loc(
          language,
          'કૃપા કરીને માન્ય ફોટો ફાઈલ પસંદ કરો.',
          'कृपया मान्य फोटो चुनें।',
          'Please select a valid image file.'
        )
      );
      return;
    }

    setIsCompressingPhoto(true);
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        try {
          const MAX_WIDTH = 900;
          const scale = img.width > MAX_WIDTH ? MAX_WIDTH / img.width : 1;
          const width = Math.max(1, Math.round(img.width * scale));
          const height = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, width, height);
            const compressed = canvas.toDataURL('image/jpeg', 0.65);
            setReceiptImageUrl(compressed);
          } else {
            setReceiptImageUrl(reader.result as string);
          }
        } catch {
          toast.error(
            loc(
              language,
              'ફોટો પ્રોસેસ થઈ શક્યો નહીં.',
              'फोटो प्रोसेस नहीं हो सकी।',
              'Could not process image.'
            )
          );
        } finally {
          setIsCompressingPhoto(false);
        }
      };
      img.onerror = () => {
        setIsCompressingPhoto(false);
        toast.error(
          loc(language, 'અમાન્ય ફોટો ફાઈલ.', 'अमान्य फोटो।', 'Invalid image file.')
        );
      };
      img.src = reader.result as string;
    };
    reader.onerror = () => {
      setIsCompressingPhoto(false);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const numAmount = evalResult.value;
    if (numAmount === null || isNaN(numAmount) || numAmount <= 0) {
      const msg = loc(
        language,
        'કૃપા કરીને માન્ય રકમ દાખલ કરો.',
        'कृपया वैध राशि दर्ज करें।',
        'Please enter a valid amount.'
      );
      setError(msg);
      toast.error(msg);
      return;
    }

    const modeSuffix =
      paymentMode !== 'credit'
        ? ` · ${
            paymentMode === 'cash'
              ? loc(language, 'રોકડ', 'नकद', 'Cash')
              : paymentMode === 'upi'
              ? 'UPI'
              : loc(language, 'બેંક', 'बैंक', 'Bank')
          }`
        : '';

    const noteText =
      description.trim() ||
      (isGive
        ? loc(language, 'માલ / ઉધાર આપ્યા', 'सामान / उधार दिया', 'Credit Given')
        : loc(language, 'રકમ જમા લીધી', 'राशि जमा ली', 'Payment Received'));

    const fullDesc = billRef.trim()
      ? `${noteText} (#${billRef.trim()})${modeSuffix}`
      : `${noteText}${modeSuffix}`;

    onSubmit({
      customerId: customer.id,
      customerName: customer.name,
      customerPhone: customer.whatsappNumber,
      amountInRupees: Math.round(numAmount),
      transactionType,
      description: fullDesc,
      dueDate: dueDate || getLocalTodayDateStr(),
      receiptImageUrl,
    });

    toast.success(
      isGive
        ? loc(
            language,
            `₹${Math.round(numAmount).toLocaleString('en-IN')} આપ્યા ની એન્ટ્રી સેવ થઈ!`,
            `₹${Math.round(numAmount).toLocaleString('en-IN')} दिए की एंट्री सेव हुई!`,
            `Saved You Gave ₹${Math.round(numAmount).toLocaleString('en-IN')}`
          )
        : loc(
            language,
            `₹${Math.round(numAmount).toLocaleString('en-IN')} લીધા ની એન્ટ્રી સેવ થઈ!`,
            `₹${Math.round(numAmount).toLocaleString('en-IN')} लिए की एंट्री सेव हुई!`,
            `Saved You Got ₹${Math.round(numAmount).toLocaleString('en-IN')}`
          )
    );

    onClose();
  };

  const modalContent = (
    <div className="fixed inset-0 z-[60] bg-[#F3F5F9] flex flex-col">
      <form
        onSubmit={handleSubmit}
        className="w-full h-[100dvh] bg-[#F3F5F9] flex flex-col overflow-hidden"
      >
        {/* 1. Khatabook Solid Red / Green Top Bar */}
        <header
          className={`px-2 sm:px-3.5 h-14 flex items-center justify-between gap-2 text-white shrink-0 transition-colors ${
            isGive ? 'bg-[#D92D20]' : 'bg-[#15803D]'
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
                {isGive
                  ? loc(
                      language,
                      `${partyName} ને તમે આપ્યા`,
                      `${partyName} को आपने दिए`,
                      `You gave ${partyName}`
                    )
                  : loc(
                      language,
                      `${partyName} પાસેથી તમે લીધા`,
                      `${partyName} से आपको मिले`,
                      `You got from ${partyName}`
                    )}
              </h3>
              <p className="text-[11px] text-white/85 tabular-nums truncate">
                {customer.whatsappNumber}
              </p>
            </div>
          </div>

          {/* Quick Flip Toggle (Give <-> Got) */}
          <button
            type="button"
            onClick={() => setTransactionType(isGive ? 'GET' : 'GIVE')}
            className="px-2.5 py-1.5 rounded-md bg-white/15 hover:bg-white/25 text-white text-[11px] font-bold whitespace-nowrap shrink-0 transition-colors"
          >
            {isGive
              ? loc(language, 'લીધા બદલો', 'लिए बदलें', 'Switch to Got')
              : loc(language, 'આપ્યા બદલો', 'दिए बदलें', 'Switch to Gave')}
          </button>
        </header>

        {/* 2. Scrollable Entry Fields */}
        <div className="flex-1 min-h-0 overflow-y-auto p-3.5 sm:p-4 space-y-3.5">
          {error && (
            <div className="p-3 rounded-md bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
              {error}
            </div>
          )}

          {/* Giant Khatabook ₹ Amount Card + Built-in Live Calculator */}
          <div className="bg-white rounded-md border border-slate-200 p-3.5 shadow-2xs">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label className="text-[11px] font-bold text-slate-500">
                {isGive
                  ? loc(language, 'આપેલી રકમ દાખલ કરો', 'दी गई राशि दर्ज करें', 'Enter amount you gave')
                  : loc(language, 'મળેલી રકમ દાખલ કરો', 'मिली राशि दर्ज करें', 'Enter amount you got')}
              </label>
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-400">
                <Calculator className="w-3 h-3" />
                <span>120+45 · 15×4</span>
              </span>
            </div>

            <div className="relative flex items-center gap-2">
              <span
                className={`text-3xl font-extrabold shrink-0 ${
                  isGive ? 'text-[#D92D20]' : 'text-[#15803D]'
                }`}
              >
                ₹
              </span>
              <input
                type="text"
                inputMode="decimal"
                required
                autoFocus
                placeholder="0"
                value={amount}
                onChange={e => {
                  const filtered = e.target.value.replace(/[^0-9.+\-*/×÷]/g, '');
                  setAmount(filtered);
                  setError(null);
                }}
                className={`w-full min-w-0 py-1.5 text-2xl sm:text-3xl font-extrabold tabular-nums bg-transparent focus:outline-none ${
                  isGive
                    ? 'text-[#D92D20] placeholder:text-rose-200'
                    : 'text-[#15803D] placeholder:text-emerald-200'
                }`}
              />
              {evalResult.isExpression && computedAmount > 0 && (
                <button
                  type="button"
                  onClick={handleApplyEquals}
                  className={`px-2.5 py-1 rounded-md text-sm font-extrabold tabular-nums whitespace-nowrap shrink-0 border ${
                    isGive
                      ? 'bg-rose-50 text-[#D92D20] border-rose-200'
                      : 'bg-emerald-50 text-[#15803D] border-emerald-200'
                  }`}
                >
                  = ₹{computedAmount.toLocaleString('en-IN')}
                </button>
              )}
            </div>

            {/* Khatabook Inline Calculator Operators Strip */}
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

            {/* Quick-Add Amount Buttons */}
            <div className="flex flex-wrap gap-1.5 pt-2.5 mt-2 border-t border-slate-100">
              {QUICK_AMOUNTS.map(val => (
                <button
                  type="button"
                  key={val}
                  onClick={() => handleAddAmount(val)}
                  className="px-2.5 py-1.5 rounded-md bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-700 text-xs font-bold tabular-nums transition-all"
                >
                  +₹{val.toLocaleString('en-IN')}
                </button>
              ))}
            </div>
          </div>

          {/* Item / Details Input Card */}
          <div className="bg-white rounded-md border border-slate-200 p-3.5 shadow-2xs space-y-2.5">
            <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-slate-400" />
              <span>
                {loc(
                  language,
                  'વિગત લખો (માલ, બિલ નં., જથ્થો)',
                  'विवरण लिखें (सामान, बिल नं., मात्रा)',
                  'Enter details (Items, bill no., quantity)'
                )}
              </span>
            </label>
            <input
              type="text"
              placeholder={loc(
                language,
                'દા.ત. 4 માવા, 1 સોડા, રોકડ જમા...',
                'उदा. 4 मावा, 1 सोडा, नकद जमा...',
                'e.g. 4 mava, 1 soda, cash payment...'
              )}
              value={description}
              onChange={e => setDescription(e.target.value)}
              className="w-full px-3 py-2.5 rounded-md border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1155CC]"
            />

            <div className="flex flex-wrap gap-1.5">
              {quickSuggestions.map(s => (
                <button
                  type="button"
                  key={s}
                  onClick={() => setDescription(s)}
                  className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-blue-50 hover:text-[#1155CC] text-slate-600 text-[11px] font-medium transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Date & Bill Number Row */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="bg-white rounded-md border border-slate-200 p-3 shadow-2xs">
              <label className="text-[11px] font-bold text-slate-600 flex items-center gap-1 mb-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#1155CC]" />
                <span>{loc(language, 'તારીખ', 'तारीख', 'Date')}</span>
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={e => setDueDate(e.target.value)}
                className="w-full px-2.5 py-2 rounded-md border border-slate-300 text-xs font-semibold text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1155CC]"
              />
            </div>

            <div className="bg-white rounded-md border border-slate-200 p-3 shadow-2xs">
              <label className="text-[11px] font-bold text-slate-600 flex items-center gap-1 mb-1.5">
                <Receipt className="w-3.5 h-3.5 text-[#1155CC]" />
                <span>{loc(language, 'બિલ નં. (વૈકલ્પિક)', 'बिल नं. (वैकल्पिक)', 'Bill No. (Optional)')}</span>
              </label>
              <input
                type="text"
                placeholder="INV-104"
                value={billRef}
                onChange={e => setBillRef(e.target.value)}
                className="w-full px-2.5 py-2 rounded-md border border-slate-300 text-xs font-mono uppercase text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1155CC]"
              />
            </div>
          </div>

          {/* Payment Mode Selector */}
          <div className="bg-white rounded-md border border-slate-200 p-3.5 shadow-2xs">
            <label className="text-[11px] font-bold text-slate-600 block mb-2">
              {loc(language, 'ચુકવણી માધ્યમ', 'भुगतान माध्यम', 'Payment Mode')}
            </label>
            <div className="grid grid-cols-4 gap-1.5">
              {(
                [
                  { id: 'credit', label: loc(language, 'ઉધાર', 'उधार', 'Credit') },
                  { id: 'cash', label: loc(language, 'રોકડ', 'नकद', 'Cash') },
                  { id: 'upi', label: 'UPI' },
                  { id: 'bank', label: loc(language, 'બેંક', 'बैंक', 'Bank') },
                ] as const
              ).map(mode => (
                <button
                  type="button"
                  key={mode.id}
                  onClick={() => setPaymentMode(mode.id)}
                  className={`min-h-[38px] px-2 rounded-md text-xs font-bold border transition-colors ${
                    paymentMode === mode.id
                      ? 'border-[#1155CC] bg-blue-50 text-[#1155CC]'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {mode.label}
                </button>
              ))}
            </div>
          </div>

          {/* Bill Photo / Receipt Attachment */}
          <div className="bg-white rounded-md border border-slate-200 p-3.5 shadow-2xs space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <label className="text-[11px] font-bold text-slate-600 flex items-center gap-1.5">
                <Camera className="w-3.5 h-3.5 text-[#1155CC]" />
                <span>
                  {loc(
                    language,
                    'બિલ ફોટો / રસીદ (વૈકલ્પિક)',
                    'बिल फोटो / रसीद (वैकल्पिक)',
                    'Attach Bill Photo / Receipt (Optional)'
                  )}
                </span>
              </label>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                className="hidden"
              />
              {!receiptImageUrl && (
                <button
                  type="button"
                  disabled={isCompressingPhoto}
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3 py-1.5 rounded-md border border-blue-200 bg-blue-50 hover:bg-blue-100 text-[#1155CC] text-[11px] font-bold inline-flex items-center gap-1.5 transition-colors disabled:opacity-60"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>
                    {isCompressingPhoto
                      ? loc(language, 'લોડ થઈ રહ્યું છે...', 'लोड हो रहा है...', 'Processing...')
                      : loc(language, 'ફોટો ઉમેરો', 'फोटो जोड़ें', 'Attach Photo')}
                  </span>
                </button>
              )}
            </div>

            {receiptImageUrl && (
              <div className="flex items-center gap-3 p-2 rounded-md bg-slate-50 border border-slate-200">
                <img
                  src={receiptImageUrl}
                  alt="Bill receipt preview"
                  className="w-16 h-16 rounded-md object-cover border border-slate-200 shrink-0 bg-white"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-slate-800">
                    {loc(language, 'બિલ ફોટો જોડાયેલ છે', 'बिल फोटो जुड़ा हुआ है', 'Bill photo attached')}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {loc(
                      language,
                      'એન્ટ્રી સેવ કરતી વખતે આ રસીદ સચવાશે.',
                      'एंट्री सेव करने पर यह रसीद सुरक्षित रहेगी।',
                      'Compressed and saved with this entry.'
                    )}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setReceiptImageUrl(undefined)}
                  aria-label="Remove bill photo"
                  className="w-8 h-8 rounded-md border border-rose-200 bg-white hover:bg-rose-50 text-rose-600 flex items-center justify-center shrink-0 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* 3. Flush Bottom Khatabook SAVE Bar */}
        <div className="bg-white border-t border-slate-200 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shrink-0">
          <button
            type="submit"
            className={`w-full min-h-[48px] rounded-md text-white text-sm font-extrabold uppercase tracking-wide flex items-center justify-center gap-2 shadow-xs active:scale-[0.98] transition-all ${
              isGive
                ? 'bg-[#D92D20] hover:bg-red-700'
                : 'bg-[#15803D] hover:bg-emerald-700'
            }`}
          >
            <Check className="w-4 h-4" />
            <span>
              {loc(language, 'સેવ કરો (SAVE)', 'सेव करें (SAVE)', 'SAVE')}
              {computedAmount > 0 ? ` · ₹${computedAmount.toLocaleString('en-IN')}` : ''}
            </span>
          </button>
        </div>
      </form>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : modalContent;
};
