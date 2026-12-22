import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { InvoiceEntity, UserAccount } from '../../../shared/types';
import { X, Printer, MessageCircle, CheckCircle2, ShieldCheck, Building2, QrCode } from 'lucide-react';
import { formatPartyName, formatDescription, AppLanguage } from '../../../shared/utils/localeStrings';
import { BrandLogo } from '../../../shared/components/BrandLogo';

interface InvoiceViewModalProps {
  isOpen: boolean;
  onClose: () => void;
  invoice: InvoiceEntity | null;
  merchant: UserAccount;
  onSettle: (invoiceId: string, utr: string) => void;
  onShowQr?: (amount: number, ref: string, name: string) => void;
  language: AppLanguage;
}

export const InvoiceViewModal: React.FC<InvoiceViewModalProps> = ({
  isOpen,
  onClose,
  invoice,
  merchant,
  onSettle,
  onShowQr,
  language,
}) => {
  const [showSettleInput, setShowSettleInput] = useState(false);
  const [utr, setUtr] = useState('');

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !invoice) return null;

  const isSale = invoice.type === 'SALE';
  const partyDisplayName = formatPartyName(invoice.partyName, language);
  const brandColor = (merchant.isPro && merchant.brandPrimaryColor) ? merchant.brandPrimaryColor : '#1155CC';
  const brandLogoUrl = merchant.isPro ? merchant.brandLogoUrl : undefined;
  const brandFooterNote = merchant.isPro ? merchant.invoiceFooterNote : undefined;

  const handlePrint = () => {
    window.print();
  };

  const handleWhatsApp = () => {
    const cleanPhone = invoice.partyPhone.replace(/[^0-9]/g, '');
    const upiLink = `upi://pay?pa=${merchant.upiVpa || merchant.upiId}&pn=${encodeURIComponent(merchant.businessName)}&am=${invoice.balanceDue}&cu=INR&tr=${invoice.invoiceNumber}`;
    const text = encodeURIComponent(
      `નમસ્તે ${partyDisplayName},\n\nતમારું ઇન્વૉઇસ #${invoice.invoiceNumber} (રકમ ₹${invoice.totalAmount.toLocaleString('en-IN')}) તૈયાર છે.\nબાકી રકમ: ₹${invoice.balanceDue.toLocaleString('en-IN')}\n\nUPI દ્વારા ચુકવણી કરવા:\n${upiLink}\n\nઆભાર,\n${merchant.businessName}`
    );
    window.open(`https://wa.me/${cleanPhone}?text=${text}`, '_blank');
  };

  const handleConfirmSettle = () => {
    if (!utr.trim()) return;
    onSettle(invoice.id, utr.trim());
    setShowSettleInput(false);
    setUtr('');
  };

  const modalContent = (
    <div
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[60] bg-white flex flex-col"
    >
      <div className="bg-white w-full h-[100dvh] overflow-hidden flex flex-col">
        {/* Top Action Toolbar */}
        <div className="px-4 sm:px-6 py-3 sm:py-3.5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2.5 bg-slate-50/80 shrink-0">
          <div className="flex items-center gap-2">
            <span
              className={`px-2.5 py-0.5 rounded-full text-[11px] sm:text-xs font-bold uppercase tracking-wider ${
                isSale ? 'bg-emerald-100 text-emerald-800' : 'bg-indigo-100 text-indigo-800'
              }`}
            >
              {isSale ? 'ટેક્સ ઇન્વૉઇસ (Tax Invoice)' : 'ખરીદી બિલ (Purchase Bill)'}
            </span>
            <span
              className={`px-2 py-0.5 rounded-full text-[11px] sm:text-xs font-semibold ${
                invoice.status === 'PAID'
                  ? 'bg-emerald-100 text-emerald-800'
                  : invoice.status === 'OVERDUE'
                  ? 'bg-rose-100 text-rose-800'
                  : 'bg-amber-100 text-amber-800'
              }`}
            >
              {invoice.status}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors"
              title="Print Invoice"
            >
              <Printer className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">પ્રિન્ટ (Print)</span>
              <span className="inline sm:hidden">પ્રિન્ટ</span>
            </button>

            <button
              onClick={handleWhatsApp}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold transition-colors border border-emerald-200"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>WhatsApp</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-slate-200 text-slate-400 hover:text-slate-700"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Invoice Printable Viewport */}
        <div className="p-4 sm:p-8 overflow-y-auto space-y-5 sm:space-y-6 print:p-0">
          {/* Custom Brand Accent Bar */}
          <div className="h-1.5 w-full rounded-full" style={{ backgroundColor: brandColor }} />

          {/* Letterhead & Invoice Metadata */}
          <div className="flex flex-col sm:flex-row justify-between items-start gap-4 pb-6 border-b border-slate-200">
            <div>
              <div className="flex items-center gap-2.5 mb-1">
                {brandLogoUrl ? (
                  <img
                    src={brandLogoUrl}
                    alt={merchant.businessName}
                    className="w-10 h-10 rounded-lg object-contain border border-slate-200 bg-white shrink-0"
                  />
                ) : (
                  <BrandLogo size={32} />
                )}
                <h2 className="font-extrabold text-slate-900 text-xl">{merchant.businessName}</h2>
              </div>
              <p className="text-xs text-slate-500">{merchant.address || 'Surat Textile Market, Surat, Gujarat'}</p>
              <p className="text-xs text-slate-500 font-mono mt-0.5">GSTIN: {merchant.gstin || '24AAACP1234F1Z8'}</p>
              <p className="text-xs font-mono" style={{ color: brandColor }}>UPI VPA: {merchant.upiVpa || merchant.upiId}</p>
            </div>

            <div className="text-left sm:text-right space-y-1">
              <span className="text-2xl font-black font-mono block" style={{ color: brandColor }}>
                #{invoice.invoiceNumber}
              </span>
              <p className="text-xs text-slate-500">
                તારીખ (Date): <span className="font-semibold text-slate-800">{invoice.invoiceDate}</span>
              </p>
              <p className="text-xs text-rose-600 font-semibold">
                ચુકવણી મુદત (Due Date): {invoice.dueDate}
              </p>
            </div>
          </div>

          {/* Billed To / Party Section */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
              બિલ મેળવનાર (Billed To):
            </span>
            <h4 className="font-bold text-slate-900 text-base">{partyDisplayName}</h4>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600 mt-1">
              <span>મોબાઇલ: <strong className="text-slate-800">{invoice.partyPhone}</strong></span>
              {invoice.partyGstin && <span>GSTIN: <strong className="font-mono text-slate-800">{invoice.partyGstin}</strong></span>}
            </div>
          </div>

          {/* Line Items Section (Mobile Cards + Desktop Table) */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-800 uppercase tracking-wider block">
              {language === 'gu' ? 'ઇન્વૉઇસ આઇટમ્સ (Line Items)' : 'Invoice Line Items'}
            </span>

            {/* Mobile Line Items Cards (Android & Phone View) */}
            <div className="block md:hidden space-y-2.5">
              {invoice.lineItems.map((item, idx) => (
                <div key={item.id} className="bg-slate-50/90 border border-slate-200 rounded-2xl p-3 space-y-2">
                  <div className="flex items-center justify-between pb-1.5 border-b border-slate-200/70">
                    <span className="text-xs font-bold text-slate-900">
                      {idx + 1}. {formatDescription(item.description, language)}
                    </span>
                    <span className="text-xs font-black text-slate-900 font-mono">
                      ₹{item.amount.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-600">
                    <span>HSN: <strong className="font-mono text-slate-800">{item.hsnCode || '-'}</strong></span>
                    <span>{item.quantity} {item.unit} × ₹{item.rate.toLocaleString('en-IN')}</span>
                    <span className="bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded font-semibold text-[10px]">
                      GST {item.gstPercent}%
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table View (Tablets & Windows View) */}
            <div className="hidden md:block border border-slate-200 rounded-2xl overflow-x-auto shadow-2xs">
              <table className="w-full text-left text-xs min-w-[580px]">
                <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                  <tr>
                    <th className="p-3">ક્રમ</th>
                    <th className="p-3">આઇટમ વિગત (Description)</th>
                    <th className="p-3 text-center">HSN</th>
                    <th className="p-3 text-center">જથ્થો (Qty)</th>
                    <th className="p-3 text-right">ભાવ (Rate ₹)</th>
                    <th className="p-3 text-center">GST</th>
                    <th className="p-3 text-right">કુલ (Amount ₹)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {invoice.lineItems.map((item, idx) => (
                    <tr key={item.id} className="hover:bg-slate-50/50">
                      <td className="p-3 font-semibold text-slate-400">{idx + 1}</td>
                      <td className="p-3 font-semibold text-slate-900">{formatDescription(item.description, language)}</td>
                      <td className="p-3 text-center font-mono text-slate-500">{item.hsnCode || '-'}</td>
                      <td className="p-3 text-center font-bold text-slate-800">{item.quantity} {item.unit}</td>
                      <td className="p-3 text-right text-slate-700">₹{item.rate.toLocaleString('en-IN')}</td>
                      <td className="p-3 text-center font-medium text-slate-600">{item.gstPercent}%</td>
                      <td className="p-3 text-right font-black text-slate-900">₹{item.amount.toLocaleString('en-IN')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Calculations & Summary */}
          <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
            <div className="text-xs text-slate-500 space-y-1">
              {invoice.notes && <p>નોંધ: {invoice.notes}</p>}
              <div className="flex items-center gap-1.5 text-emerald-700 font-semibold">
                <ShieldCheck className="w-4 h-4" />
                <span>NPCI સર્ટિફાઇડ ડિજિટલ ઇન્વૉઇસ</span>
              </div>
            </div>

            <div className="w-full sm:w-64 space-y-2 text-xs text-right">
              <div className="flex justify-between text-slate-500">
                <span>સબટોટલ (Subtotal):</span>
                <span className="font-semibold text-slate-800">₹{invoice.subtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>GST કર રકમ:</span>
                <span className="font-semibold text-slate-800">₹{invoice.taxAmount.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-sm font-bold text-slate-900 pt-2 border-t border-slate-200">
                <span>કુલ રકમ (Total):</span>
                <span>₹{invoice.totalAmount.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-sm font-black text-emerald-700 pt-1">
                <span>બાકી રકમ (Balance Due):</span>
                <span>₹{invoice.balanceDue.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>

          {/* Custom Brand Footer Note */}
          {brandFooterNote && (
            <div className="pt-4 border-t border-slate-200 text-center">
              <p className="text-xs text-slate-600 whitespace-pre-line leading-relaxed">
                {brandFooterNote}
              </p>
            </div>
          )}
        </div>

        {/* Footer Payment & Settlement Bar */}
        <div className="p-3.5 sm:p-4 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 shrink-0">
          {invoice.balanceDue > 0 ? (
            <>
              {!showSettleInput ? (
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  {onShowQr && (
                    <button
                      onClick={() => onShowQr(invoice.balanceDue, invoice.invoiceNumber, partyDisplayName)}
                      className="flex-1 sm:flex-none py-2 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-colors flex items-center justify-center gap-2 shadow-sm"
                    >
                      <QrCode className="w-4 h-4" />
                      <span>UPI QR બતાવો</span>
                    </button>
                  )}

                  <button
                    onClick={() => setShowSettleInput(true)}
                    className="flex-1 sm:flex-none py-2 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors flex items-center justify-center gap-2 shadow-sm"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>ચુકવણી નોંધો (Record Payment)</span>
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2 w-full">
                  <input
                    type="text"
                    placeholder="12-અંકનો UTR અથવા ચેક નંબર લખો..."
                    value={utr}
                    onChange={e => setUtr(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-mono"
                  />
                  <button
                    onClick={handleConfirmSettle}
                    disabled={!utr.trim()}
                    className="py-2 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold disabled:opacity-50"
                  >
                    સેટલ કરો
                  </button>
                  <button
                    onClick={() => setShowSettleInput(false)}
                    className="py-2 px-3 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600"
                  >
                    રદ
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="flex items-center gap-2 text-emerald-700 text-xs font-bold">
              <CheckCircle2 className="w-4 h-4" />
              <span>આ ઇન્વૉઇસ પૂર્ણપણે ચુકવાઈ ગયેલ છે (Fully Settled)</span>
            </div>
          )}

          <span className="text-[11px] text-slate-400">
            Ref: {invoice.paymentRef || invoice.invoiceNumber}
          </span>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : modalContent;
};
