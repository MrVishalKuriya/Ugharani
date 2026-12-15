import React from 'react';
import { QrCode } from 'lucide-react';
import { MagneticButton } from '../../../shared/components/motion';

interface ScanPaymentFabProps {
  onClick: () => void;
  language: 'gu' | 'hi' | 'en';
}

/**
 * Android / Mobile thumb-zone floating QR Scan CTA.
 * Hidden on desktop (lg+) where Scan Payment QR is directly anchored in DesktopSidebar.
 */
export const ScanPaymentFab: React.FC<ScanPaymentFabProps> = ({ onClick, language }) => {
  return (
    <div id="tour-qr-fab" className="lg:hidden fixed bottom-[82px] right-3.5 sm:right-5 z-30">
      <MagneticButton
        type="button"
        onClick={onClick}
        aria-label="Scan Payment QR Code"
        className="group flex items-center gap-2 px-4 h-12 rounded-none bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold text-xs sm:text-sm shadow-lg shadow-blue-700/25 border border-blue-400/30"
      >
        <QrCode className="w-4 h-4 sm:w-5 sm:h-5 group-hover:scale-105 transition-transform" />
        <span className="tracking-tight whitespace-nowrap">
          {language === 'gu' ? 'QR સ્કેન' : language === 'hi' ? 'QR स्कैन' : 'Scan QR'}
        </span>
      </MagneticButton>
    </div>
  );
};
