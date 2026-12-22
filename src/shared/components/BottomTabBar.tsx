import React, { useState } from 'react';
import {
  Users,
  FileText,
  ShieldCheck,
  BarChart3,
  Settings,
  Receipt,
  BookOpen,
} from 'lucide-react';

export type MainTabType =
  | 'dues'
  | 'cashbook'
  | 'customers'
  | 'invoices'
  | 'check_payment'
  | 'billing'
  | 'tools'
  | 'settings';

interface BottomTabBarProps {
  activeTab: MainTabType;
  onTabChange: (tab: MainTabType) => void;
  language: 'gu' | 'hi' | 'en';
}

/**
 * ReactBits-inspired sharp-edged MobileDock for Android & Tablet viewports (< 1024px)
 * Includes Daily Cashbook (Aavak-Javak), smooth hover/active elevation, and >=46px tap targets.
 */
export const BottomTabBar: React.FC<BottomTabBarProps> = ({
  activeTab,
  onTabChange,
  language,
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const tabs: {
    id: MainTabType;
    icon: React.ElementType;
    labelGu: string;
    labelHi: string;
    labelEn: string;
  }[] = [
    { id: 'dues', icon: FileText, labelGu: 'હિસાબ', labelHi: 'हिसाब', labelEn: 'Dues' },
    { id: 'cashbook', icon: BookOpen, labelGu: 'આવક-જાવક', labelHi: 'रोकड़', labelEn: 'Cash' },
    { id: 'customers', icon: Users, labelGu: 'પાર્ટી', labelHi: 'पार्टी', labelEn: 'Parties' },
    { id: 'invoices', icon: Receipt, labelGu: 'બિલ', labelHi: 'बिल', labelEn: 'Bills' },
    { id: 'check_payment', icon: ShieldCheck, labelGu: 'તપાસો', labelHi: 'जांच', labelEn: 'Verify' },
    { id: 'billing', icon: BarChart3, labelGu: 'રિપોર્ટ', labelHi: 'रिपोर्ट', labelEn: 'Report' },
    { id: 'settings', icon: Settings, labelGu: 'સેટિંગ્સ', labelHi: 'सेटिंग', labelEn: 'Setup' },
  ];

  const getScaleStyle = (idx: number, isActive: boolean): React.CSSProperties => {
    if (hoveredIdx !== null) {
      const distance = Math.abs(hoveredIdx - idx);
      if (distance === 0) {
        return { transform: 'translate3d(0, -4px, 0) scale(1.14)' };
      }
      if (distance === 1) {
        return { transform: 'translate3d(0, -2px, 0) scale(1.05)' };
      }
    }
    if (isActive) {
      return { transform: 'translate3d(0, -1px, 0) scale(1.04)' };
    }
    return { transform: 'translate3d(0, 0, 0) scale(1)' };
  };

  return (
    <nav
      aria-label="Mobile Navigation Dock"
      onMouseLeave={() => setHoveredIdx(null)}
      className="lg:hidden fixed bottom-0 inset-x-0 z-30 glass-surface-strong border-t border-slate-200/90 shadow-lg shadow-blue-950/10 pb-safe"
    >
      <div className="max-w-xl mx-auto px-0.5 py-1">
        <div className="grid grid-cols-7 items-center">
          {tabs.map((tab, idx) => {
            const isActive = activeTab === tab.id;
            const Icon = tab.icon;
            const label =
              language === 'gu' ? tab.labelGu : language === 'hi' ? tab.labelHi : tab.labelEn;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                onMouseEnter={() => setHoveredIdx(idx)}
                aria-current={isActive ? 'page' : undefined}
                className="relative min-h-[48px] py-1 px-0.5 flex flex-col items-center justify-center active:scale-95 transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/60"
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 inset-x-2 h-[2px] bg-blue-600"
                  />
                )}
                <div
                  style={getScaleStyle(idx, isActive)}
                  className={`flex items-center justify-center w-8 h-7 transition-[transform,background-color,color] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/25'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  <Icon
                    className={`w-[16px] h-[16px] ${isActive ? 'stroke-[2.4]' : 'stroke-[1.9]'}`}
                  />
                </div>
                <span
                  className={`text-[8.5px] sm:text-[10px] mt-1 tracking-tight leading-none text-center truncate max-w-full whitespace-nowrap transition-colors ${
                    isActive ? 'font-bold text-blue-700' : 'font-medium text-slate-500'
                  }`}
                >
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};
