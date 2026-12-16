import React from 'react';
import {
  Users,
  FileText,
  ShieldCheck,
  BarChart3,
  Settings,
  Receipt,
  QrCode,
  PanelLeftClose,
  PanelLeftOpen,
  Crown,
  Cloud,
  RefreshCw,
  Search,
  BookOpen,
  Bell,
} from 'lucide-react';
import { MainTabType } from './BottomTabBar';
import { UserAccount } from '../types';
import { SyncState } from '../lib/syncService';
import { loc } from '../utils/localeStrings';
import { BrandLogo } from './BrandLogo';

interface DesktopSidebarProps {
  activeTab: MainTabType;
  onTabChange: (tab: MainTabType) => void;
  language: 'gu' | 'hi' | 'en';
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  currentUser: UserAccount;
  onOpenAccountSwitcher: () => void;
  onOpenProModal?: () => void;
  onTriggerSync?: () => void;
  isSyncing?: boolean;
  syncState?: SyncState;
  isCloudSyncEnabled?: boolean;
  onOpenQrScanner: () => void;
  onOpenCommandPalette?: () => void;
  unreadNotificationCount?: number;
  onOpenNotifications?: () => void;
}

/**
 * DesktopSidebar
 * Khatabook Web-inspired clean left sidebar for Windows & Desktop displays (>= 1024px)
 * with seamless #1155CC top brand bar, sharp navigation states, and live Notifications trigger.
 */
