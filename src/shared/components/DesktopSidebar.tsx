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
  Sparkles,
  ChevronRight,
  Search,
  BookOpen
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
}

/**
 * DesktopSidebar
 * Adaptive navigation sidebar for Windows and Desktop displays (>= 1024px).
 * Collapses between full workspace rail (w-64) and sleek icon rail (w-20).
 * Houses all 6 tabs, active glowing indicators, quick "Scan Payment" CTA,
 * live cloud sync widget, and merchant profile.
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
  syncState,
  isCloudSyncEnabled = false,
  onOpenQrScanner,
  onOpenCommandPalette,
}) => {
  const isPro = Boolean(currentUser.isPro);

  const tabs: {
    id: MainTabType;
    icon: React.ElementType;
    labelGu: string;
    labelHi: string;
    labelEn: string;
    shortcut?: string;
  }[] = [
    { id: 'dues', icon: FileText, labelGu: 'હિસાબ (ખાતાવહી)', labelHi: 'हिसाब (खाता)', labelEn: 'Dues & Ledger', shortcut: '1' },
    { id: 'cashbook', icon: BookOpen, labelGu: 'રોજમેળ (આવક-જાવક)', labelHi: 'कैशबुक (आवक-जावक)', labelEn: 'Daily Aavak / Javak', shortcut: '2' },
    { id: 'customers', icon: Users, labelGu: 'ગ્રાહકો / પાર્ટી', labelHi: 'पार्टी / ग्राहक', labelEn: 'Parties & Customers', shortcut: '3' },
    { id: 'invoices', icon: Receipt, labelGu: 'ઇન્વૉઇસ / બિલ', labelHi: 'बिलिंग / इनवॉइस', labelEn: 'Invoices & Billing', shortcut: '4' },
    { id: 'check_payment', icon: ShieldCheck, labelGu: 'ચકાસણી કેન્દ્ર', labelHi: 'सत्यापन केंद्र', labelEn: 'Verify Payment Hub', shortcut: '5' },
    { id: 'billing', icon: BarChart3, labelGu: 'રિપોર્ટ અને સ્ટેટમેન્ટ', labelHi: 'रिपोर्ट एवं स्टेटमेंट', labelEn: 'Reports & Statements', shortcut: '6' },
    { id: 'settings', icon: Settings, labelGu: 'સેટિંગ્સ અને સુરક્ષા', labelHi: 'सेटिंग्स एवं सुरक्षा', labelEn: 'Settings & Security', shortcut: '7' },
  ];

  return (
    <aside
      className={`hidden lg:flex flex-col fixed top-0 left-0 bottom-0 h-screen z-30 select-none overflow-y-auto bg-white/85 backdrop-blur-2xl border-r border-slate-200/80 shadow-xs transition-all duration-300 ${
        isCollapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Brand Header */}
      <div
        className={`h-16 flex items-center border-b border-slate-100 ${
          isCollapsed ? 'px-2 justify-center' : 'px-4 justify-between'
        }`}
      >
        {!isCollapsed ? (
          <>
            <a href="/" className="flex items-center gap-3 overflow-hidden min-w-0">
              <BrandLogo size={40} />
              <div className="min-w-0 transition-opacity duration-200">
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-slate-900 text-base tracking-tight truncate">
                    {loc(language, 'ઉઘરાણી', 'उघराणी', 'Ugharani')}
                  </span>
                  <span className="text-[9px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded-full bg-blue-100 text-blue-700 shrink-0">
                    ERP
                  </span>
                </div>
                <p className="text-[10px] text-slate-500 truncate">
                  {loc(language, 'ડિજિટલ ખાતાવહી', 'डिजिटल बहीखाता', 'Digital Ledger')}
                </p>
              </div>
            </a>

            {/* Sidebar Collapse Toggle */}
            <button
              onClick={onToggleCollapse}
              title="Collapse Sidebar"
              className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors shrink-0"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
          </>
        ) : (
          <button
            onClick={onToggleCollapse}
            title="Expand Sidebar"
            className="group relative w-10 h-10 rounded-2xl flex items-center justify-center active:scale-95 hover:scale-105 transition-all cursor-pointer"
          >
            <div className="group-hover:opacity-0 transition-opacity">
              <BrandLogo size={40} />
            </div>
            <div className="w-10 h-10 rounded-2xl bg-blue-600 flex items-center justify-center text-white hidden group-hover:flex transition-opacity absolute inset-0 shadow-md">
              <PanelLeftOpen className="w-5 h-5 text-white" />
            </div>
          </button>
        )}
      </div>

      {/* Quick Search Ctrl+K Button */}
      {onOpenCommandPalette && (
        <div className="px-3 pt-3">
          <button
            onClick={onOpenCommandPalette}
            className={`w-full flex items-center gap-2.5 rounded-2xl bg-slate-100/90 hover:bg-slate-200/80 text-slate-500 hover:text-slate-800 transition-all border border-slate-200/80 shadow-2xs ${
              isCollapsed ? 'justify-center p-2.5' : 'px-3.5 py-2'
            }`}
            title="Quick Search (Ctrl + K)"
          >
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            {!isCollapsed && (
              <>
                <span className="text-xs font-medium flex-1 text-left truncate">
                  {loc(language, 'શોધો...', 'खोजें...', 'Search...')}
                </span>
                <kbd className="text-[10px] px-1.5 py-0.5 rounded-md font-mono bg-white text-slate-500 border border-slate-200 shadow-2xs">
                  Ctrl K
                </kbd>
              </>
            )}
          </button>
        </div>
      )}

      {/* Quick Action: Scan Payment QR */}
      <div className="p-3">
        <button
          onClick={onOpenQrScanner}
          className={`w-full flex items-center justify-center gap-2.5 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-semibold rounded-2xl shadow-md hover:shadow-lg hover:shadow-blue-500/25 transition-all ${
            isCollapsed ? 'p-2.5' : 'px-4 py-2.5'
          }`}
          title={loc(language, 'QR સ્કેન કરો', 'QR स्कैन करें', 'Scan Payment QR')}
        >
          <QrCode className="w-5 h-5 shrink-0" />
          {!isCollapsed && (
            <span className="text-xs tracking-wide truncate">
              {loc(language, 'QR સ્કેન કરો', 'QR स्कैन करें', 'Scan Payment')}
            </span>
          )}
        </button>
      </div>

      {/* Navigation Tabs */}
      <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
        {tabs.map(tab => {
          const isActive = activeTab === tab.id;
          const Icon = tab.icon;
          const label = language === 'gu' ? tab.labelGu : language === 'hi' ? tab.labelHi : tab.labelEn;

          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              title={isCollapsed ? label : undefined}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl text-xs font-semibold transition-all group ${
                isActive
                  ? 'bg-blue-50 text-blue-700 shadow-xs border border-blue-200/60'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 border border-transparent'
              } ${isCollapsed ? 'justify-center' : 'justify-start'}`}
            >
              <div
                className={`p-1 rounded-xl transition-colors shrink-0 ${
                  isActive ? 'bg-blue-600 text-white' : 'text-slate-500 group-hover:text-slate-700'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'stroke-[2.5]' : 'stroke-[2]'}`} />
              </div>
              {!isCollapsed && (
                <span className="truncate flex-1 text-left">{label}</span>
              )}
              {!isCollapsed && isActive && (
                <span className="w-1.5 h-1.5 rounded-full bg-blue-600 shrink-0" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Cloud Sync Status Card */}
      <div className="p-3 border-t border-slate-100">
        <div
          onClick={isCollapsed && isPro && onTriggerSync ? onTriggerSync : undefined}
          title={
            !isCloudSyncEnabled
              ? 'Sync: OFF'
              : isSyncing
              ? 'Syncing...'
              : isCollapsed
              ? 'Cloud Synced (Click to Sync)'
              : 'Cloud Synced'
          }
          className={`rounded-2xl border transition-all ${
            isCollapsed ? 'p-2 flex items-center justify-center cursor-pointer' : 'p-2.5'
          } ${
            !isCloudSyncEnabled
              ? 'bg-slate-50 border-slate-200'
              : isSyncing
              ? 'bg-blue-50 border-blue-200'
              : 'bg-emerald-50/70 border-emerald-200/80'
          }`}
        >
          {isCollapsed ? (
            <div className="relative flex items-center justify-center">
              <Cloud
                className={`w-5 h-5 shrink-0 ${
                  !isCloudSyncEnabled
                    ? 'text-slate-400'
                    : isSyncing
                    ? 'text-blue-600 animate-spin'
                    : 'text-emerald-600'
                }`}
              />
              {isSyncing && (
                <RefreshCw className="w-2.5 h-2.5 text-blue-600 animate-spin absolute -top-1 -right-1" />
              )}
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Cloud
                  className={`w-4 h-4 shrink-0 ${
                    !isCloudSyncEnabled
                      ? 'text-slate-400'
                      : isSyncing
                      ? 'text-blue-600 animate-spin'
                      : 'text-emerald-600'
                  }`}
                />
                <span className="text-[11px] font-semibold text-slate-700 truncate">
                  {!isCloudSyncEnabled
                    ? 'Sync: OFF'
                    : isSyncing
                    ? loc(language, 'સિંક ચાલુ છે...', 'सिंक हो रहा है...', 'Syncing...')
                    : loc(language, 'ક્લાઉડ સુરક્ષિત', 'क्लाउड सुरक्षित', 'Cloud Synced')}
                </span>
              </div>
              {isPro && onTriggerSync && (
                <button
                  onClick={onTriggerSync}
                  disabled={isSyncing}
                  title="Sync Now"
                  className="p-1 hover:bg-white rounded-lg text-slate-500 hover:text-blue-600 transition-colors"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-blue-600' : ''}`} />
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Merchant Profile Footer */}
      <div className="p-3 border-t border-slate-100">
        <div
          onClick={onOpenAccountSwitcher}
          className={`flex items-center gap-2.5 p-2 rounded-2xl hover:bg-slate-100 cursor-pointer transition-colors ${
            isCollapsed ? 'justify-center' : ''
          }`}
          title={currentUser.businessName || currentUser.displayName}
        >
          {currentUser.photoUrl ? (
            <img
              src={currentUser.photoUrl}
              alt={currentUser.displayName}
              className="w-8 h-8 rounded-full border border-slate-200 object-cover shrink-0"
            />
          ) : (
            <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center text-xs shrink-0">
              {(currentUser.displayName || 'U').charAt(0)}
            </div>
          )}

          {!isCollapsed && (
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-slate-800 truncate">
                {currentUser.businessName || currentUser.displayName}
              </p>
              <p className="text-[10px] text-slate-500 truncate">{currentUser.email}</p>
            </div>
          )}

          {!isCollapsed && onOpenProModal && (
            <div
              onClick={e => {
                e.stopPropagation();
                onOpenProModal();
              }}
              className="p-1 hover:bg-amber-100 rounded-lg text-amber-600 transition-colors shrink-0"
            >
              <Crown className="w-3.5 h-3.5" />
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};
