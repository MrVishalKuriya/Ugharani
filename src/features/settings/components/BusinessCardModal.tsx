import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { UserAccount } from '../../../shared/types';
import { AppLanguage, loc } from '../../../shared/utils/localeStrings';
import {
  ArrowLeft,
  Phone,
  QrCode,
  MapPin,
  Building2,
  Copy,
  Check,
  MessageCircle,
  Printer,
  ShieldCheck,
  RotateCw,
  Pencil,
} from 'lucide-react';

interface BusinessCardModalProps {
  isOpen: boolean;
  merchant: UserAccount;
  language: AppLanguage;
  onClose: () => void;
}

export const BusinessCardModal: React.FC<BusinessCardModalProps> = ({
  isOpen,
  merchant,
  language,
  onClose,
}) => {
  const [theme, setTheme] = useState<'blue' | 'navy'>('navy');
  const [copied, setCopied] = useState(false);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editShopName, setEditShopName] = useState(merchant.businessName || merchant.displayName || '');
  const [editUpi, setEditUpi] = useState(merchant.upiVpa || merchant.upiId || '');

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const shopName = merchant.businessName || merchant.displayName || 'My Shop';
  const ownerName = merchant.displayName || '';
  const phone = merchant.phoneNumber || '';
  const upi = merchant.upiVpa || merchant.upiId || '';
  const address = [merchant.address, merchant.city].filter(Boolean).join(', ');
  const initials = shopName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0])
    .join('')
    .toUpperCase() || 'BK';

  const cardText = [
    `*${shopName}*`,
    ownerName ? `${loc(language, 'માલિક:', 'मालिक:', 'Owner:')} ${ownerName}` : '',
    phone ? `${loc(language, 'મોબાઇલ:', 'मोबाइल:', 'Phone:')} ${phone}` : '',
    upi ? `UPI ID: ${upi}` : '',
    merchant.gstin ? `GSTIN: ${merchant.gstin}` : '',
    address ? `${loc(language, 'સરનામું:', 'पता:', 'Address:')} ${address}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const handleCopy = () => {
    navigator.clipboard.writeText(cardText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShareWhatsApp = () => {
    const url = `https://wa.me/?text=${encodeURIComponent(cardText)}`;
    window.open(url, '_blank');
  };

  const modalContent = (
    <div
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[60] bg-[#F3F5F9] flex flex-col"
    >
      <div className="w-full h-[100dvh] bg-[#F3F5F9] flex flex-col overflow-hidden">
        {/* Top Khatabook Header */}
        <header className="bg-[#1155CC] text-white px-2 sm:px-3.5 h-14 flex items-center justify-between gap-2 shrink-0 print:hidden">
          <div className="flex items-center gap-2 min-w-0">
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
                {loc(language, 'ડિજિટલ બિઝનેસ કાર્ડ', 'डिजिटल बिज़नेस कार्ड', 'Digital Business Card')}
              </h3>
              <p className="text-[11px] text-blue-100 truncate">
                {loc(language, 'ગ્રાહકો સાથે શેર કરો', 'ग्राहकों के साथ शेयर करें', 'Share with customers & suppliers')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setIsEditing(prev => !prev)}
              className="px-2.5 py-1 rounded-md text-[11px] font-bold bg-white/15 text-white hover:bg-white/25 inline-flex items-center gap-1 transition-colors"
            >
              <Pencil className="w-3 h-3" />
              <span>{isEditing ? 'Done' : 'Edit'}</span>
            </button>
            <button
              type="button"
              onClick={() => setIsFlipped(prev => !prev)}
              className="px-2.5 py-1 rounded-md text-[11px] font-bold bg-emerald-500 text-slate-950 hover:bg-emerald-400 inline-flex items-center gap-1 transition-colors"
            >
              <RotateCw className={`w-3 h-3 transition-transform duration-300 ${isFlipped ? 'rotate-180' : ''}`} />
              <span>Flip</span>
            </button>
            <button
              type="button"
              onClick={() => setTheme('blue')}
              className={`px-2 py-1 rounded-md text-[11px] font-bold transition-colors ${
                theme === 'blue' ? 'bg-white text-[#1155CC]' : 'bg-white/15 text-white'
              }`}
            >
              Blue
            </button>
            <button
              type="button"
              onClick={() => setTheme('navy')}
              className={`px-2 py-1 rounded-md text-[11px] font-bold transition-colors ${
                theme === 'navy' ? 'bg-white text-slate-900' : 'bg-white/15 text-white'
              }`}
            >
              Classic
            </button>
          </div>
        </header>

        {/* Visiting Card Preview Canvas — Supabase Studio Dark */}
        <div className="flex-1 overflow-y-auto bg-[#0d0e10] text-white p-4 sm:p-6">
          <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
            {/* Left Step Rail */}
            <div className="md:col-span-4 space-y-2 border-b md:border-b-0 md:border-r border-white/10 pb-4 md:pb-0 md:pr-5">
              <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-400 mb-3">Card Studio</p>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold flex items-center justify-between transition-colors ${
                  !isEditing ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                <span>01 · Review &amp; Share</span>
                <span className="text-[10px] text-emerald-400">●</span>
              </button>
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold flex items-center justify-between transition-colors ${
                  isEditing ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                <span>02 · Edit Details</span>
                <Pencil className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => setIsFlipped(prev => !prev)}
                className="w-full text-left px-3 py-2 rounded-lg text-xs font-semibold flex items-center justify-between text-slate-400 hover:text-white transition-colors"
              >
                <span>03 · Flip Card (QR)</span>
                <RotateCw className="w-3 h-3" />
              </button>
            </div>

            {/* Right: Live Card & Controls */}
            <div className="md:col-span-8 space-y-4">
              {isEditing && (
                <div className="bg-white/5 rounded-xl border border-white/10 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-white uppercase tracking-wider">
                      {loc(language, 'કાર્ડ એડિટ કરો', 'कार्ड एडिट करें', 'Customize Card')}
                    </span>
                    <span className="text-[11px] font-bold text-emerald-400">● Live Preview</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={editShopName}
                      onChange={e => setEditShopName(e.target.value)}
                      placeholder={loc(language, 'દુકાનનું નામ', 'दुकान का नाम', 'Business Name')}
                      className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-white/20 text-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                    <input
                      type="text"
                      value={editUpi}
                      onChange={e => setEditUpi(e.target.value)}
                      placeholder="UPI ID (e.g. name@okaxis)"
                      className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-white/20 text-white text-xs font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>
              )}
          <div
            className={`rounded-xl border overflow-hidden transition-all duration-200 ${
              theme === 'blue'
                ? 'bg-[#1155CC] text-white border-blue-800 shadow-lg'
                : 'bg-[#121212] text-white border-emerald-500/40 shadow-[0_12px_36px_-8px_rgba(16,185,129,0.28)]'
            }`}
          >
            {/* Card Header Band */}
            <div className="p-5 pb-4 flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-white/75 mb-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
                  <span>{loc(language, 'વેપારી વિઝિટિંગ કાર્ડ', 'व्यापारी विज़िटिंग कार्ड', 'Verified Business Card')}</span>
                </div>
                <h2 className="text-xl font-extrabold leading-tight tracking-tight break-words">
                  {shopName}
                </h2>
                {ownerName && ownerName !== shopName && (
                  <p className="text-xs font-semibold text-white/85 mt-1">{ownerName}</p>
                )}
              </div>

              <div className="w-12 h-12 rounded-md bg-white text-[#1155CC] font-black text-base flex items-center justify-center shrink-0 shadow-xs">
                {initials}
              </div>
            </div>

            {/* Contact & Payment Details Band */}
            <div className="bg-white text-slate-900 px-5 py-4 space-y-2.5 border-t border-slate-200">
              {phone && (
                <div className="flex items-center gap-2.5 text-xs">
                  <Phone className="w-4 h-4 text-[#1155CC] shrink-0" />
                  <span className="font-extrabold text-slate-900 tabular-nums text-sm">{phone}</span>
                </div>
              )}

              {upi && (
                <div className="flex items-center gap-2.5 text-xs">
                  <QrCode className="w-4 h-4 text-emerald-700 shrink-0" />
                  <div className="min-w-0">
                    <span className="text-[10px] font-bold uppercase text-slate-400 block leading-none">
                      UPI Payment ID
                    </span>
                    <span className="font-mono font-bold text-slate-800 break-all">{upi}</span>
                  </div>
                </div>
              )}

              {merchant.gstin && (
                <div className="flex items-center gap-2.5 text-xs">
                  <Building2 className="w-4 h-4 text-slate-500 shrink-0" />
                  <span className="font-mono font-semibold text-slate-700">
                    GSTIN: {merchant.gstin}
                  </span>
                </div>
              )}

              {address && (
                <div className="flex items-start gap-2.5 text-xs">
                  <MapPin className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                  <span className="text-slate-600 leading-snug">{address}</span>
                </div>
              )}

              {!phone && !upi && !address && (
                <p className="text-xs text-slate-500">
                  {loc(
                    language,
                    'સેટિંગ્સમાં તમારો મોબાઇલ નંબર અને UPI ID ઉમેરો.',
                    'सेटिंग्स में अपना मोबाइल नंबर और UPI ID जोड़ें।',
                    'Add your Mobile Number and UPI ID in Settings to complete your card.'
                  )}
                </p>
              )}
            </div>
          </div>

          {/* Share & Action Buttons */}
          <div className="bg-white rounded-md border border-slate-200 p-3.5 space-y-2.5 print:hidden">
            <button
              type="button"
              onClick={handleShareWhatsApp}
              className="w-full min-h-[46px] px-4 rounded-md bg-[#15803D] hover:bg-emerald-700 text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 transition-colors shadow-xs"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{loc(language, 'WhatsApp પર કાર્ડ શેર કરો', 'WhatsApp पर कार्ड शेयर करें', 'Share Card on WhatsApp')}</span>
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="min-h-[42px] px-3 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4 text-slate-500" />}
                <span>
                  {copied
                    ? loc(language, 'કોપી થયું!', 'कॉपी हुआ!', 'Copied!')
                    : loc(language, 'વિગત કોપી કરો', 'विवरण कॉपी करें', 'Copy Text')}
                </span>
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="min-h-[42px] px-3 rounded-md border border-blue-200 bg-blue-50 hover:bg-blue-100 text-[#1155CC] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
              >
                <Printer className="w-4 h-4" />
                <span>{loc(language, 'પ્રિન્ટ / PDF', 'प्रिंट / PDF', 'Print / PDF')}</span>
              </button>
            </div>
          </div>
          </div>
          </div>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : modalContent;
};
