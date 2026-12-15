import React from 'react';
import { Users, FileText, BarChart3, Settings, Receipt, QrCode, BookOpen } from 'lucide-react';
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
 * Khatabook-inspired crisp bottom navigation bar for Android & mobile (< 1024px)
 * with Daily Cashbook (Aavak/Javak) and centered Scan QR action.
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
    { id: 'cashbook', icon: BookOpen, labelGu: 'રોજમેળ', labelHi: 'कैशबुक', labelEn: 'Cashbook' },
    { id: 'customers', icon: Users, labelGu: 'પાર્ટી', labelHi: 'पार्टी', labelEn: 'Parties' },
  ];

  const rightTabs: {
    id: MainTabType;
    icon: React.ElementType;
    labelGu: string;
    labelHi: string;
    labelEn: string;
  }[] = [
    { id: 'invoices', icon: Receipt, labelGu: 'બિલ', labelHi: 'बिल', labelEn: 'Bills' },
    { id: 'billing', icon: BarChart3, labelGu: 'રિપોર્ટ', labelHi: 'रिपोर्ट', labelEn: 'Reports' },
    { id: 'settings', icon: Settings, labelGu: 'સેટિંગ્સ', labelHi: 'सेटिंग्स', labelEn: 'Settings' },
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
        type="button"
        onClick={() => onTabChange(tab.id)}
        className="flex-1 min-h-[46px] flex flex-col items-center justify-center relative group active:scale-95 transition-transform focus:outline-none"
        aria-label={label}
      >
        <div
          className={`flex items-center justify-center px-2 py-1 rounded-md transition-colors duration-150 ${
            isActive
              ? 'bg-blue-600 text-white'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Icon className={`w-4 h-4 ${isActive ? 'stroke-[2.4]' : 'stroke-[1.9]'}`} />
        </div>
        <span
          className={`text-[9px] mt-1 tracking-tight leading-none text-center truncate max-w-full whitespace-nowrap transition-colors ${
            isActive ? 'text-blue-700 font-bold' : 'text-slate-500 font-medium'
          }`}
        >
          {label}
        </span>
      </button>
    );
  };

  return (
    <nav
      aria-label="Mobile Navigation"
      className="lg:hidden fixed bottom-0 inset-x-0 z-30 glass-surface-strong border-t border-slate-200/90 pb-safe"
    >
      <div className="max-w-md mx-auto px-1.5 py-1 flex items-center justify-between relative">
        {/* Left 3 tabs */}
        <div className="flex-1 flex items-center justify-around">
          {leftTabs.map(renderTab)}
        </div>

        {/* Center: Crisp QR Scanner Action */}
        <div className="shrink-0 px-1.5 -mt-4 flex flex-col items-center">
          <button
            type="button"
            onClick={onOpenQrScanner}
            title={loc(language, 'QR સ્કેન કરો', 'QR स्कैन करें', 'Scan Payment QR')}
            className="w-11 h-11 rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-md flex items-center justify-center border-2 border-white active:scale-95 transition-transform duration-150"
            aria-label="Scan Payment QR Code"
          >
            <QrCode className="w-5 h-5 text-white" />
          </button>
          <span className="text-[9px] font-bold text-blue-700 mt-0.5 tracking-tight leading-none whitespace-nowrap">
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
