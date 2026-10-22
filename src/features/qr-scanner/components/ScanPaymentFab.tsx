import React from 'react';
import { QrCode, ScanLine } from 'lucide-react';

interface ScanPaymentFabProps {
  onClick: () => void;
  language: 'gu' | 'hi' | 'en';
}

export const ScanPaymentFab: React.FC<ScanPaymentFabProps> = ({ onClick, language }) => {
  return (
    <div id="tour-qr-fab" className="fixed bottom-20 right-4 sm:right-6 z-40">
      <button
        onClick={onClick}
        aria-label="Scan Payment QR Code"
        className="group relative flex items-center gap-2 sm:gap-2.5 px-4 sm:px-5 py-3 sm:py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-semibold text-xs sm:text-sm shadow-xl hover:shadow-2xl hover:shadow-blue-500/25 transition-all duration-200 border border-blue-400/30"
      >
        <div className="relative">
          <QrCode className="w-4 h-4 sm:w-5 sm:h-5 group-hover:scale-110 transition-transform" />
          <ScanLine className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-300 absolute -top-1 -right-1 animate-pulse" />
        </div>
        <span className="tracking-wide">
          {language === 'gu' ? 'QR સ્કેન' : language === 'hi' ? 'QR स्कैन' : 'Scan Payment'}
        </span>
      </button>
    </div>
  );
};
