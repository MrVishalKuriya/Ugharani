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
  UserCog,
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
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const langMenuRef = useRef<HTMLDivElement | null>(null);
  const profileMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isLangMenuOpen && !isProfileMenuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (langMenuRef.current && !langMenuRef.current.contains(e.target as Node)) {
        setIsLangMenuOpen(false);
      }
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target as Node)) {
        setIsProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isLangMenuOpen, isProfileMenuOpen]);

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
        {/* Left: Brand Logo (+ compact PRO badge below on mobile) + Business / App Name */}
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 flex-1">
          <div className="shrink-0 flex flex-col items-center gap-0.5">
            <div className="bg-white rounded-lg p-0.5 sm:p-1 shadow-2xs">
              <BrandLogo size={22} />
            </div>
            {onOpenProModal && (
              <button
                type="button"
                onClick={onOpenProModal}
                className={`inline-flex sm:hidden items-center gap-0.5 px-1.5 py-[1px] rounded text-[8px] font-black uppercase tracking-wider leading-tight transition-colors ${
                  isPro
                    ? 'bg-amber-400 text-slate-950'
                    : 'bg-white/20 text-white border border-white/25'
                }`}
                title={loc(language, 'પ્લાન વિગતો', 'प्लान विवरण', 'Business Plan')}
              >
                <Crown size={8} className={isPro ? 'text-amber-950' : 'text-amber-300'} />
                <span>{isPro ? 'PRO' : 'PLAN'}</span>
              </button>
            )}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h1 className="font-extrabold text-white text-sm sm:text-base tracking-tight leading-tight truncate max-w-[140px] sm:max-w-[220px]">
                {currentUser.businessName || loc(language, 'ઉઘરાણી', 'उघराणी', 'Ugharani')}
              </h1>
              {onOpenProModal && (
                <button
                  type="button"
                  onClick={onOpenProModal}
                  className={`hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider transition-colors shrink-0 ${
                    isPro
                      ? 'bg-amber-400 text-slate-900 hover:bg-amber-300'
                      : 'bg-white/15 hover:bg-white/25 text-white border border-white/20'
                  }`}
                  title={loc(language, 'પ્લાન વિગતો', 'प्लान विवरण', 'Business Plan')}
                >
                  <Crown size={10} className={isPro ? 'text-amber-950' : 'text-amber-300'} />
                  <span>{isPro ? 'PRO' : 'UPGRADE'}</span>
                </button>
              )}
            </div>
            <span className="text-[10px] sm:text-[11px] text-blue-100 block leading-none truncate max-w-[155px] sm:max-w-[240px]">
              {currentTabInfo.title}
            </span>
          </div>
        </div>

        {/* Center: Quick Search (Desktop) */}
        {onOpenCommandPalette && (
          <button
            type="button"
            onClick={onOpenCommandPalette}
            className="hidden md:flex items-center gap-2.5 px-3.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/20 border border-white/20 text-blue-50 text-xs transition-colors shrink-0"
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

        {/* Right Controls: Mobile Search, Notification Bell, Language Dropdown, Profile Avatar Dropdown */}
        <div className="flex items-center justify-end gap-1.5 sm:gap-2 shrink-0 flex-1">
          {/* Mobile Search Icon (strictly left of Notifications) */}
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

          {/* Clean Compact Language Dropdown */}
          <div ref={langMenuRef} className="relative shrink-0">
            <button
              type="button"
              onClick={() => {
                setIsProfileMenuOpen(false);
                setIsLangMenuOpen(prev => !prev);
              }}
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

          {/* Top-Right Profile Avatar with 3-Item Dropdown Menu */}
          <div ref={profileMenuRef} className="relative shrink-0">
            <button
              type="button"
              onClick={() => {
                setIsLangMenuOpen(false);
                setIsProfileMenuOpen(prev => !prev);
              }}
              aria-label="Account menu"
              aria-expanded={isProfileMenuOpen}
              className="flex items-center gap-1 p-0.5 rounded-full ring-2 ring-white/40 hover:ring-white/80 active:scale-95 transition-all bg-white"
              title={currentUser.displayName}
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
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full object-cover"
              />
            </button>

            {isProfileMenuOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-white text-slate-800 rounded-xl shadow-xl border border-slate-200 overflow-hidden z-50">
                <div className="px-3.5 py-2.5 bg-slate-50 border-b border-slate-100">
                  <p className="text-xs font-extrabold text-slate-900 truncate">
                    {currentUser.displayName}
                  </p>
                  <p className="text-[11px] text-slate-500 truncate">
                    {currentUser.email}
                  </p>
                </div>

                <div className="py-1">
                  {/* 1. Edit Profile / Account Switcher */}
                  <button
                    type="button"
                    onClick={() => {
                      setIsProfileMenuOpen(false);
                      onOpenAccountSwitcher();
                    }}
                    className="w-full px-3.5 py-2.5 text-left text-xs font-semibold text-slate-700 hover:bg-blue-50 hover:text-[#1155CC] flex items-center gap-2.5 transition-colors"
                  >
                    <UserCog className="w-4 h-4 text-[#1155CC]" />
                    <span>{loc(language, 'પ્રોફાઇલ એડિટ / એકાઉન્ટ', 'प्रोफाइल एडिट / अकाउंट', 'Edit Profile / Account')}</span>
                  </button>

                  {/* 2. Plan & Upgrade (PRO / Cloud Sync) */}
                  {onOpenProModal && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsProfileMenuOpen(false);
                        onOpenProModal();
                      }}
                      className="w-full px-3.5 py-2.5 text-left text-xs font-semibold text-slate-700 hover:bg-amber-50 hover:text-amber-800 flex items-center justify-between transition-colors"
                    >
                      <span className="flex items-center gap-2.5">
                        <Crown className="w-4 h-4 text-amber-500" />
                        <span>{loc(language, 'પ્લાન અને ક્લાઉડ સિંક', 'प्लान और क्लाउड सिंक', 'Plan & Cloud Sync')}</span>
                      </span>
                      <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">
                        {isPro ? 'PRO' : 'FREE'}
                      </span>
                    </button>
                  )}

                  {/* 3. Log Out */}
                  {onSignOut && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsProfileMenuOpen(false);
                        onSignOut();
                      }}
                      className="w-full px-3.5 py-2.5 text-left text-xs font-semibold text-rose-600 hover:bg-rose-50 border-t border-slate-100 flex items-center gap-2.5 transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>{loc(language, 'લોગ-આઉટ', 'लॉग-आउट', 'Log Out')}</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
