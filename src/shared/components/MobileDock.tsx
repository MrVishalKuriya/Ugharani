import React, { useState } from 'react';
import {
  Users,
  FileText,
  BarChart3,
  Settings,
  Receipt,
  QrCode,
  BookOpen,
  LayoutGrid,
  ShieldCheck,
  Bell,
  X,
  ChevronRight,
  CreditCard,
} from 'lucide-react';
import { MainTabType } from './BottomTabBar';
import { loc } from '../utils/localeStrings';

interface MobileDockProps {
  activeTab: MainTabType;
  onTabChange: (tab: MainTabType) => void;
  language: 'gu' | 'hi' | 'en';
  onOpenQrScanner: () => void;
  unreadNotificationCount?: number;
  onOpenNotifications?: () => void;
  onOpenBusinessCard?: () => void;
}

/**
 * MobileDock
 * Authentic Khatabook Android 5-slot bottom footer bar (< 1024px):
 * [Parties] [Khata] [Scan QR] [Cashbook] [More]
 * Tapping "More" opens a crisp Khatabook Android drawer for Bills, Reports, Verify UPI, Notifications, and Settings.
 */
export const MobileDock: React.FC<MobileDockProps> = ({
  activeTab,
  onTabChange,
  language,
  onOpenQrScanner,
  unreadNotificationCount = 0,
  onOpenNotifications,
  onOpenBusinessCard,
}) => {
  const [isMoreOpen, setIsMoreOpen] = useState(false);

  const isMoreTabActive =
    activeTab === 'invoices' ||
    activeTab === 'billing' ||
    activeTab === 'check_payment' ||
    activeTab === 'tools' ||
    activeTab === 'settings';

  const handleSelectTab = (tab: MainTabType) => {
    setIsMoreOpen(false);
    onTabChange(tab);
  };

  const renderFooterTab = (
    id: MainTabType,
    Icon: React.ElementType,
    label: string
  ) => {
    const isActive = activeTab === id;
    return (
      <button
        key={id}
        type="button"
        onClick={() => handleSelectTab(id)}
        className="flex-1 min-h-[54px] flex flex-col items-center justify-center relative active:bg-slate-50 transition-colors focus:outline-none"
        aria-label={label}
      >
        {isActive && (
          <span className="absolute top-0 inset-x-4 h-[2.5px] bg-[#1155CC] rounded-b" />
        )}
        <Icon
          className={`w-5 h-5 transition-colors ${
            isActive ? 'text-[#1155CC] stroke-[2.4]' : 'text-slate-500 stroke-[1.9]'
          }`}
        />
        <span
          className={`text-[11px] mt-1 leading-none tracking-tight whitespace-nowrap ${
            isActive ? 'text-[#1155CC] font-bold' : 'text-slate-500 font-medium'
          }`}
        >
          {label}
        </span>
      </button>
    );
  };

  const moreItems: Array<{
    id: MainTabType;
    icon: React.ElementType;
    label: string;
    subtitle: string;
    tone: string;
  }> = [
    {
      id: 'invoices',
      icon: Receipt,
      label: loc(language, 'ઇન્વૉઇસ / બિલ', 'बिलिंग / इनवॉइस', 'Bills & Invoices'),
      subtitle: loc(language, 'GST બિલ અને રસીદ બનાવો', 'GST बिल और रसीद बनाएं', 'Create & share bills'),
      tone: 'bg-blue-50 text-[#1155CC]',
    },
    {
      id: 'billing',
      icon: BarChart3,
      label: loc(language, 'રિપોર્ટ અને PDF', 'रिपोर्ट और PDF', 'Reports & Statements'),
      subtitle: loc(language, 'ખાતાવહી સારાંશ ડાઉનલોડ', 'खाता सारांश डाउनलोड करें', 'View profit & ledger PDF'),
      tone: 'bg-emerald-50 text-emerald-700',
    },
    {
      id: 'check_payment',
      icon: ShieldCheck,
      label: loc(language, 'ચુકવણી ચકાસણી', 'पेमेंट सत्यापन', 'Verify UPI Payments'),
      subtitle: loc(language, 'UTR અને ચુકવણી ઇતિહાસ', 'UTR और भुगतान इतिहास', 'Check received UPI refs'),
      tone: 'bg-indigo-50 text-indigo-700',
    },
    {
      id: 'tools',
      icon: LayoutGrid,
      label: loc(language, 'બિઝનેસ ટૂલ્સ (Stock · Staff)', 'बिजनेस टूल्स (स्टॉक · स्टाफ)', 'Business Tools Suite'),
      subtitle: loc(
        language,
        'સ્ટોક બુક, સ્ટાફ હાજરી, બલ્ક રિમાઇન્ડર અને બિન',
        'स्टॉक बुक, स्टाफ हाजिरी, बल्क रिमाइंडर व रीसायकल बिन',
        'Stock, staff payroll, bulk reminders & recycle bin'
      ),
      tone: 'bg-amber-50 text-amber-700',
    },
    {
      id: 'settings',
      icon: Settings,
      label: loc(language, 'સેટિંગ્સ અને PIN લોક', 'सेटिंग्स और PIN लॉक', 'Settings & App Lock'),
      subtitle: loc(language, 'બિઝનેસ પ્રોફાઇલ અને સુરક્ષા', 'बिज़नेस प्रोफ़ाइल और सुरक्षा', 'Business profile & backup'),
      tone: 'bg-slate-100 text-slate-700',
    },
  ];

  return (
    <>
      {/* Khatabook Android "More" Bottom Sheet */}
      {isMoreOpen && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsMoreOpen(false);
          }}
          className="lg:hidden fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs flex items-end animate-fadeIn"
        >
          <div className="w-full bg-white rounded-t-lg border-t border-slate-200 shadow-2xl pb-20 overflow-hidden">
            <div className="px-4 py-3 bg-[#1155CC] text-white flex items-center justify-between">
              <span className="font-bold text-sm">
                {loc(language, 'વધુ વિકલ્પો (More)', 'अधिक विकल्प (More)', 'More Business Tools')}
              </span>
              <button
                type="button"
                onClick={() => setIsMoreOpen(false)}
                aria-label="Close menu"
                className="w-8 h-8 rounded-md hover:bg-white/15 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="divide-y divide-slate-100">
              {onOpenNotifications && (
                <button
                  type="button"
                  onClick={() => {
                    setIsMoreOpen(false);
                    onOpenNotifications();
                  }}
                  className="w-full px-4 py-3 flex items-center justify-between gap-3 hover:bg-slate-50 active:bg-blue-50 text-left transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-md bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                      <Bell className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-slate-900 truncate">
                        {loc(language, 'નોટિફિકેશન અને એલર્ટ', 'नोटिफिकेशन और अलर्ट', 'Notifications & Alerts')}
                      </div>
                      <div className="text-xs text-slate-500 truncate">
                        {loc(language, 'ઉઘરાણી રિમાઇન્ડર અને લાઇવ અપડેટ', 'बकाया रिमाइंडर और लाइव अपडेट', 'Overdue alerts & live activity')}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {unreadNotificationCount > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-rose-600 text-white text-[11px] font-extrabold tabular-nums">
                        {unreadNotificationCount}
                      </span>
                    )}
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </div>
                </button>
              )}

              {onOpenBusinessCard && (
                <button
                  type="button"
                  onClick={() => {
                    setIsMoreOpen(false);
                    onOpenBusinessCard();
                  }}
                  className="w-full px-4 py-3 flex items-center justify-between gap-3 hover:bg-slate-50 active:bg-blue-50 text-left transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-md bg-blue-50 text-[#1155CC] flex items-center justify-center shrink-0">
                      <CreditCard className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-slate-900 truncate">
                        {loc(language, 'ડિજિટલ બિઝનેસ કાર્ડ', 'डिजिटल बिज़नेस कार्ड', 'Digital Business Card')}
                      </div>
                      <div className="text-xs text-slate-500 truncate">
                        {loc(language, 'દુકાનનું વિઝિટિંગ કાર્ડ શેર કરો', 'दुकान का विज़िटिंग कार्ड शेयर करें', 'Share shop phone & UPI card')}
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                </button>
              )}

              {moreItems.map((item) => {
                const Icon = item.icon;
                const isSelected = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectTab(item.id)}
                    className={`w-full px-4 py-3 flex items-center justify-between gap-3 text-left transition-colors ${
                      isSelected ? 'bg-blue-50/60' : 'hover:bg-slate-50 active:bg-blue-50'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`w-9 h-9 rounded-md flex items-center justify-center shrink-0 ${item.tone}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className={`text-sm font-bold truncate ${isSelected ? 'text-[#1155CC]' : 'text-slate-900'}`}>
                          {item.label}
                        </div>
                        <div className="text-xs text-slate-500 truncate">{item.subtitle}</div>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Authentic Khatabook Android 5-Slot Bottom Navigation Footer */}
      <nav
        aria-label="Mobile Navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-slate-200 shadow-[0_-2px_12px_rgba(15,23,42,0.08)] pb-safe"
      >
        <div className="max-w-lg mx-auto px-1 flex items-center justify-between relative">
          {/* Slot 1: Parties (પાર્ટી) */}
          {renderFooterTab(
            'customers',
            Users,
            loc(language, 'પાર્ટી', 'पार्टी', 'Parties')
          )}

          {/* Slot 2: Khata / Dues (હિસાબ) */}
          {renderFooterTab(
            'dues',
            FileText,
            loc(language, 'હિસાબ', 'हिसाब', 'Khata')
          )}

          {/* Center Slot 3: Khatabook QR Scan Action */}
          <div className="flex-1 flex flex-col items-center justify-center -mt-3 pb-1">
            <button
              type="button"
              onClick={() => {
                setIsMoreOpen(false);
                onOpenQrScanner();
              }}
              title={loc(language, 'QR સ્કેન કરો', 'QR स्कैन करें', 'Scan Payment QR')}
              className="w-12 h-12 rounded-lg bg-[#1155CC] hover:bg-blue-700 text-white shadow-md flex items-center justify-center border-2 border-white active:scale-95 transition-transform"
              aria-label="Scan Payment QR Code"
            >
              <QrCode className="w-5 h-5 text-white" />
            </button>
            <span className="text-[10px] font-bold text-[#1155CC] mt-0.5 leading-none whitespace-nowrap">
              {loc(language, 'QR સ્કેન', 'QR स्कैन', 'Scan QR')}
            </span>
          </div>

          {/* Slot 4: Daily Cashbook / Aavak-Javak (રોજમેળ) */}
          {renderFooterTab(
            'cashbook',
            BookOpen,
            loc(language, 'રોજમેળ', 'कैशबुक', 'Cashbook')
          )}

          {/* Slot 5: More (વધુ — Bills, Reports, Verify, Alerts, Settings) */}
          <button
            type="button"
            onClick={() => setIsMoreOpen((prev) => !prev)}
            className="flex-1 min-h-[54px] flex flex-col items-center justify-center relative active:bg-slate-50 transition-colors focus:outline-none"
            aria-label={loc(language, 'વધુ', 'अधिक', 'More')}
          >
            {(isMoreTabActive || isMoreOpen) && (
              <span className="absolute top-0 inset-x-4 h-[2.5px] bg-[#1155CC] rounded-b" />
            )}
            <div className="relative">
              <LayoutGrid
                className={`w-5 h-5 transition-colors ${
                  isMoreTabActive || isMoreOpen
                    ? 'text-[#1155CC] stroke-[2.4]'
                    : 'text-slate-500 stroke-[1.9]'
                }`}
              />
              {unreadNotificationCount > 0 && (
                <span className="absolute -top-1 -right-1.5 w-2 h-2 rounded-full bg-rose-600" />
              )}
            </div>
            <span
              className={`text-[11px] mt-1 leading-none tracking-tight whitespace-nowrap ${
                isMoreTabActive || isMoreOpen
                  ? 'text-[#1155CC] font-bold'
                  : 'text-slate-500 font-medium'
              }`}
            >
              {loc(language, 'વધુ', 'अधिक', 'More')}
            </span>
          </button>
        </div>
      </nav>
    </>
  );
};
