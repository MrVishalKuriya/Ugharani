import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { CustomerEntity, DueEntity, UpiValidationResult } from '../../../shared/types';
import { X, ShieldCheck, CheckCircle2, AlertTriangle, ExternalLink, Smartphone, ArrowRight } from 'lucide-react';
import { loc } from '../../../shared/utils/localeStrings';
import { buildUpiAppLinks, launchUpiPaymentApp } from '../../../shared/utils/npciUpiValidator';
import { GPayIcon, PhonePeIcon, PaytmIcon, BhimIcon } from '../../../shared/components/UpiAppIcons';

interface PaymentVerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  validationResult: UpiValidationResult | null;
  customers: CustomerEntity[];
  dues: DueEntity[];
  onConfirmSettlement: (data: {
    customerId: string;
    customerName: string;
    customerPhone: string;
    amount: number;
    dueId?: string;
    utr: string;
    notes: string;
  }) => void;
  language: 'gu' | 'hi' | 'en';
}

export const PaymentVerificationModal: React.FC<PaymentVerificationModalProps> = ({
  isOpen,
  onClose,
  validationResult,
  customers,
  dues,
  onConfirmSettlement,
  language,
}) => {
  const data = validationResult?.parsedData;
  const initialAmount = data?.amount || 0;

  // Attempt to auto-match party
  const [matchedPartyId, setMatchedPartyId] = useState<string>(() => {
    if (!data?.payeeName) return customers[0]?.id || '';
    const cleanPayee = data.payeeName.toLowerCase();
    const found = customers.find(c => c.name.toLowerCase().includes(cleanPayee) || cleanPayee.includes(c.name.toLowerCase()));
    return found ? found.id : (customers[0]?.id || '');
  });

  const [matchedDueId, setMatchedDueId] = useState<string>('');
  const [amountInput, setAmountInput] = useState<string>(initialAmount ? initialAmount.toString() : '');
  const [utrInput, setUtrInput] = useState<string>(() => data?.transactionRef || '');
  const [isSuccess, setIsSuccess] = useState(false);

  // Auto-fill amount, ref and matched party freshly every time a new QR is scanned
  React.useEffect(() => {
    if (!validationResult?.parsedData) return;
    const parsed = validationResult.parsedData;
    setAmountInput(parsed.amount && parsed.amount > 0 ? parsed.amount.toString() : '');
    setUtrInput(parsed.transactionRef || '');
    setMatchedDueId('');
    if (parsed.payeeName) {
      const cleanPayee = parsed.payeeName.toLowerCase();
      const found = customers.find(
        c => c.name.toLowerCase().includes(cleanPayee) || cleanPayee.includes(c.name.toLowerCase())
      );
      if (found) setMatchedPartyId(found.id);
    }
  }, [validationResult, customers]);

  const selectedCustomer = customers.find(c => c.id === matchedPartyId);
  const pendingDuesForParty = dues.filter(d => d.customerId === matchedPartyId && d.status !== 'paid');
  const parsedAmountForLink = parseFloat(amountInput) || initialAmount || undefined;
  const upiAppLinks = validationResult?.isValid
    ? buildUpiAppLinks(validationResult.rawQrString, parsedAmountForLink)
    : null;

  const handleConfirm = () => {
    const numAmount = parseFloat(amountInput) || initialAmount || 0;
    if (numAmount <= 0 || !selectedCustomer) return;

    // Trigger confetti celebration
    try {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#1A73E8', '#1E8E3E', '#F9AB00', '#D93025'],
      });
    } catch {
      // ignore
    }

    onConfirmSettlement({
      customerId: selectedCustomer.id,
      customerName: selectedCustomer.name,
      customerPhone: selectedCustomer.whatsappNumber,
      amount: numAmount,
      dueId: matchedDueId || undefined,
      utr: utrInput,
      notes: data?.transactionNote || 'Scanned UPI QR Payment settlement',
    });

    setIsSuccess(true);
    setTimeout(() => {
      setIsSuccess(false);
      onClose();
    }, 1600);
  };

  // Close on Escape key
  React.useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !validationResult) return null;

  return (
    <div
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[90] bg-white flex flex-col"
    >
      <div className="bg-white w-full h-[100dvh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-lg">
                {loc(language, 'UPI ચુકવણી ચકાસણી', 'UPI भुगतान सत्यापन', 'Verify Scanned UPI Payment')}
              </h3>
              <p className="text-xs text-slate-500">
                {validationResult.isValid
                  ? loc(language, 'NPCI પ્રમાણિત સુરક્ષિત QR કોડ', 'NPCI प्रमाणित सुरक्षित QR कोड', 'NPCI Certified Authentic QR')
                  : loc(language, 'QR ફોર્મેટ ચેતવણી', 'QR प्रारूप चेतावनी', 'QR Format Warning')}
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

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-4">
          {/* NPCI Verified Card */}
          <div
            className={`p-4 rounded-2xl border ${
              validationResult.isValid
                ? 'bg-emerald-50/40 border-emerald-200'
                : 'bg-amber-50/40 border-amber-200'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-600 uppercase tracking-wider">
                {loc(language, 'સ્કેન કરેલ વિગત', 'स्कैन किया विवरण', 'Scanned Payload')}
              </span>
              <span
                className={`inline-flex items-center gap-1 text-xs px-2.5 py-0.5 rounded-full font-semibold ${
                  validationResult.isValid
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                {validationResult.isValid ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    NPCI Verified
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                    Unverified
                  </>
                )}
              </span>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
              <div>
                <span className="text-xs text-slate-400 block">Payee VPA:</span>
                <span className="font-mono font-semibold text-slate-800 break-all">
                  {data?.payeeVpa || 'N/A'}
                </span>
              </div>
              <div>
                <span className="text-xs text-slate-400 block">Payee Name:</span>
                <span className="font-semibold text-slate-800">
                  {data?.payeeName || 'Unknown'}
                </span>
              </div>
              <div>
                <span className="text-xs text-slate-400 block">
                  {loc(language, 'સ્કેન કરેલ રકમ:', 'स्कैन की गई राशि:', 'Scanned Amount:')}
                </span>
                <span className="font-bold text-emerald-700 text-lg">
                  {data?.amount ? `₹${data.amount.toLocaleString('en-IN')}` : loc(language, 'ચલ રકમ', 'परिवर्तनीय राशि', 'Variable Amount')}
                </span>
              </div>
              <div>
                <span className="text-xs text-slate-400 block">
                  {loc(language, 'સંદર્ભ / નોંધ:', 'संदर्भ / नोट:', 'Ref / Note:')}
                </span>
                <span className="text-slate-700 text-xs truncate block">
                  {data?.transactionNote || data?.transactionRef || 'N/A'}
                </span>
              </div>
            </div>
          </div>

          {/* Direct UPI App Launcher (Fallback + Choose Any App) */}
          {upiAppLinks && (
            <div className="p-3.5 rounded-2xl bg-blue-50/70 border border-blue-200 space-y-2.5">
              <button
                type="button"
                onClick={() => launchUpiPaymentApp(upiAppLinks.any)}
                className="w-full py-3 px-4 rounded-xl bg-[#1155CC] hover:bg-[#0E46AA] text-white font-bold text-sm shadow-sm transition-colors flex items-center justify-center gap-2"
              >
                <Smartphone className="w-4 h-4" />
                <span>
                  {loc(
                    language,
                    'પેમેન્ટ એપ ખોલો (GPay / PhonePe / Paytm)',
                    'पेमेंट ऐप खोलें (GPay / PhonePe / Paytm)',
                    'Open Payment App (GPay / PhonePe / Paytm)'
                  )}
                </span>
                <ExternalLink className="w-4 h-4 opacity-90" />
              </button>

              <div className="text-[10px] font-semibold text-blue-700/80 text-center uppercase tracking-wider">
                {loc(language, 'અથવા સીધી એપ પસંદ કરો', 'या सीधे ऐप चुनें', 'Or choose app directly')}
              </div>

              <div className="grid grid-cols-4 gap-2">
                <a
                  href={upiAppLinks.gpay}
                  className="py-2.5 px-1 rounded-xl bg-white hover:bg-blue-50/50 hover:border-blue-400 active:scale-[0.98] border border-blue-200/80 text-slate-800 text-[11px] font-bold flex flex-col items-center justify-center gap-1 shadow-2xs transition-all"
                >
                  <GPayIcon className="w-6 h-6" />
                  <span>GPay</span>
                </a>
                <a
                  href={upiAppLinks.phonepe}
                  className="py-2.5 px-1 rounded-xl bg-white hover:bg-purple-50/50 hover:border-purple-300 active:scale-[0.98] border border-blue-200/80 text-slate-800 text-[11px] font-bold flex flex-col items-center justify-center gap-1 shadow-2xs transition-all"
                >
                  <PhonePeIcon className="w-6 h-6" />
                  <span>PhonePe</span>
                </a>
                <a
                  href={upiAppLinks.paytm}
                  className="py-2.5 px-1 rounded-xl bg-white hover:bg-sky-50/50 hover:border-sky-300 active:scale-[0.98] border border-blue-200/80 text-slate-800 text-[11px] font-bold flex flex-col items-center justify-center gap-1 shadow-2xs transition-all"
                >
                  <PaytmIcon className="w-6 h-6" />
                  <span>Paytm</span>
                </a>
                <a
                  href={upiAppLinks.bhim}
                  className="py-2.5 px-1 rounded-xl bg-white hover:bg-orange-50/50 hover:border-orange-300 active:scale-[0.98] border border-blue-200/80 text-slate-800 text-[11px] font-bold flex flex-col items-center justify-center gap-1 shadow-2xs transition-all"
                >
                  <BhimIcon className="w-6 h-6" />
                  <span>BHIM</span>
                </a>
              </div>
            </div>
          )}

          {/* Party Match Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              {loc(language, 'ખાતાવહી ગ્રાહક સાથે જોડો', 'खाताबही ग्राहक से जोड़ें', 'Link to Ledger Party')}
            </label>
            <select
              value={matchedPartyId}
              onChange={e => {
                setMatchedPartyId(e.target.value);
                setMatchedDueId('');
              }}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-medium text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {customers.map(c => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.whatsappNumber})
                </option>
              ))}
            </select>
          </div>

          {/* Link to specific Due if available */}
          {pendingDuesForParty.length > 0 && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                {loc(language, 'બાકી હિસાબ સાથે મેળવો (વૈકલ્પિક)', 'बकाया हिसाब से लिंक करें (वैकल्पिक)', 'Apply to Pending Due (Optional)')}
              </label>
              <select
                value={matchedDueId}
                onChange={e => {
                  const val = e.target.value;
                  setMatchedDueId(val);
                  const selectedDue = pendingDuesForParty.find(d => d.id === val);
                  if (selectedDue) {
                    setAmountInput(selectedDue.amountInRupees.toString());
                  }
                }}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">
                  -- {loc(language, 'સામાન્ય જમા / નવો હિસાબ', 'सामान्य जमा / नया हिसाब', 'Direct Credit (No specific due)')} --
                </option>
                {pendingDuesForParty.map(d => (
                  <option key={d.id} value={d.id}>
                    ₹{d.amountInRupees.toLocaleString('en-IN')} - {d.description || 'Due'} (Due: {d.dueDate})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Amount and UTR Inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                {loc(language, 'ચુકવણી રકમ (₹)', 'भुगतान राशि (₹)', 'Credit Amount (₹)')}
              </label>
              <input
                type="number"
                value={amountInput}
                onChange={e => setAmountInput(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                {loc(language, 'બેંક UTR / સંદર્ભ', 'बैंक UTR / संदर्भ', 'Bank UTR / Ref')}
              </label>
              <input
                type="text"
                value={utrInput}
                onChange={e => setUtrInput(e.target.value)}
                placeholder={loc(
                  language,
                  'પેમેન્ટ પછી 12-digit UTR નાખો',
                  'पेमेंट के बाद 12-digit UTR डालें',
                  'Enter 12-digit UTR after paying'
                )}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl font-mono text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Settlement CTA Button */}
          <div className="pt-3">
            {isSuccess ? (
              <div className="w-full py-3 bg-emerald-600 text-white rounded-2xl font-bold text-center flex items-center justify-center gap-2 animate-bounce">
                <CheckCircle2 className="w-5 h-5" />
                <span>
                  {loc(language, 'ખાતામાં સફળતાપૂર્વક જમા થયું!', 'खाते में सफलतापूर्वक जमा हुआ!', 'Ledger Credited Successfully!')}
                </span>
              </div>
            ) : (
              <button
                onClick={handleConfirm}
                className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-bold text-sm shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-5 h-5" />
                <span>
                  {loc(
                    language,
                    '1-ક્લિક ખાતામાં જમા કરો (Instant Credit)',
                    '1-क्लिक खाते में जमा करें (Instant Credit)',
                    '1-Tap Credit & Settle Ledger'
                  )}
                </span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
