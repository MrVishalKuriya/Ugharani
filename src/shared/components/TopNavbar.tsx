import React, { useState, useRef, useEffect } from 'react';
import { UserAccount } from '../types';
import { SyncState } from '../lib/syncService';
import {
  Crown,
  ChevronDown,
  LogOut,
  FileText,
  Users,
  Receipt,
  ShieldCheck,
  BarChart3,
  Settings,
  Search,
  BookOpen,
  Bell,
  LayoutGrid,
  Globe,
  Check,
} from 'lucide-react';
import { loc } from '../utils/localeStrings';
import { MainTabType } from './BottomTabBar';
import { BrandLogo } from './BrandLogo';

interface TopNavbarProps {
  currentUser: UserAccount;
  language: 'gu' | 'hi' | 'en';
  onLanguageChange: (lang: 'gu' | 'hi' | 'en') => void;
  onOpenAccountSwitcher: () => void;
  onOpenProModal?: () => void;
  onTriggerSync?: () => void;
  isSyncing?: boolean;
  syncState?: SyncState;
  isCloudSyncEnabled?: boolean;
  onToggleCloudSync?: (val?: boolean) => void;
  onSignOut?: () => void;
  activeTab?: MainTabType;
  onOpenCommandPalette?: () => void;
  unreadNotificationCount?: number;
  onOpenNotifications?: () => void;
}

