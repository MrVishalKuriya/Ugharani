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
    <nav className="fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-lg border-t border-slate-200">
      <div className="max-w-lg mx-auto px-2 py-1 flex items-center justify-around">
        {tabs.map(tab => {
          const isActive = activeTab === tab.id;
          const Icon = tab.icon;
          const label = language === 'gu' ? tab.labelGu : language === 'hi' ? tab.labelHi : tab.labelEn;

          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className="flex flex-col items-center justify-center py-1 px-2 min-w-[50px] group transition-all"
            >
              <div
                className={`flex items-center justify-center px-3 py-1 rounded-full transition-all duration-200 ${
                  isActive
                    ? 'bg-blue-100 text-blue-700 font-bold scale-105'
                    : 'text-slate-500 group-hover:text-slate-800'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5]' : 'stroke-[1.8]'}`} />
              </div>
              <span
                className={`text-[10px] mt-0.5 tracking-tight transition-colors ${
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