export const DesktopSidebar: React.FC<DesktopSidebarProps> = ({
  activeTab,
  onTabChange,
  language,
  isCollapsed,
  onToggleCollapse,
  currentUser,
  onOpenAccountSwitcher,
  onOpenProModal,
  onTriggerSync,
  isSyncing = false,
  isCloudSyncEnabled = false,
  onOpenQrScanner,
  onOpenCommandPalette,
  unreadNotificationCount = 0,
  onOpenNotifications,
}) => {
  const isPro = Boolean(currentUser.isPro);

  const tabs: {
    id: MainTabType;
    icon: React.ElementType;
    labelGu: string;
    labelHi: string;
    labelEn: string;
  }[] = [
    { id: 'dues', icon: FileText, labelGu: 'હિસાબ (ખાતાવહી)', labelHi: 'हिसाब (खाता)', labelEn: 'Khata Ledger' },
    { id: 'customers', icon: Users, labelGu: 'ગ્રાહકો / પાર્ટી', labelHi: 'पार्टी / ग्राहक', labelEn: 'Parties' },
    { id: 'cashbook', icon: BookOpen, labelGu: 'રોજમેળ (આવક-જાવક)', labelHi: 'कैशबुक (आवक-जावक)', labelEn: 'Daily Cashbook' },
    { id: 'invoices', icon: Receipt, labelGu: 'ઇન્વૉઇસ / બિલ', labelHi: 'बिलिंग / इनवॉइस', labelEn: 'Bills & Invoices' },
    { id: 'check_payment', icon: ShieldCheck, labelGu: 'ચકાસણી કેન્દ્ર', labelHi: 'सत्यापन केंद्र', labelEn: 'Verify Payments' },
    { id: 'billing', icon: BarChart3, labelGu: 'રિપોર્ટ અને સ્ટેટમેન્ટ', labelHi: 'रिपोर्ट एवं स्टेटमेंट', labelEn: 'Reports' },
    { id: 'settings', icon: Settings, labelGu: 'સેટિંગ્સ અને સુરક્ષા', labelHi: 'सेटिंग्स एवं सुरक्षा', labelEn: 'Settings' },
  ];

  return (
    <aside
      className={`hidden lg:flex flex-col fixed top-0 left-0 bottom-0 h-screen z-30 select-none overflow-y-auto bg-white border-r border-slate-200 transition-all duration-200 ${
        isCollapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Seamless Khatabook Deep Blue Top Brand Header (matches TopNavbar h-16) */}
      <div
        className={`h-14 sm:h-16 bg-[#1155CC] text-white flex items-center border-b border-blue-700/80 shrink-0 ${
          isCollapsed ? 'px-2 justify-center' : 'px-4 justify-between'
        }`}
      >
        {!isCollapsed ? (
          <>
            <a href="/" className="flex items-center gap-2.5 overflow-hidden min-w-0">
              <div className="bg-white rounded-md p-0.5 shrink-0">
                <BrandLogo size={30} />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-white text-base tracking-tight truncate">
                    {loc(language, 'ઉઘરાણી', 'उघराणी', 'Ugharani')}
                  </span>
                </div>
                <p className="text-[10px] text-blue-100 truncate">
                  {loc(language, 'ડિજિટલ ખાતાબુક', 'डिजिटल खाताबुक', 'Digital Khatabook')}
                </p>
              </div>
            </a>

            <button
              type="button"
              onClick={onToggleCollapse}
              title="Collapse Sidebar"
              className="p-1.5 text-blue-100 hover:text-white hover:bg-white/15 rounded-md transition-colors shrink-0"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={onToggleCollapse}
            title="Expand Sidebar"
            className="w-10 h-10 rounded-md bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition-colors"
          >
            <PanelLeftOpen className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Quick Search & Scan QR Actions */}
      <div className="p-3 space-y-2 border-b border-slate-100">
        {onOpenCommandPalette && (
          <button
            type="button"
            onClick={onOpenCommandPalette}
            className={`w-full flex items-center gap-2 rounded-md bg-slate-50 hover:bg-slate-100 text-slate-500 hover:text-slate-800 border border-slate-200 transition-colors ${
              isCollapsed ? 'justify-center p-2.5' : 'px-3 py-2'
            }`}
            title="Quick Search (Ctrl + K)"
          >
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            {!isCollapsed && (
              <>
                <span className="text-xs font-medium flex-1 text-left truncate">
                  {loc(language, 'શોધો...', 'खोजें...', 'Quick Search...')}
                </span>
                <kbd className="text-[10px] px-1.5 py-0.5 rounded font-mono bg-white text-slate-500 border border-slate-200">
                  Ctrl K
                </kbd>
              </>
            )}
          </button>
        )}

        <button
          type="button"
          onClick={onOpenQrScanner}
          className={`w-full flex items-center justify-center gap-2 bg-[#1155CC] hover:bg-blue-700 active:scale-[0.99] text-white font-bold rounded-md shadow-xs transition-all ${
            isCollapsed ? 'p-2.5' : 'px-3.5 py-2.5'
          }`}
          title={loc(language, 'QR સ્કેન કરો', 'QR स्कैन करें', 'Scan Payment QR')}
        >
          <QrCode className="w-4 h-4 shrink-0" />
          {!isCollapsed && (
            <span className="text-xs truncate">
              {loc(language, 'QR પેમેન્ટ સ્કેન', 'QR पेमेंट स्कैन', 'Scan Payment QR')}
            </span>
          )}
        </button>
      </div>

      {/* Khatabook Navigation Menu */}
      <nav className="flex-1 px-2.5 py-3 space-y-1 overflow-y-auto">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          const Icon = tab.icon;
          const label =
            language === 'gu' ? tab.labelGu : language === 'hi' ? tab.labelHi : tab.labelEn;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              title={isCollapsed ? label : undefined}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-xs font-bold transition-colors ${
                isActive
                  ? 'bg-blue-50 text-[#1155CC] border border-blue-200/80'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 border border-transparent'
              } ${isCollapsed ? 'justify-center' : 'justify-start'}`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 ${
                  isActive ? 'text-[#1155CC] stroke-[2.4]' : 'text-slate-500 stroke-[2]'
                }`}
              />
              {!isCollapsed && <span className="truncate flex-1 text-left">{label}</span>}
            </button>
          );
        })}

        {/* Notifications & Payment Reminders Shortcut */}
        {onOpenNotifications && (
          <button
            type="button"
            onClick={onOpenNotifications}
            title={
              isCollapsed
                ? loc(language, 'નોટિફિકેશન', 'नोटिफिकेशन', 'Notifications')
                : undefined
            }
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-xs font-bold text-slate-600 hover:text-[#1155CC] hover:bg-blue-50/60 border border-transparent transition-colors ${
              isCollapsed ? 'justify-center relative' : 'justify-start'
            }`}
          >
            <Bell className="w-4 h-4 text-slate-500 shrink-0" />
            {!isCollapsed && (
              <span className="truncate flex-1 text-left">
                {loc(language, 'નોટિફિકેશન એલર્ટ', 'नोटिफिकेशन अलर्ट', 'Notifications')}
              </span>
            )}
            {unreadNotificationCount > 0 && (
              <span
                className={`px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-extrabold tabular-nums ${
                  isCollapsed ? 'absolute top-1 right-2' : ''
                }`}
              >
                {unreadNotificationCount > 99 ? '99+' : unreadNotificationCount}
              </span>
            )}
          </button>
        )}
      </nav>

      {/* Cloud Sync Footer */}
      <div className="p-2.5 border-t border-slate-100">
        <div
          onClick={isCollapsed && isPro && onTriggerSync ? onTriggerSync : undefined}
          className={`border transition-colors ${
            isCollapsed ? 'w-9 h-9 mx-auto rounded-xl flex items-center justify-center cursor-pointer' : 'p-2.5 rounded-xl'
          } ${
            !isCloudSyncEnabled
              ? 'bg-slate-50 border-slate-200'
              : isSyncing
              ? 'bg-blue-50 border-blue-200'
              : 'bg-emerald-50/70 border-emerald-200/80'
          }`}
        >
          {isCollapsed ? (
            <Cloud
              className={`w-4 h-4 ${
                !isCloudSyncEnabled
                  ? 'text-slate-400'
                  : isSyncing
                  ? 'text-[#1155CC] animate-pulse'
                  : 'text-emerald-600'
              }`}
            />
          ) : (
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Cloud
                  className={`w-4 h-4 shrink-0 ${
                    !isCloudSyncEnabled
                      ? 'text-slate-400'
                      : isSyncing
                      ? 'text-[#1155CC] animate-pulse'
                      : 'text-emerald-600'
                  }`}
                />
                <span className="text-[11px] font-semibold text-slate-700 truncate">
                  {!isCloudSyncEnabled
                    ? loc(language, 'સિંક બંધ', 'सिंक बंद', 'Sync: OFF')
                    : isSyncing
                    ? loc(language, 'સિંક ચાલુ છે...', 'सिंक हो रहा है...', 'Syncing...')
                    : loc(language, 'ક્લાઉડ સુરક્ષિત', 'क्लाउड सुरक्षित', 'Cloud Synced')}
                </span>
              </div>
              {isPro && onTriggerSync && (
                <button
                  type="button"
                  onClick={onTriggerSync}
                  disabled={isSyncing}
                  title="Sync Now"
                  className="p-1 hover:bg-white rounded text-slate-500 hover:text-[#1155CC] transition-colors"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-[#1155CC]' : ''}`} />
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Merchant Profile Footer */}
      <div className="p-2.5 border-t border-slate-100">
        <div
          onClick={onOpenAccountSwitcher}
          className={`flex items-center gap-2.5 p-2 rounded-md hover:bg-slate-50 cursor-pointer transition-colors ${
            isCollapsed ? 'justify-center' : ''
          }`}
          title={currentUser.businessName || currentUser.displayName}
        >
          {currentUser.photoUrl ? (
            <img
              src={currentUser.photoUrl}
              alt={currentUser.displayName}
              className="w-8 h-8 rounded-full border border-slate-200 object-cover object-center shrink-0"
            />
          ) : (
            <div className="w-8 h-8 rounded-full bg-blue-50 text-[#1155CC] font-bold flex items-center justify-center text-xs shrink-0">
              {(currentUser.displayName || 'U').charAt(0)}
            </div>
          )}

          {!isCollapsed && (
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-slate-900 truncate">
                {currentUser.businessName || currentUser.displayName}
              </p>
              <p className="text-[10px] text-slate-500 truncate">{currentUser.email}</p>
            </div>
          )}

          {!isCollapsed && onOpenProModal && (
            <div
              onClick={(e) => {
                e.stopPropagation();
                onOpenProModal();
              }}
              className="p-1 hover:bg-amber-50 rounded text-amber-600 transition-colors shrink-0"
            >
              <Crown className="w-3.5 h-3.5" />
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};
