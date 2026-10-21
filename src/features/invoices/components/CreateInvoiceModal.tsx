import React, { useState, useEffect } from 'react';
import { CustomerEntity, InvoiceEntity, InvoiceLineItem, InvoiceType } from '../../../shared/types';
import { X, Plus, Trash2, Calendar, Building2, FileText, CheckCircle2, AlertCircle } from 'lucide-react';
import { AppLanguage } from '../../../shared/utils/localeStrings';
import { useToast } from '../../../shared/components/Toast';

interface CreateInvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (invoice: Omit<InvoiceEntity, 'id' | 'createdAt'>, invoiceId?: string) => void;
  initialInvoice?: InvoiceEntity | null;
  parties: CustomerEntity[];
  userId: string;
  language: AppLanguage;
}

export const CreateInvoiceModal: React.FC<CreateInvoiceModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  initialInvoice,
  parties,
  userId,
  language,
}) => {
  const toast = useToast();
  const [type, setType] = useState<InvoiceType>('SALE');
  const [partyId, setPartyId] = useState(parties[0]?.id || '');
  const [invoiceNumber, setInvoiceNumber] = useState(`INV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`);
  const [invoiceDate, setInvoiceDate] = useState(new Date().toISOString().split('T')[0]);
  const [paymentTermsDays, setPaymentTermsDays] = useState(15);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [dueDate, setDueDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 15);
    return d.toISOString().split('T')[0];
  });
  const [notes, setNotes] = useState('Payment terms: Net 15 days via UPI / Bank transfer');

  const [lineItems, setLineItems] = useState<InvoiceLineItem[]>([
    {
      id: 'li_1',
      description: 'પ્યોર સિલ્ક બાંધણી સાડી (Pure Silk Bandhani Saree)',
      hsnCode: '5007',
      quantity: 20,
      unit: 'Pcs',
      rate: 750,
      gstPercent: 5,
      amount: 15000,
    },
  ]);

  useEffect(() => {
    if (initialInvoice) {
      setType(initialInvoice.type);
      setPartyId(initialInvoice.partyId);
      setInvoiceNumber(initialInvoice.invoiceNumber);
      setInvoiceDate(initialInvoice.invoiceDate);
      setDueDate(initialInvoice.dueDate);
      setLineItems(initialInvoice.lineItems);
      setNotes(initialInvoice.notes || '');
    }
  }, [initialInvoice, isOpen]);

  // Update due date when payment terms change
  const handleTermsChange = (days: number) => {
    setPaymentTermsDays(days);
    const d = new Date(invoiceDate);
    d.setDate(d.getDate() + days);
    setDueDate(d.toISOString().split('T')[0]);
  };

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

  const handleItemChange = (index: number, field: keyof InvoiceLineItem, val: any) => {
    const updated = [...lineItems];
    const item = { ...updated[index], [field]: val };
    
    // Recalculate item amount
    if (field === 'quantity' || field === 'rate') {
      const q = field === 'quantity' ? Number(val) : item.quantity;
      const r = field === 'rate' ? Number(val) : item.rate;
      item.amount = Math.round(q * r);
    }

    updated[index] = item;
    setLineItems(updated);
  };

  const handleAddItem = () => {
    setLineItems(prev => [
      ...prev,
      {
        id: `li_${Date.now()}`,
        description: '',
        hsnCode: '5208',
        quantity: 1,
        unit: 'Pcs',
        rate: 100,
        gstPercent: 5,
        amount: 100,
      },
    ]);
  };

  const handleRemoveItem = (index: number) => {
    if (lineItems.length <= 1) return;
    setLineItems(prev => prev.filter((_, i) => i !== index));
  };

  // Financial calculations
  const subtotal = lineItems.reduce((sum, item) => sum + (item.quantity * item.rate), 0);
  const taxAmount = lineItems.reduce((sum, item) => {
    const itemBase = item.quantity * item.rate;
    return sum + (itemBase * (item.gstPercent / 100));
  }, 0);
  const totalAmount = Math.round(subtotal + taxAmount);

  const selectedParty = parties.find(p => p.id === partyId) || parties[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedParty) {
      const err = language === 'gu' ? 'કૃપા કરીને વેપારી/ગ્રાહક પસંદ કરો' : 'Please select a party/customer';
      setValidationError(err);
      toast.error(err);
      return;
    }

    const emptyDesc = lineItems.find(i => !i.description.trim());
    if (emptyDesc) {
      const err = language === 'gu' ? 'બધી આઇટમ્સ માટે વિગત (Description) દાખલ કરો' : 'Please provide description for all line items';
      setValidationError(err);
      toast.error(err);
      return;
    }

    if (totalAmount <= 0) {
      const err = language === 'gu' ? 'કુલ રકમ ₹0 કરતાં વધુ હોવી જોઈએ' : 'Total invoice amount must be greater than ₹0';
      setValidationError(err);
      toast.error(err);
      return;
    }

    setValidationError(null);

    onSubmit({
      invoiceNumber,
      userId,
      partyId: selectedParty.id,
      partyName: selectedParty.name,
      partyPhone: selectedParty.whatsappNumber,
      partyGstin: selectedParty.gstin,
      type,
      invoiceDate,
      dueDate,
      lineItems,
      subtotal,
      taxAmount: Math.round(taxAmount),
      totalAmount,
      paidAmount: initialInvoice?.paidAmount || 0,
      balanceDue: initialInvoice ? Math.max(0, totalAmount - (initialInvoice.paidAmount || 0)) : totalAmount,
      status: initialInvoice?.status || 'UNPAID',
      notes,
    }, initialInvoice?.id);

    toast.success(
      language === 'gu'
        ? initialInvoice ? `ઇન્વૉઇસ #${invoiceNumber} અપડેટ થયું!` : `ઇન્વૉઇસ #${invoiceNumber} સફળતાપૂર્વક બન્યું!`
        : initialInvoice ? `Invoice #${invoiceNumber} updated!` : `Invoice #${invoiceNumber} created successfully!`
    );

    onClose();
  };

  return (
    <div
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn"
    >
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-4xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-lg">
                {initialInvoice
                  ? (language === 'gu' ? 'ઇન્વૉઇસ સુધારો (Edit Invoice)' : 'Edit ERP Invoice')
                  : (language === 'gu' ? 'નવું ERP ઇન્વૉઇસ / બિલ બનાવો' : language === 'hi' ? 'नया ERP इनवॉइस / बिल बनाएं' : 'Create New ERP Invoice')}
              </h3>
              <p className="text-xs text-slate-500">
                {language === 'gu' ? 'GST ટેક્સ, આઇટમ લિસ્ટ અને ચુકવણી મુદત સાથે' : 'Itemized billing with GST calculation & payment terms'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-200 text-slate-400 hover:text-slate-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5">
          {/* Top row: Type toggle & Party */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                {language === 'gu' ? 'ઇન્વૉઇસ પ્રકાર' : 'Invoice Type'}
              </label>
              <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl">
                <button
                  type="button"
                  onClick={() => setType('SALE')}
                  className={`py-2 px-3 rounded-lg font-semibold text-xs transition-all ${
                    type === 'SALE' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600'
                  }`}
                >
                  {language === 'gu' ? 'વેચાણ (Sales)' : 'Sales Bill'}
                </button>
                <button
                  type="button"
                  onClick={() => setType('PURCHASE')}
                  className={`py-2 px-3 rounded-lg font-semibold text-xs transition-all ${
                    type === 'PURCHASE' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-600'
                  }`}
                >
                  {language === 'gu' ? 'ખરીદી (Purchase)' : 'Purchase Bill'}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                {language === 'gu' ? 'ગ્રાહક / સપ્લાયર પાર્ટી' : 'Party / Customer'}
              </label>
              <select
                value={partyId}
                onChange={e => setPartyId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:ring-2 focus:ring-blue-500 font-medium"
              >
                {parties.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.whatsappNumber})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                {language === 'gu' ? 'ઇન્વૉઇસ / બિલ નંબર' : 'Invoice #'}
              </label>
              <input
                type="text"
                required
                value={invoiceNumber}
                onChange={e => setInvoiceNumber(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-mono focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Date & Payment Terms */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200/80">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">ઇન્વૉઇસ તારીખ (Invoice Date)</label>
              <input
                type="date"
                value={invoiceDate}
                onChange={e => setInvoiceDate(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">ચુકવણી મુદત (Payment Terms)</label>
              <select
                value={paymentTermsDays}
                onChange={e => handleTermsChange(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium"
              >
                <option value={0}>તાત્કાલિક / Immediate</option>
                <option value={7}>Net 7 Days</option>
                <option value={15}>Net 15 Days (સ્ટાન્ડર્ડ)</option>
                <option value={30}>Net 30 Days (મહિનો)</option>
                <option value={60}>Net 60 Days</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">અંતિમ તારીખ (Due Date)</label>
              <input
                type="date"
                value={dueDate}
                onChange={e => setDueDate(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium font-mono text-blue-700"
              />
            </div>
          </div>

          {/* Line Items Table */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                ઇન્વૉઇસ આઇટમ્સ (Line Items)
              </span>
              <button
                type="button"
                onClick={handleAddItem}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 text-xs font-bold transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ આઇટમ ઉમેરો</span>
              </button>
            </div>

            <div className="border border-slate-200 rounded-2xl overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-600 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="p-3 w-5/12">આઇટમ વિગત (Item Name)</th>
                    <th className="p-3 w-2/12">HSN</th>
                    <th className="p-3 w-1/12 text-center">જથ્થો (Qty)</th>
                    <th className="p-3 w-2/12 text-right">ભાવ (Rate ₹)</th>
                    <th className="p-3 w-1/12 text-center">GST %</th>
                    <th className="p-3 w-2/12 text-right">રકમ (Total ₹)</th>
                    <th className="p-3 w-12 text-center"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {lineItems.map((item, idx) => (
                    <tr key={item.id} className="hover:bg-slate-50/50">
                      <td className="p-2.5">
                        <input
                          type="text"
                          required
                          value={item.description}
                          onChange={e => handleItemChange(idx, 'description', e.target.value)}
                          placeholder="દા.ત. કોટન પ્રિન્ટેડ સાડી 50 નંગ"
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium"
                        />
                      </td>
                      <td className="p-2.5">
                        <input
                          type="text"
                          value={item.hsnCode}
                          onChange={e => handleItemChange(idx, 'hsnCode', e.target.value)}
                          placeholder="5007"
                          className="w-full px-2 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-mono"
                        />
                      </td>
                      <td className="p-2.5 text-center">
                        <input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={e => handleItemChange(idx, 'quantity', e.target.value)}
                          className="w-16 px-2 py-1.5 rounded-lg border border-slate-200 bg-white text-xs text-center font-bold"
                        />
                      </td>
                      <td className="p-2.5 text-right">
                        <input
                          type="number"
                          min="0"
                          value={item.rate}
                          onChange={e => handleItemChange(idx, 'rate', e.target.value)}
                          className="w-24 px-2 py-1.5 rounded-lg border border-slate-200 bg-white text-xs text-right font-bold"
                        />
                      </td>
                      <td className="p-2.5 text-center">
                        <select
                          value={item.gstPercent}
                          onChange={e => handleItemChange(idx, 'gstPercent', Number(e.target.value))}
                          className="px-2 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold"
                        >
                          <option value={0}>0%</option>
                          <option value={5}>5%</option>
                          <option value={12}>12%</option>
                          <option value={18}>18%</option>
                        </select>
                      </td>
                      <td className="p-2.5 text-right font-black text-slate-900">
                        ₹{item.amount.toLocaleString('en-IN')}
                      </td>
                      <td className="p-2.5 text-center">
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(idx)}
                          disabled={lineItems.length <= 1}
                          className="p-1 rounded-md text-slate-400 hover:text-rose-600 disabled:opacity-30"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Totals Summary Card */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex-1 w-full">
              <label className="block text-xs font-semibold text-slate-600 mb-1">નોંધ / શરતો (Notes / Terms)</label>
              <input
                type="text"
                value={notes}
                onChange={e => setNotes(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
              />
            </div>

            <div className="w-full md:w-64 space-y-1.5 text-xs text-right">
              <div className="flex justify-between text-slate-500">
                <span>સબટોટલ (Subtotal):</span>
                <span className="font-semibold text-slate-800">₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>GST ટેક્સ રકમ (Tax):</span>
                <span className="font-semibold text-slate-800">₹{Math.round(taxAmount).toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-base font-black text-slate-900 pt-2 border-t border-slate-200">
                <span>કુલ રકમ (Total):</span>
                <span className="text-emerald-700">₹{totalAmount.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>

          {/* Footer Submit */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              રદ કરો (Cancel)
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold shadow-md hover:shadow-lg transition-all flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{initialInvoice ? 'ઇન્વૉઇસ અપડેટ કરો (Update Invoice)' : 'ઇન્વૉઇસ સેવ કરો (Save Invoice)'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
