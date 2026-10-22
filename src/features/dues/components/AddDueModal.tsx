import React, { useState, useEffect } from 'react';
import { CustomerEntity, DueFormData } from '../types';
import { X, ArrowDownLeft, ArrowUpRight, Calendar, User, FileText, IndianRupee, Sparkles } from 'lucide-react';
import { convertIndicText, loc, AppLanguage } from '../../../shared/utils/localeStrings';

interface AddDueModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (formData: DueFormData) => void;
  customers: CustomerEntity[];
  language: 'gu' | 'hi' | 'en';
}

export const AddDueModal: React.FC<AddDueModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  customers,
  language,
}) => {
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>(customers[0]?.id || '');
  const [customName, setCustomName] = useState('');
  const [customPhone, setCustomPhone] = useState('');
  const [googleSuggestedName, setGoogleSuggestedName] = useState('');
  const [amount, setAmount] = useState<string>('');
  const [transactionType, setTransactionType] = useState<'GIVE' | 'GET'>('GIVE');
  const [description, setDescription] = useState('');

  // Live Google Transliteration / Translation suggestion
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
  const [dueDate, setDueDate] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() + 15);
    return d.toISOString().split('T')[0];
  });

  // Close on Escape key
  React.useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleQuickAddDays = (days: number) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    setDueDate(d.toISOString().split('T')[0]);
  };

  const handleQuickAmount = (val: number) => {
    setAmount(val.toString());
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
      customerId: selectedCustomerId === 'new' ? 'cust_' + Date.now() : selectedCustomerId,
      customerName: custName.trim(),
      customerPhone: custPhone.trim() || '+919876543210',
      amountInRupees: numAmount,
      transactionType,
      description: description.trim(),
      dueDate,
    });

    onClose();
  };

  return (
    <div
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fadeIn"
    >
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/60">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-lg">
                {loc(language, 'નવું લેણું / દેવું ઉમેરો', 'नया बकाया / हिसाब जोड़ें', 'Add New Due / Entry')}
              </h3>
              <p className="text-xs text-slate-500">
                {loc(language, 'ખાતાવહીમાં નવો હિસાબ નોંધો', 'बहीखाते में नया लेन-देन दर्ज करें', 'Record digital transaction in ledger')}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-200/70 text-slate-400 hover:text-slate-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4">
          {/* Transaction Type Switch */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
              {loc(language, 'વ્યવહારનો પ્રકાર', 'लेन-देन प्रकार', 'Transaction Nature')}
            </label>
            <div className="grid grid-cols-2 gap-3 p-1 bg-slate-100 rounded-2xl">
              <button
                type="button"
                onClick={() => setTransactionType('GIVE')}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl font-semibold text-sm transition-all ${
                  transactionType === 'GIVE'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <ArrowDownLeft className="w-4 h-4" />
                <span>{loc(language, 'લેવાના (You Will Get)', 'लेना है (You Will Get)', 'You Will Get')}</span>
              </button>

              <button
                type="button"
                onClick={() => setTransactionType('GET')}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl font-semibold text-sm transition-all ${
                  transactionType === 'GET'
                    ? 'bg-rose-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <ArrowUpRight className="w-4 h-4" />
                <span>{loc(language, 'આપવાના (You Will Give)', 'देना है (You Will Give)', 'You Will Give')}</span>
              </button>
            </div>
          </div>

          {/* Party Selection */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              {loc(language, 'ગ્રાહક / વેપારી પસંદ કરો', 'पार्टी / ग्राहक चुनें', 'Party / Customer')}
            </label>
            <div className="space-y-2">
              <select
                value={selectedCustomerId}
                onChange={e => setSelectedCustomerId(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-sm"
              >
                {customers.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.whatsappNumber})
                  </option>
                ))}
                <option value="new">+ {loc(language, 'નવા ગ્રાહકનું નામ દાખલ કરો', 'नई पार्टी का नाम दर्ज करें', 'Enter New Party')}</option>
              </select>

              {selectedCustomerId === 'new' && (
                <div className="pt-1 animate-fadeIn space-y-1.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      required
                      placeholder={loc(language, 'દા.ત. Prajapati / સુરેશભાઈ', 'उदा. Prajapati / सुरेशभाई', 'Customer Name')}
                      value={customName}
                      onChange={e => setCustomName(e.target.value)}
                      className="px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <input
                      type="tel"
                      required
                      placeholder="+91 98765 43210"
                      value={customPhone}
                      onChange={e => setCustomPhone(e.target.value)}
                      className="px-3.5 py-2 bg-white border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                    />
                  </div>
                  {googleSuggestedName && (
                    <button
                      type="button"
                      onClick={() => setCustomName(googleSuggestedName)}
                      className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 text-xs font-medium border border-blue-200 hover:bg-blue-100 transition-all"
                    >
                      <Sparkles size={13} className="text-blue-600 animate-pulse" />
                      <span>{loc(language, 'Google રૂપાંતર:', 'Google रूपांतरण:', 'Google transliteration:')} <strong>{googleSuggestedName}</strong> ({loc(language, 'વાપરવા ક્લિક કરો', 'लागू करने हेतु क्लिक करें', 'click to apply')})</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Amount input & Quick Buttons */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              {loc(language, 'રકમ (રૂપિયામાં)', 'राशि (रुपये में)', 'Amount (INR)')}
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 font-bold">
                ₹
              </div>
              <input
                type="number"
                min="1"
                step="any"
                required
                placeholder="5000"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                className="w-full pl-9 pr-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 text-lg font-bold focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Quick shortcuts */}
            <div className="flex flex-wrap gap-1.5 mt-2">
              {[500, 1000, 2000, 5000, 10000, 25000].map(val => (
                <button
                  key={val}
                  type="button"
                  onClick={() => handleQuickAmount(val)}
                  className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                >
                  +₹{val.toLocaleString('en-IN')}
                </button>
              ))}
            </div>
          </div>

          {/* Due Date & Presets */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              {loc(language, 'ચુકવણીની અંતિમ તારીખ (Due Date)', 'भुगतान अंतिम तिथि (Due Date)', 'Due Date')}
            </label>
            <div className="flex items-center gap-2">
              <input
                type="date"
                required
                value={dueDate}
                onChange={e => setDueDate(e.target.value)}
                className="flex-1 px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="flex items-center gap-2 mt-2">
              <span className="text-xs text-slate-400">{loc(language, 'ઝડપી પસંદગી:', 'त्वरित चयन:', 'Quick select:')}</span>
              <button
                type="button"
                onClick={() => handleQuickAddDays(7)}
                className="text-xs px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-600"
              >
                +7 {loc(language, 'દિવસ', 'दिन', 'Days')}
              </button>
              <button
                type="button"
                onClick={() => handleQuickAddDays(15)}
                className="text-xs px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-600"
              >
                +15 {loc(language, 'દિવસ', 'दिन', 'Days')}
              </button>
              <button
                type="button"
                onClick={() => handleQuickAddDays(30)}
                className="text-xs px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-600"
              >
                +30 {loc(language, 'દિવસ', 'दिन', 'Days')}
              </button>
            </div>
          </div>

          {/* Bill / Goods Description */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              {loc(language, 'વિગત / બિલ નંબર / માલસામાન', 'विवरण / बिल नंबर / सामान', 'Description / Bill Ref')}
            </label>
            <textarea
              rows={2}
              placeholder={loc(language, 'દા.ત. કોટન સાડી લોટ - બિલ #1024', 'उदा. कॉटन साड़ी लॉट - बिल #1024', 'e.g. Cotton shirts batch, bill #1024')}
              value={description}
              onChange={e => setDescription(e.target.value)}
              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
          </div>

          {/* Action buttons */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-semibold text-sm hover:bg-slate-50 transition-colors"
            >
              {loc(language, 'રદ કરો', 'रद्द करें', 'Cancel')}
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-md hover:shadow-lg transition-all flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>{loc(language, 'હિસાબ સાચવો', 'हिसाब सहेजें', 'Save Due Entry')}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
