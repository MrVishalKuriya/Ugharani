import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { DueEntity } from '../types';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import { useToast } from '../../../shared/components/Toast';
import { loc, AppLanguage } from '../../../shared/utils/localeStrings';

interface EditDueModalProps {
  isOpen: boolean;
  due: DueEntity;
  onUpdate: (updated: DueEntity) => void;
  onClose: () => void;
  language?: AppLanguage;
}

export const EditDueModal: React.FC<EditDueModalProps> = ({
  isOpen,
  due,
  onUpdate,
  onClose,
  language = 'gu',
}) => {
  const toast = useToast();
  const [amount, setAmount] = useState<number>(due.amountInRupees);
  const [transactionType, setTransactionType] = useState<'GIVE' | 'GET'>(due.transactionType);
  const [dueDate, setDueDate] = useState<string>(due.dueDate);
  const [description, setDescription] = useState<string>(due.description || '');
  const [status, setStatus] = useState<DueEntity['status']>(due.status);
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    setAmount(due.amountInRupees);
    setTransactionType(due.transactionType);
    setDueDate(due.dueDate);
    setDescription(due.description || '');
    setStatus(due.status);
  }, [due]);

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (amount <= 0) {
      const msg = loc(
        language,
        'રકમ ₹0 કરતાં વધુ હોવી જોઈએ.',
        'राशि ₹0 से अधिक होनी चाहिए।',
        'Amount must be greater than ₹0.'
      );
      setValidationError(msg);
      toast.error(msg);
      return;
    }

    const updatedDue: DueEntity = {
      ...due,
      amountInRupees: Math.round(amount),
      transactionType,
      dueDate,
      description: description.trim(),
      status,
    };

    onUpdate(updatedDue);
    toast.success(
      loc(
        language,
        `એન્ટ્રી #${due.transactionRef} સફળતાપૂર્વક અપડેટ થઈ!`,
        `प्रविष्टि #${due.transactionRef} सफलतापूर्वक अपडेट हुई!`,
        `Entry #${due.transactionRef} updated!`
      )
    );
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
        className="bg-[#F3F5F9] sm:rounded-lg w-full h-[100dvh] sm:h-auto sm:max-h-[92dvh] sm:max-w-md sm:shadow-2xl sm:border sm:border-slate-200 flex flex-col overflow-hidden"
      >
        <header
          className={`px-2 sm:px-3.5 h-14 flex items-center gap-2 text-white shrink-0 transition-colors ${
            isGive ? 'bg-[#D92D20]' : 'bg-[#15803D]'
          }`}
        >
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
              {loc(language, 'એન્ટ્રી સુધારો', 'एंट्री संपादित करें', 'Edit Entry')}
            </h3>
            <p className="text-[11px] text-white/85 truncate">
              {due.customerName} · #{due.transactionRef}
            </p>
          </div>
        </header>

        <div className="p-3.5 sm:p-4 overflow-y-auto flex-1 min-h-0 space-y-3">
          {validationError && (
            <div className="p-3 rounded-md bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-800 flex items-center gap-2">
              <AlertCircle size={16} className="text-rose-600 shrink-0" />
              <span>{validationError}</span>
            </div>
          )}

          {/* Khatabook Type Toggle (Crimson Red = You Gave, Emerald Green = You Got) */}
          <div className="bg-white rounded-md border border-slate-200 p-3.5 space-y-3.5">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">
                {loc(language, 'વ્યવહાર પ્રકાર', 'लेन-देन प्रकार', 'Entry Type')}
              </label>
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-md">
                <button
                  type="button"
                  onClick={() => setTransactionType('GIVE')}
                  className={`min-h-[38px] rounded-md font-bold text-xs transition-colors ${
                    isGive ? 'bg-[#D92D20] text-white' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {loc(language, 'તમે આપ્યા ₹', 'आपने दिए ₹', 'YOU GAVE ₹')}
                </button>
                <button
                  type="button"
                  onClick={() => setTransactionType('GET')}
                  className={`min-h-[38px] rounded-md font-bold text-xs transition-colors ${
                    !isGive ? 'bg-[#15803D] text-white' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {loc(language, 'તમે લીધા ₹', 'आपने लिए ₹', 'YOU GOT ₹')}
                </button>
              </div>
            </div>

            {/* Amount */}
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                {loc(language, 'રકમ (₹) *', 'राशि (₹) *', 'Amount (₹) *')}
              </label>
              <div className="relative">
                <span
                  className={`absolute left-3.5 top-1/2 -translate-y-1/2 font-extrabold text-xl ${
                    isGive ? 'text-[#D92D20]' : 'text-[#15803D]'
                  }`}
                >
                  ₹
                </span>
                <input
                  type="number"
                  required
                  min={1}
                  value={amount}
                  onChange={e => setAmount(Number(e.target.value))}
                  className={`w-full pl-9 pr-4 py-2.5 rounded-md border border-slate-300 text-xl font-extrabold tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1155CC] ${
                    isGive ? 'text-[#D92D20]' : 'text-[#15803D]'
                  }`}
                />
              </div>
            </div>

            {/* Due Date & Status */}
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  {loc(language, 'તારીખ *', 'तारीख *', 'Date *')}
                </label>
                <input
                  type="date"
                  required
                  value={dueDate}
                  onChange={e => setDueDate(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-md border border-slate-300 text-xs font-semibold tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1155CC]"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  {loc(language, 'સ્થિતિ', 'स्थिति', 'Status')}
                </label>
                <select
                  value={status}
                  onChange={e => setStatus(e.target.value as DueEntity['status'])}
                  className="w-full px-2.5 py-2 rounded-md border border-slate-300 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#1155CC] bg-white"
                >
                  <option value="pending">{loc(language, 'બાકી (Pending)', 'बकाया (Pending)', 'Pending')}</option>
                  <option value="paid">{loc(language, 'ચુકતે (Paid)', 'चुकता (Paid)', 'Paid')}</option>
                  <option value="overdue">{loc(language, 'મુદત વીતી (Overdue)', 'अतिदेय (Overdue)', 'Overdue')}</option>
                  <option value="disputed">{loc(language, 'વિવાદિત (Disputed)', 'विवादित (Disputed)', 'Disputed')}</option>
                </select>
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                {loc(language, 'વિગત / માલસામાન', 'विवरण / सामान', 'Details / Items')}
              </label>
              <input
                type="text"
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder={loc(language, 'દા.ત. 4 માવા, બિલ નં...', 'उदा. 4 मावा, बिल नं...', 'e.g. 4 mava, bill no...')}
                className="w-full px-3 py-2.5 rounded-md border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1155CC]"
              />
            </div>
          </div>
        </div>

        <div className="bg-white border-t border-slate-200 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] grid grid-cols-2 gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] rounded-md border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            {loc(language, 'રદ કરો', 'रद्द करें', 'Cancel')}
          </button>
          <button
            type="submit"
            className={`min-h-[44px] rounded-md text-white text-xs font-extrabold uppercase tracking-wide transition-colors ${
              isGive ? 'bg-[#D92D20] hover:bg-red-700' : 'bg-[#15803D] hover:bg-emerald-700'
            }`}
          >
            {loc(language, 'સાચવો (SAVE)', 'सेव करें (SAVE)', 'Save Changes')}
          </button>
        </div>
      </form>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : modalContent;
};
