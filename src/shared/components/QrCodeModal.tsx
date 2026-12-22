import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { BrowserQRCodeSvgWriter } from '@zxing/library';
import { X, Copy, Check, MessageCircle, ShieldCheck, Smartphone, ExternalLink, AlertTriangle } from 'lucide-react';
import { DueEntity, UserAccount } from '../types';
import { buildUpiUri, buildUpiAppLinks, launchUpiPaymentApp } from '../utils/npciUpiValidator';
import { loc } from '../utils/localeStrings';
import { GPayIcon, PhonePeIcon, PaytmIcon, BhimIcon } from './UpiAppIcons';

interface QrCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  due?: DueEntity | null;
  merchant: UserAccount;
  language: 'gu' | 'hi' | 'en';
}

export const QrCodeModal: React.FC<QrCodeModalProps> = ({
  isOpen,
  onClose,
  due,
  merchant,
  language,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [copied, setCopied] = useState(false);

  const amount = due ? due.amountInRupees : 0;
  const note = due ? (due.description || `Ugharani bill ref ${due.transactionRef}`) : 'Ledger Payment';

  const resolvedVpa = (merchant.upiVpa || merchant.upiId || '').trim();
  const displayVpa = resolvedVpa || 'merchant@okaxis';
  const isPlaceholderVpa =
    !resolvedVpa ||
    resolvedVpa.toLowerCase() === 'merchant@okaxis';

  const upiPayload = buildUpiUri({
    payeeVpa: displayVpa,
    payeeName: merchant.businessName || merchant.displayName,
    amount: amount > 0 ? amount : 0,
    transactionNote: note,
    transactionRef: due ? due.transactionRef : 'UGHR' + Date.now().toString().slice(-6),
  });
  const upiAppLinks = buildUpiAppLinks(upiPayload, amount > 0 ? amount : undefined);

  useEffect(() => {
    if (!isOpen || !containerRef.current) return;

    try {
      const writer = new BrowserQRCodeSvgWriter();
      const qrSize = 240;
      const svgElement = writer.write(upiPayload, qrSize, qrSize);
      svgElement.setAttribute('shape-rendering', 'crispEdges');
      svgElement.style.backgroundColor = '#ffffff';
      svgElement.setAttribute('class', 'w-full h-full block bg-white');
      containerRef.current.innerHTML = '';
      containerRef.current.appendChild(svgElement);

      // Compute tight bounding box of the actual QR modules so the quiet zone
      // is mathematically symmetric on all 4 sides and zero edges ever clip.
      try {
        const bbox = svgElement.getBBox();
        if (bbox.width > 0 && bbox.height > 0) {
          const pad = Math.max(bbox.width, bbox.height) * 0.08;
          svgElement.setAttribute(
            'viewBox',
            `${bbox.x - pad} ${bbox.y - pad} ${bbox.width + pad * 2} ${bbox.height + pad * 2}`
          );
        } else {
          svgElement.setAttribute('viewBox', `0 0 ${qrSize} ${qrSize}`);
        }
      } catch {
        svgElement.setAttribute('viewBox', `0 0 ${qrSize} ${qrSize}`);
      }
      svgElement.setAttribute('preserveAspectRatio', 'xMidYMid meet');
      svgElement.removeAttribute('width');
      svgElement.removeAttribute('height');
    } catch (e) {
      console.error('Failed to generate QR code SVG', e);
    }
  }, [isOpen, upiPayload]);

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

  const handleCopy = () => {
    navigator.clipboard.writeText(upiPayload);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleWhatsAppShare = () => {
    const cleanPhone = due?.customerPhone.replace(/[^0-9]/g, '') || '';
    const text = encodeURIComponent(
      `નમસ્તે ${due?.customerName || 'ગ્રાહક'}, ઉઘરાણી ચુકવણી લિંક: ₹${amount.toLocaleString(
        'en-IN'
      )}\n\nUPI પેમેન્ટ કરવા માટે અહીં ક્લિક કરો:\n${upiPayload}`
    );
    window.open(`https://wa.me/${cleanPhone}?text=${text}`, '_blank');
  };

  const modalContent = (
    <div
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn"
    >
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-sm max-h-[92dvh] overflow-hidden flex flex-col text-center">
        {/* Top Header */}
        <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between bg-slate-50 shrink-0">
          <div className="flex items-center gap-2 text-left">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <h3 className="font-bold text-slate-900 text-sm">
              {loc(language, 'NPCI UPI QR કોડ', 'NPCI UPI QR कोड', 'NPCI UPI QR Code')}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-5 flex flex-col items-center overflow-y-auto">
          {/* Amount Badge */}
          {amount > 0 && (
            <div className="mb-3">
              <span className="text-xs text-slate-400 block font-medium">
                {loc(language, 'ચુકવવા પાત્ર રકમ', 'भुगतान राशि', 'Payable Amount')}
              </span>
              <span className="text-2xl font-black text-slate-900">
                ₹{amount.toLocaleString('en-IN')}
              </span>
            </div>
          )}

          {/* Warn if merchant UPI ID is missing or still auto-generated default */}
          {isPlaceholderVpa && (
            <div className="w-full mb-3 p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-semibold flex items-start gap-2 text-left">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>
                {loc(
                  language,
                  'આ તમારું ડિફોલ્ટ UPI ID છે. પૈસા સીધા તમારા ખાતામાં મેળવવા Settings → Profile માં તમારું સાચું UPI ID સેવ કરો.',
                  'यह आपका डिफ़ॉल्ट UPI ID है। सीधे अपने खाते में पैसे पाने के लिए Settings → Profile में अपना असली UPI ID सेव करें।',
                  'This is a default UPI ID. Please save your real UPI ID in Settings → Profile to receive payments directly.'
                )}
              </span>
            </div>
          )}

          {/* QR Code Container with crisp symmetric white quiet zone */}
          <div className="p-2.5 bg-white rounded-2xl border-2 border-slate-200 shadow-inner flex items-center justify-center w-52 h-52 sm:w-60 sm:h-60 shrink-0">
            <div ref={containerRef} className="w-full h-full flex items-center justify-center bg-white" />
          </div>

          {/* Merchant VPA details */}
          <div className="mt-4 text-xs">
            <div className="font-bold text-slate-800 text-sm">
              {merchant.businessName || merchant.displayName}
            </div>
            <div className="font-mono text-slate-500 mt-0.5">
              {displayVpa}
            </div>
            {due && (
              <div className="text-[11px] text-slate-400 mt-1 max-w-xs truncate">
                {loc(language, 'ગ્રાહક: ', 'ग्राहक: ', 'Party: ')}
                {due.customerName} ({due.description || loc(language, 'ખાતાવહી', 'बहीखाता', 'Ledger')})
              </div>
            )}
          </div>

          {/* Direct UPI App Pay CTA (GPay / PhonePe / Paytm / BHIM / Any) */}
          {upiAppLinks && (
            <div className="w-full mt-4 space-y-2">
              <button
                type="button"
                onClick={() => launchUpiPaymentApp(upiAppLinks.any)}
                className="w-full py-2.5 px-3 rounded-xl bg-[#1155CC] hover:bg-[#0E46AA] text-white text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition-colors"
              >
                <Smartphone className="w-4 h-4" />
                <span>
                  {loc(
                    language,
                    'UPI એપમાં પેમેન્ટ કરો',
                    'UPI ऐप में पेमेंट करें',
                    'Pay in UPI App'
                  )}
                </span>
                <ExternalLink className="w-3.5 h-3.5 opacity-90" />
              </button>
              <div className="grid grid-cols-4 gap-1.5">
                <a
                  href={upiAppLinks.gpay}
                  className="py-2 px-1 rounded-xl bg-slate-50 hover:bg-blue-50/60 hover:border-blue-300 active:scale-[0.98] border border-slate-200 text-slate-700 text-[10px] font-bold flex flex-col items-center justify-center gap-1 transition-all"
                >
                  <GPayIcon className="w-5 h-5" />
                  <span>GPay</span>
                </a>
                <a
                  href={upiAppLinks.phonepe}
                  className="py-2 px-1 rounded-xl bg-slate-50 hover:bg-purple-50/60 hover:border-purple-300 active:scale-[0.98] border border-slate-200 text-slate-700 text-[10px] font-bold flex flex-col items-center justify-center gap-1 transition-all"
                >
                  <PhonePeIcon className="w-5 h-5" />
                  <span>PhonePe</span>
                </a>
                <a
                  href={upiAppLinks.paytm}
                  className="py-2 px-1 rounded-xl bg-slate-50 hover:bg-sky-50/60 hover:border-sky-300 active:scale-[0.98] border border-slate-200 text-slate-700 text-[10px] font-bold flex flex-col items-center justify-center gap-1 transition-all"
                >
                  <PaytmIcon className="w-5 h-5" />
                  <span>Paytm</span>
                </a>
                <a
                  href={upiAppLinks.bhim}
                  className="py-2 px-1 rounded-xl bg-slate-50 hover:bg-orange-50/60 hover:border-orange-300 active:scale-[0.98] border border-slate-200 text-slate-700 text-[10px] font-bold flex flex-col items-center justify-center gap-1 transition-all"
                >
                  <BhimIcon className="w-5 h-5" />
                  <span>BHIM</span>
                </a>
              </div>
            </div>
          )}

          {/* Action buttons */}
          <div className="w-full grid grid-cols-2 gap-2 mt-3">
            <button
              onClick={handleCopy}
              className="py-2.5 px-3 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              <span>
                {copied
                  ? loc(language, 'લિંક કોપી થઈ', 'लिंक कॉपी हो गया', 'Link Copied')
                  : loc(language, 'લિંક કોપી કરો', 'लिंक कॉपी करें', 'Copy Link')}
              </span>
            </button>

            <button
              onClick={handleWhatsAppShare}
              className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-sm transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{loc(language, 'WhatsApp શેર', 'WhatsApp शेयर', 'WhatsApp Share')}</span>
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="p-2.5 bg-slate-50 border-t border-slate-100 flex items-center justify-center gap-1.5 text-[11px] text-slate-400 shrink-0">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>BHIM UPI • Google Pay, PhonePe, Paytm Compatible</span>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : modalContent;
};