export const TopNavbar: React.FC<TopNavbarProps> = ({
  currentUser,
  language,
  onLanguageChange,
  onOpenAccountSwitcher,
  onOpenProModal,
  onTriggerSync,
  isSyncing = false,
  syncState,
  isCloudSyncEnabled = false,
  onSignOut,
  activeTab = 'dues',
  onOpenCommandPalette,
  unreadNotificationCount = 0,
  onOpenNotifications,
}) => {
  const isPro = Boolean(currentUser.isPro);
  const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);
  const langMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isLangMenuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (langMenuRef.current && !langMenuRef.current.contains(e.target as Node)) {
        setIsLangMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isLangMenuOpen]);

  const userAvatarUrl =
    currentUser.photoUrl ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser.displayName)}&background=ffffff&color=1155cc`;

  const languageOptions: { code: 'gu' | 'hi' | 'en'; short: string; label: string }[] = [
    { code: 'gu', short: 'ગુ', label: 'ગુજરાતી' },
    { code: 'hi', short: 'हि', label: 'हिन्दी' },
    { code: 'en', short: 'EN', label: 'English' },
  ];
  const activeLang = languageOptions.find(o => o.code === language) || languageOptions[0];

  const tabLabels: Record<MainTabType, { icon: React.ElementType; title: string }> = {
    dues: { icon: FileText, title: loc(language, 'હિસાબ (ખાતાવહી)', 'हिसाब (खाता)', 'Khata Ledger') },
    cashbook: { icon: BookOpen, title: loc(language, 'રોજમેળ (આવક-જાવક)', 'कैशबुक (आवक-जावक)', 'Daily Cashbook') },
    customers: { icon: Users, title: loc(language, 'ગ્રાહકો / પાર્ટી', 'पार्टी / ग्राहक', 'Parties') },
    invoices: { icon: Receipt, title: loc(language, 'ઇન્વૉઇસ / બિલ', 'बिलिंग / इनवॉइस', 'Bills & Invoices') },
    check_payment: { icon: ShieldCheck, title: loc(language, 'ચકાસણી કેન્દ્ર', 'सत्यापन केंद्र', 'Verify Payments') },
    billing: { icon: BarChart3, title: loc(language, 'રિપોર્ટ અને સ્ટેટમેન્ટ', 'रिपोर्ट एवं स्टेटमेंट', 'Reports') },
    tools: { icon: LayoutGrid, title: loc(language, 'બિઝનેસ ટૂલ્સ', 'बिजनेस टूल्स', 'Business Tools') },
    settings: { icon: Settings, title: loc(language, 'સેટિંગ્સ અને સુરક્ષા', 'सेटिंग्स एवं सुरक्षा', 'Settings') },
  };

  const currentTabInfo = tabLabels[activeTab] || tabLabels.dues;
  const TabIcon = currentTabInfo.icon;

  return (
    <header className="sticky top-0 z-20 bg-[#1155CC] text-white border-b border-blue-700/80 shadow-xs">
      <div className="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-1.5 sm:gap-3">
        {/* Left: User Profile Image & Account Switcher */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0 flex-1">
          <button
            type="button"
            onClick={onOpenAccountSwitcher}
            className="flex items-center gap-2 min-w-0 text-left hover:bg-white/10 px-1.5 py-1 rounded-lg transition-colors"
            title="Switch Business / Account"
          >
            <img
              src={userAvatarUrl}
              referrerPolicy="no-referrer"
              crossOrigin="anonymous"
              onError={(e) => {
                const fallbackUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser.displayName)}&background=ffffff&color=1155cc`;
                if (e.currentTarget.src !== fallbackUrl) {
                  e.currentTarget.src = fallbackUrl;
                }
              }}
              alt={currentUser.displayName}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full object-cover ring-2 ring-white/40 shrink-0 bg-white"
            />
            <div className="min-w-0 hidden xs:block">
              <div className="flex items-center gap-1">
                <h1 className="font-extrabold text-white text-xs sm:text-sm tracking-tight leading-tight truncate max-w-[115px] sm:max-w-[180px]">
                  {currentUser.businessName || currentUser.displayName}
                </h1>
                <ChevronDown className="w-3 h-3 text-blue-100 shrink-0" />
              </div>
              <span className="text-[10px] sm:text-[11px] text-blue-100 block leading-none truncate tabular-nums max-w-[130px] sm:max-w-[200px]">
                {currentTabInfo.title}
              </span>
            </div>
          </button>

          {/* Pro Badge */}
          {onOpenProModal && (
            <button
              type="button"
              onClick={onOpenProModal}
              className={`hidden sm:inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider transition-colors shrink-0 ${
                isPro
                  ? 'bg-amber-400 text-slate-900 hover:bg-amber-300'
                  : 'bg-white/15 hover:bg-white/25 text-white border border-white/20'
              }`}
              title={loc(language, 'પ્લાન વિગતો', 'प्लान विवरण', 'Business Plan')}
            >
              <Crown size={11} className={isPro ? 'text-amber-950' : 'text-amber-300'} />
              <span>{isPro ? 'PRO' : 'UPGRADE'}</span>
            </button>
          )}
        </div>

        {/* Center: App Brand Logo (Mobile & Desktop) + Quick Search (Desktop) */}
        <div className="flex items-center justify-center gap-3 shrink-0">
          <div className="flex items-center gap-1.5 select-none">
            <div className="shrink-0 bg-white rounded-md p-0.5 shadow-2xs">
              <BrandLogo size={22} />
            </div>
            <span className="font-extrabold text-white text-sm tracking-tight hidden sm:inline lg:hidden">
              {loc(language, 'ઉઘરાણી', 'उघराणी', 'Ugharani')}
            </span>
          </div>

          {onOpenCommandPalette && (
            <button
              type="button"
              onClick={onOpenCommandPalette}
              className="hidden md:flex items-center gap-2.5 px-3.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/20 border border-white/20 text-blue-50 text-xs transition-colors"
              title="Search (Ctrl + K)"
            >
              <Search className="w-3.5 h-3.5 text-blue-100" />
              <span className="font-medium whitespace-nowrap">
                {loc(language, 'ગ્રાહક અથવા હિસાબ શોધો...', 'पार्टी या हिसाब खोजें...', 'Search party or entry...')}
              </span>
              <kbd className="text-[10px] px-1.5 py-0.5 rounded font-mono bg-white/15 text-white border border-white/20">
                Ctrl K
              </kbd>
            </button>
          )}
        </div>

        {/* Right Controls: Notification Bell, Search (Mobile), Compact Language Dropdown, Logout */}
        <div className="flex items-center justify-end gap-1.5 sm:gap-2 shrink-0 flex-1">
          {/* Khatabook Notification Bell with Live Unread Count */}
          {onOpenNotifications && (
            <button
              type="button"
              onClick={onOpenNotifications}
              aria-label="Notifications"
              title={loc(language, 'નોટિફિકેશન અને ઉઘરાણી એલર્ટ', 'नोटिफिकेशन और अलर्ट', 'Notifications & Reminders')}
              className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-white/15 hover:bg-white/25 text-white flex items-center justify-center active:scale-95 transition-all"
            >
              <Bell className="w-4 h-4" />
              {unreadNotificationCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-rose-500 text-white text-[9px] font-extrabold flex items-center justify-center border-2 border-[#1155CC] tabular-nums leading-none">
                  {unreadNotificationCount > 99 ? '99+' : unreadNotificationCount}
                </span>
              )}
            </button>
          )}

          {/* Mobile Search Icon */}
          {onOpenCommandPalette && (
            <button
              type="button"
              onClick={onOpenCommandPalette}
              className="flex md:hidden w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-white/15 hover:bg-white/25 text-white items-center justify-center active:scale-95 transition-all"
              title="Search"
              aria-label="Search"
            >
              <Search className="w-4 h-4" />
            </button>
          )}

          {/* Clean Compact Language Dropdown */}
          <div ref={langMenuRef} className="relative shrink-0">
            <button
              type="button"
              onClick={() => setIsLangMenuOpen(prev => !prev)}
              aria-label="Change language"
              aria-expanded={isLangMenuOpen}
              className="h-8 sm:h-9 px-2 sm:px-2.5 rounded-lg bg-white/15 hover:bg-white/25 border border-white/20 text-white text-[11px] font-bold inline-flex items-center gap-1 transition-colors"
            >
              <Globe className="w-3.5 h-3.5 text-blue-100" />
              <span>{activeLang.short}</span>
              <ChevronDown className={`w-3 h-3 text-blue-100 transition-transform ${isLangMenuOpen ? 'rotate-180' : ''}`} />
            </button>

            {isLangMenuOpen && (
              <div className="absolute right-0 mt-1.5 w-36 bg-white text-slate-800 rounded-xl shadow-xl border border-slate-200 py-1 z-50">
                {languageOptions.map(opt => (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => {
                      onLanguageChange(opt.code);
                      setIsLangMenuOpen(false);
                    }}
                    className={`w-full px-3 py-2 text-left text-xs font-semibold flex items-center justify-between hover:bg-blue-50 transition-colors ${
                      language === opt.code ? 'text-[#1155CC] bg-blue-50/60' : 'text-slate-700'
                    }`}
                  >
                    <span>{opt.label}</span>
                    {language === opt.code && <Check className="w-3.5 h-3.5 text-[#1155CC]" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Log Out Button */}
          {onSignOut && (
            <button
              type="button"
              onClick={onSignOut}
              className="w-8 h-8 sm:w-auto sm:h-9 sm:px-2.5 rounded-lg bg-white/10 hover:bg-rose-600 text-white border border-white/20 hover:border-rose-500 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
              title={loc(language, 'લોગ-આઉટ', 'लॉग-आउट', 'Sign Out')}
              aria-label="Sign Out"
            >
              <LogOut size={14} />
              <span className="hidden lg:inline">
                {loc(language, 'લોગ-આઉટ', 'लॉग-आउट', 'Log Out')}
              </span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
