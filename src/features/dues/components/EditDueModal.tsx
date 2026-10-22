import React, { useState, useEffect } from 'react';
import { DueEntity } from '../types';
import { X, Edit3, ArrowDownLeft, ArrowUpRight, AlertCircle } from 'lucide-react';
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (amount <= 0) {
      const msg = loc(language, 'રકમ ₹0 કરતાં વધુ હોવી જોઈએ.', 'राशि ₹0 से अधिक होनी चाहिए।', 'Amount must be greater than ₹0.');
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
    toast.success(loc(language, `એન્ટ્રી #${due.transactionRef} સફળતાપૂર્વક અપડેટ થઈ!`, `प्रविष्टि #${due.transactionRef} सफलतापूर्वक अपडेट हुई!`, `Entry #${due.transactionRef} updated successfully!`));
    onClose();
  };

  return (
    <div
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn"
    >
      <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl border border-slate-200 p-6 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Edit3 size={18} />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">
                {loc(language, 'હિસાબ સુધારો (Edit Due)', 'हिसाब संपादित करें (Edit Due)', 'Edit Due Entry')}
              </h3>
              <p className="text-xs text-slate-400">
                {due.customerName} • {due.transactionRef}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {validationError && (
          <div className="mb-4 p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center gap-2">
            <AlertCircle size={16} className="text-rose-600 shrink-0" />
            <span>{validationError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Transaction Type Toggle */}
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1.5 uppercase tracking-wider">
              {loc(language, 'વ્યવહાર પ્રકાર', 'लेन-देन प्रकार', 'Transaction Nature')}
            </label>
            <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-2xl">
              <button
                type="button"
                onClick={() => setTransactionType('GIVE')}
                className={`py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all ${
                  transactionType === 'GIVE'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <ArrowDownLeft size={15} />
                <span>{loc(language, 'તમારે લેવાના (Get)', 'लेना है (Get)', 'Will Get')}</span>
              </button>
              <button
                type="button"
                onClick={() => setTransactionType('GET')}
                className={`py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all ${
                  transactionType === 'GET'
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <ArrowUpRight size={15} />
                <span>{loc(language, 'તમારે આપવાના (Give)', 'देना है (Give)', 'Will Give')}</span>
              </button>
            </div>
          </div>

          {/* Amount */}
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">
              {loc(language, 'રકમ (Amount in ₹) *', 'राशि (Amount in ₹) *', 'Amount in ₹ *')}
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-bold text-slate-400 text-base">
                ₹
              </span>
              <input
                type="number"
                required
                min={1}
                value={amount}
                onChange={e => setAmount(Number(e.target.value))}
                className="w-full pl-8 pr-4 py-2.5 rounded-xl border border-slate-300 text-base font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Due Date & Status */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                {loc(language, 'ચુકવણી મુદત તારીખ *', 'अंतिम तिथि *', 'Due Date *')}
              </label>
              <input
                type="date"
                required
                value={dueDate}
                onChange={e => setDueDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                {loc(language, 'સ્થિતિ (Status)', 'स्थिति (Status)', 'Status')}
              </label>
              <select
                value={status}
                onChange={e => setStatus(e.target.value as DueEntity['status'])}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              >
                <option value="pending">{loc(language, 'બાકી (Pending)', 'बकाया (Pending)', 'Pending')}</option>
                <option value="paid">{loc(language, 'ચુકવાઈ ગયું (Paid)', 'पूर्ण (Paid)', 'Paid')}</option>
                <option value="overdue">{loc(language, 'મુદત બહાર (Overdue)', 'अतिदेय (Overdue)', 'Overdue')}</option>
                <option value="disputed">{loc(language, 'વિવાદિત (Disputed)', 'विवादित (Disputed)', 'Disputed')}</option>
              </select>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">
              {loc(language, 'વિગત / માલસામાન (Description)', 'विवरण / सामान (Description)', 'Description / Goods')}
            </label>
            <input
              type="text"
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder={loc(language, 'દા.ત. 10 સાડી લોટ અથવા બિલ નંબર', 'उदा. 10 साड़ी लॉट या बिल नंबर', 'e.g. 10 Sarees lot or Bill #')}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Buttons */}
          <div className="flex gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
            >
              {loc(language, 'રદ કરો', 'रद्द करें', 'Cancel')}
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md hover:shadow-lg transition-all"
            >
              {loc(language, 'સાચવો (Update)', 'सहेजें (Update)', 'Save Changes')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
