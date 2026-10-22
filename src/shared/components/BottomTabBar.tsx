import React from 'react';
import { Users, FileText, ShieldCheck, BarChart3, Settings, Receipt } from 'lucide-react';

export type MainTabType = 'customers' | 'dues' | 'invoices' | 'check_payment' | 'billing' | 'settings';

interface BottomTabBarProps {
  activeTab: MainTabType;
  onTabChange: (tab: MainTabType) => void;
  language: 'gu' | 'hi' | 'en';
}

export const BottomTabBar: React.FC<BottomTabBarProps> = ({
  activeTab,
  onTabChange,
  language,
}) => {
  const tabs: {
    id: MainTabType;
    icon: React.ElementType;
    labelGu: string;
    labelHi: string;
    labelEn: string;
  }[] = [
    { id: 'dues', icon: FileText, labelGu: 'હિસાબ', labelHi: 'हिसाब', labelEn: 'Dues' },
    { id: 'customers', icon: Users, labelGu: 'પાર્ટી', labelHi: 'पार्टी', labelEn: 'Parties' },
    { id: 'invoices', icon: Receipt, labelGu: 'ઇન્વૉઇસ', labelHi: 'बिलिंग', labelEn: 'Invoices' },
    { id: 'check_payment', icon: ShieldCheck, labelGu: 'તપાસો', labelHi: 'सत्यापन', labelEn: 'Verify' },
    { id: 'billing', icon: BarChart3, labelGu: 'રિપોર્ટ', labelHi: 'रिपोर्ट', labelEn: 'Reports' },
    { id: 'settings', icon: Settings, labelGu: 'સેટિંગ્સ', labelHi: 'सेटिंग्स', labelEn: 'Settings' },
  ];

  return (
    <nav className="fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-lg border-t border-slate-200/90 shadow-lg pb-safe">
      <div className="max-w-xl mx-auto px-1 sm:px-3 py-1 flex items-center justify-between">
        {tabs.map(tab => {
          const isActive = activeTab === tab.id;
          const Icon = tab.icon;
          const label = language === 'gu' ? tab.labelGu : language === 'hi' ? tab.labelHi : tab.labelEn;

          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className="flex-1 py-1 px-0.5 sm:px-1.5 flex flex-col items-center justify-center group active:scale-95 transition-all focus:outline-none"
            >
              <div
                className={`flex items-center justify-center px-2 sm:px-3 py-1 rounded-full transition-all duration-200 ${
                  isActive
                    ? 'bg-blue-100 text-blue-700 font-bold scale-105 shadow-xs'
                    : 'text-slate-500 group-hover:text-slate-800'
                }`}
              >
                <Icon className={`w-4 h-4 sm:w-5 sm:h-5 ${isActive ? 'stroke-[2.5]' : 'stroke-[1.8]'}`} />
              </div>
              <span
                className={`text-[8.5px] sm:text-[10px] mt-0.5 tracking-tight leading-none text-center truncate max-w-full transition-colors ${
                  isActive ? 'font-bold text-blue-700' : 'text-slate-500'
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
