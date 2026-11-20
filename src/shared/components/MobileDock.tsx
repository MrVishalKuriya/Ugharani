import React from 'react';
import { Users, FileText, ShieldCheck, BarChart3, Settings, Receipt, QrCode, ScanLine } from 'lucide-react';
import { MainTabType } from './BottomTabBar';
import { loc } from '../utils/localeStrings';

interface MobileDockProps {
  activeTab: MainTabType;
  onTabChange: (tab: MainTabType) => void;
  language: 'gu' | 'hi' | 'en';
  onOpenQrScanner: () => void;
}

/**
 * MobileDock
 * ReactBits Dock-inspired navigation for Android and mobile screens (< 1024px).
 * Houses 6 primary workspace tabs split symmetrically around an elevated Center Scan QR Hero button.
 */
export const MobileDock: React.FC<MobileDockProps> = ({
  activeTab,
  onTabChange,
  language,
  onOpenQrScanner,
}) => {
  const leftTabs: {
    id: MainTabType;
    icon: React.ElementType;
    labelGu: string;
    labelHi: string;
    labelEn: string;
  }[] = [
    { id: 'dues', icon: FileText, labelGu: 'હિસાબ', labelHi: 'हिसाब', labelEn: 'Dues' },
    { id: 'customers', icon: Users, labelGu: 'પાર્ટી', labelHi: 'પાર્ટી', labelEn: 'Parties' },
    { id: 'invoices', icon: Receipt, labelGu: 'બિલ', labelHi: 'બિલિંગ', labelEn: 'Invoices' },
  ];

  const rightTabs: {
    id: MainTabType;
    icon: React.ElementType;
    labelGu: string;
    labelHi: string;
    labelEn: string;
  }[] = [
    { id: 'check_payment', icon: ShieldCheck, labelGu: 'તપાસો', labelHi: 'સત્યાપન', labelEn: 'Verify' },
    { id: 'billing', icon: BarChart3, labelGu: 'રિપોર્ટ', labelHi: 'રિપોર્ટ', labelEn: 'Reports' },
    { id: 'settings', icon: Settings, labelGu: 'સેટિંગ્સ', labelHi: 'સેટિંગ્સ', labelEn: 'Settings' },
  ];

  const renderTab = (tab: {
    id: MainTabType;
    icon: React.ElementType;
    labelGu: string;
    labelHi: string;
    labelEn: string;
  }) => {
    const isActive = activeTab === tab.id;
    const Icon = tab.icon;
    const label = language === 'gu' ? tab.labelGu : language === 'hi' ? tab.labelHi : tab.labelEn;

    return (
      <button
        key={tab.id}
        onClick={() => onTabChange(tab.id)}
        className="flex-1 min-h-[44px] flex flex-col items-center justify-center relative group active:scale-90 transition-transform focus:outline-none"
        aria-label={label}
      >
        <div
          className={`flex items-center justify-center px-2 sm:px-2.5 py-1 rounded-xl transition-all duration-300 ${
            isActive
              ? 'bg-blue-600 text-white shadow-md shadow-blue-500/30 scale-105'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Icon className={`w-4 h-4 ${isActive ? 'stroke-[2.5]' : 'stroke-[1.8]'}`} />
        </div>
        <span
          className={`text-[8.5px] sm:text-[9px] mt-0.5 tracking-tight leading-none text-center truncate max-w-full font-medium transition-colors ${
            isActive ? 'text-blue-700 font-bold' : 'text-slate-500'
          }`}
        >
          {label}
        </span>
      </button>
    );
  };

  return (
    <nav className="lg:hidden fixed bottom-3 inset-x-2 sm:inset-x-3 z-30 pointer-events-auto">
      <div className="max-w-md mx-auto bg-white/75 backdrop-blur-2xl border border-white/60 shadow-[0_12px_40px_rgba(0,0,0,0.12)] rounded-3xl px-1.5 sm:px-2 py-1.5 flex items-center justify-between relative">
        {/* Left 3 tabs */}
        <div className="flex-1 flex items-center justify-around">
          {leftTabs.map(renderTab)}
        </div>

        {/* Center: Elevated QR Scanner Hero Button (Classy Solid Royal Blue, No Gradient) */}
        <div className="shrink-0 px-1 -mt-5 flex flex-col items-center">
          <button
            onClick={onOpenQrScanner}
            title={loc(language, 'QR સ્કેન કરો', 'QR स्कैन करें', 'Scan Payment QR')}
            className="group relative w-12 h-12 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-600/35 flex items-center justify-center border-2 border-white active:scale-90 hover:scale-105 transition-all duration-200"
            aria-label="Scan Payment QR Code"
          >
            <QrCode className="w-5 h-5 text-white group-hover:scale-110 transition-transform" />
            <ScanLine className="w-3.5 h-3.5 text-emerald-300 absolute -top-0.5 -right-0.5 animate-pulse" />
          </button>
          <span className="text-[8.5px] sm:text-[9px] font-bold text-blue-700 mt-1 tracking-tight leading-none">
            {loc(language, 'QR સ્કેન', 'QR स्कैन', 'Scan QR')}
          </span>
        </div>

        {/* Right 3 tabs */}
        <div className="flex-1 flex items-center justify-around">
          {rightTabs.map(renderTab)}
        </div>
      </div>
    </nav>
  );
};
