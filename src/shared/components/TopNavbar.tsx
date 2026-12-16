import React from 'react';
import { UserAccount } from '../types';
import { SyncState } from '../lib/syncService';
import {
  Crown,
  Cloud,
  RefreshCw,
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

  const tabLabels: Record<MainTabType, { icon: React.ElementType; title: string }> = {
    dues: { icon: FileText, title: loc(language, 'હિસાબ (ખાતાવહી)', 'हिसाब (खाता)', 'Khata Ledger') },
    cashbook: { icon: BookOpen, title: loc(language, 'રોજમેળ (આવક-જાવક)', 'कैशबुक (आवक-जावक)', 'Daily Cashbook') },
    customers: { icon: Users, title: loc(language, 'ગ્રાહકો / પાર્ટી', 'पार्टी / ग्राहक', 'Parties') },
    invoices: { icon: Receipt, title: loc(language, 'ઇન્વૉઇસ / બિલ', 'बिलिंग / इनवॉइस', 'Bills & Invoices') },
    check_payment: { icon: ShieldCheck, title: loc(language, 'ચકાસણી કેન્દ્ર', 'सत्यापन केंद्र', 'Verify Payments') },
    billing: { icon: BarChart3, title: loc(language, 'રિપોર્ટ અને સ્ટેટમેન્ટ', 'रिपोर्ट एवं स्टेटमेंट', 'Reports') },
    settings: { icon: Settings, title: loc(language, 'સેટિંગ્સ અને સુરક્ષા', 'सेटिंग्स एवं सुरक्षा', 'Settings') },
  };

  const currentTabInfo = tabLabels[activeTab] || tabLabels.dues;
  const TabIcon = currentTabInfo.icon;

  return (
    <header className="sticky top-0 z-20 bg-[#1155CC] text-white border-b border-blue-700/80 shadow-xs">
      <div className="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-1.5 sm:gap-3">
        {/* Left: Khatabook Business Switcher (Mobile) OR Section Title (Desktop) */}
        <div className="flex items-center gap-1.5 sm:gap-3 min-w-0 flex-1">
          {/* Mobile: Signature Khatabook Business Header Switcher */}
          <button
            type="button"
            onClick={onOpenAccountSwitcher}
            className="flex lg:hidden items-center gap-1.5 sm:gap-2 min-w-0 text-left hover:bg-white/10 px-1 py-1 rounded-md transition-colors"
          >
            <div className="shrink-0 bg-white rounded-md p-0.5">
              <BrandLogo size={24} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1">
                <h1 className="font-extrabold text-white text-xs sm:text-sm tracking-tight leading-tight truncate max-w-[105px] xs:max-w-[130px] sm:max-w-[200px]">
                  {currentUser.businessName || loc(language, 'ઉઘરાણી', 'उघराणी', 'Ugharani')}
                </h1>
                <ChevronDown className="w-3 h-3 text-blue-100 shrink-0" />
              </div>
              <span className="text-[10px] text-blue-100 block leading-none truncate tabular-nums max-w-[115px] sm:max-w-[180px]">
                {currentUser.phoneNumber || currentTabInfo.title}
              </span>
            </div>
          </button>

          {/* Desktop: Active Khatabook Section Title */}
          <div className="hidden lg:flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-md bg-white/15 text-white flex items-center justify-center shrink-0">
              <TabIcon className="w-4 h-4 stroke-[2.2]" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-white tracking-tight leading-none">
                {currentTabInfo.title}
              </h2>
              <span className="text-[11px] text-blue-100 font-medium block mt-0.5 tabular-nums">
                {currentUser.businessName || loc(language, 'ડિજિટલ ખાતાવહી', 'डिजिटल बहीखाता', 'Digital Khata Ledger')}
                {currentUser.phoneNumber ? ` · ${currentUser.phoneNumber}` : ''}
              </span>
            </div>
          </div>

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

        {/* Center: Command Palette Quick Search (Desktop) */}
        {onOpenCommandPalette && (
          <button
            type="button"
            onClick={onOpenCommandPalette}
            className="hidden md:flex items-center gap-2.5 px-3.5 py-1.5 rounded-md bg-white/15 hover:bg-white/20 border border-white/20 text-blue-50 text-xs transition-colors"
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

        {/* Right Controls: Notification Bell, Search (Mobile), Sync, Language, Account, Logout */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          {/* Khatabook Notification Bell with Live Unread Count */}
          {onOpenNotifications && (
            <button
              type="button"
              onClick={onOpenNotifications}
              aria-label="Notifications"
              title={loc(language, 'નોટિફિકેશન અને ઉઘરાણી એલર્ટ', 'नोटिफिकेशन और अलर्ट', 'Notifications & Reminders')}
              className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-md bg-white/15 hover:bg-white/25 text-white flex items-center justify-center active:scale-95 transition-all"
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
              className="flex md:hidden w-8 h-8 sm:w-9 sm:h-9 rounded-md bg-white/15 hover:bg-white/25 text-white items-center justify-center active:scale-95 transition-all"
              title="Search"
              aria-label="Search"
            >
              <Search className="w-4 h-4" />
            </button>
          )}

          {/* Cloud Sync Button (Desktop) */}
          <button
            id="tour-sync-badge"
            type="button"
            onClick={onTriggerSync || onOpenProModal}
            disabled={isSyncing}
            className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-white/15 hover:bg-white/25 border border-white/20 text-white text-xs font-semibold transition-colors whitespace-nowrap"
            title={
              !isCloudSyncEnabled
                ? loc(language, 'ક્લાઉડ સિંક બંધ છે', 'क्लाउड सिंक बंद है', 'Cloud Sync OFF')
                : syncState?.lastUpdatedByDevice
                ? `${loc(language, 'છેલ્લું અપડેટ:', 'अंतिम अपडेट:', 'Updated from:')} ${syncState.lastUpdatedByDevice}`
                : loc(language, 'ક્લાઉડ સિંક', 'क्लाउड सिंक', 'Cloud Sync')
            }
          >
            {isSyncing ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Cloud className="w-3.5 h-3.5 text-blue-100" />
            )}
            <span>
              {!isCloudSyncEnabled
                ? loc(language, 'સિંક બંધ', 'सिंक बंद', 'Sync OFF')
                : isSyncing
                ? loc(language, 'સિંક...', 'सिंक...', 'Syncing...')
                : loc(language, 'સિંક ચાલુ', 'सिंक चालू', 'Synced')}
            </span>
          </button>

          {/* Language Selector */}
          <div className="flex items-center bg-blue-800/60 rounded-md p-0.5 border border-white/15 shrink-0">
            {(['gu', 'hi', 'en'] as const).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => onLanguageChange(l)}
                className={`px-1.5 sm:px-2 py-1 rounded text-[11px] font-bold transition-colors ${
                  language === l
                    ? 'bg-white text-[#1155CC] shadow-2xs'
                    : 'text-blue-100 hover:text-white'
                }`}
              >
                {l === 'gu' ? 'ગુ' : l === 'hi' ? 'हि' : 'EN'}
              </button>
            ))}
          </div>

          {/* Desktop Account Switcher */}
          <button
            type="button"
            onClick={onOpenAccountSwitcher}
            className="hidden sm:flex items-center gap-1.5 p-1 pr-2 rounded-md bg-white/15 hover:bg-white/25 border border-white/20 transition-colors shrink-0"
            title="Switch Business / Account"
          >
            <img
              src={
                currentUser.photoUrl ||
                `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser.displayName)}&background=ffffff&color=1155cc`
              }
              referrerPolicy="no-referrer"
              crossOrigin="anonymous"
              onError={(e) => {
                const fallbackUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser.displayName)}&background=ffffff&color=1155cc`;
                if (e.currentTarget.src !== fallbackUrl) {
                  e.currentTarget.src = fallbackUrl;
                }
              }}
              alt={currentUser.displayName}
              className="w-6 h-6 rounded object-cover"
            />
            <span className="text-xs font-semibold text-white max-w-[90px] truncate">
              {currentUser.displayName.split(' ')[0]}
            </span>
            <ChevronDown className="w-3 h-3 text-blue-100" />
          </button>

          {/* Log Out Button */}
          {onSignOut && (
            <button
              type="button"
              onClick={onSignOut}
              className="w-9 h-9 sm:w-auto sm:px-2.5 sm:py-1.5 rounded-md bg-white/10 hover:bg-rose-600 text-white border border-white/20 hover:border-rose-500 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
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
