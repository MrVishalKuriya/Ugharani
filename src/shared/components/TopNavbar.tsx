import React from 'react';
import { UserAccount } from '../types';
import { SyncState } from '../lib/syncService';
import { Crown, Cloud, RefreshCw, ChevronDown, LogOut, Sparkles } from 'lucide-react';
import { loc, AppLanguage } from '../utils/localeStrings';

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
  onToggleCloudSync,
  onSignOut,
}) => {
  const isPro = Boolean(currentUser.isPro);

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-2 sm:px-4 h-14 sm:h-16 flex items-center justify-between gap-1.5 sm:gap-4">
        {/* Brand / Logo */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <a href="/" className="flex items-center gap-1.5 sm:gap-2.5 hover:opacity-95 transition-opacity cursor-pointer">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20 shrink-0">
              <span className="font-extrabold text-base sm:text-lg tracking-tight">ઉ</span>
            </div>
            <div>
              <div className="flex items-center gap-1">
                <h1 className="font-extrabold text-slate-900 text-sm sm:text-lg tracking-tight">
                  {loc(language, 'ઉઘરાણી', 'उघराणी', 'Ugharani')}
                </h1>
              </div>
              <p className="text-[10px] sm:text-[11px] text-slate-500 hidden md:block">
                {loc(language, 'ડિજિટલ ખાતાવહી અને ચુકવણી કેન્દ્ર', 'डिजिटल बहीखाता एवं भुगतान केंद्र', 'Digital Ledger & Verification')}
              </p>
            </div>
          </a>

          {/* Pro / Starter Plan Badge Button */}
          {onOpenProModal && (
            <button
              onClick={onOpenProModal}
              className={`flex items-center gap-1 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider transition-all shadow-xs shrink-0 ${
                isPro
                  ? 'bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-900 hover:brightness-105 border border-amber-300'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300'
              }`}
              title={loc(language, 'પ્લાન વિગતો અને એક્ટિવેશન કોડ', 'प्लान विवरण एवं एक्टिवेशन कोड', 'Subscription & Activation Code')}
            >
              {isPro ? (
                <>
                  <Crown size={11} className="text-amber-950 sm:w-3 sm:h-3" />
                  <span>PRO</span>
                  <Sparkles size={10} className="text-amber-950 hidden sm:inline" />
                </>
              ) : (
                <>
                  <span className="hidden sm:inline">STARTER</span>
                  <span className="text-[9px] px-1 rounded bg-amber-400 text-slate-900 font-black">PRO</span>
                </>
              )}
            </button>
          )}
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {/* Mobile compact Sync Icon Button */}
          <button
            onClick={isPro && onTriggerSync ? onTriggerSync : onOpenProModal}
            disabled={isSyncing}
            className={`flex md:hidden p-1.5 rounded-full border transition-all ${
              !isCloudSyncEnabled
                ? 'bg-slate-100 border-slate-300 text-slate-400'
                : isSyncing
                ? 'bg-blue-50 border-blue-300 text-blue-600'
                : isPro
                ? 'bg-emerald-50 border-emerald-300 text-emerald-600'
                : 'bg-blue-50 border-blue-200 text-blue-600'
            }`}
            title={!isCloudSyncEnabled ? 'Sync: OFF' : 'Cloud Sync'}
          >
            {isSyncing ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-blue-600" />
            ) : (
              <div className="relative">
                <Cloud className="w-3.5 h-3.5" />
                <span className={`w-1.5 h-1.5 rounded-full absolute -top-0.5 -right-0.5 ${
                  !isCloudSyncEnabled ? 'bg-slate-400' : isPro ? 'bg-emerald-500 animate-pulse' : 'bg-blue-500'
                }`} />
              </div>
            )}
          </button>

          {/* Desktop Real-time Cloud Sync Pill Badge */}
          <button
            id="tour-sync-badge"
            onClick={onTriggerSync || onOpenProModal}
            disabled={isSyncing}
            className={`hidden md:flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-all shadow-xs ${
              !isCloudSyncEnabled
                ? 'bg-slate-100 border border-slate-300 text-slate-600 hover:bg-slate-200'
                : isSyncing
                ? 'bg-blue-50 border border-blue-300 text-blue-700'
                : isPro
                ? 'bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-emerald-100'
                : 'bg-blue-50 border border-blue-200 text-blue-700 hover:bg-blue-100'
            }`}
            title={
              !isCloudSyncEnabled
                ? loc(language, 'ક્લાઉડ સિંક બંધ છે (ક્લિક કરી ચાલુ કરો)', 'क्लाउड सिंक बंद है (चालू करने के लिए क्लिक करें)', 'Cloud Sync is OFF (Click to manage)')
                : syncState?.lastUpdatedByDevice
                ? `${loc(language, 'છેલ્લું અપડેટ:', 'अंतिम अपडेट:', 'Last update from:')} ${syncState.lastUpdatedByDevice} • ${loc(language, 'આ ડિવાઇસ:', 'यह डिवाइस:', 'This device:')} ${syncState.currentDeviceName || 'Current'}`
                : loc(language, 'ક્લાઉડ સિંક કરવા ક્લિક કરો', 'क्लाउड से सिंक करने हेतु क्लिक करें', 'Click to Sync with Cloud')
            }
          >
            {isSyncing ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-blue-600" />
            ) : !isCloudSyncEnabled ? (
              <span className="w-2 h-2 rounded-full bg-slate-400" />
            ) : (
              <span className={`w-2 h-2 rounded-full ${isPro ? 'bg-emerald-500 animate-pulse' : 'bg-blue-500 animate-pulse'}`} />
            )}
            <Cloud className={`w-3.5 h-3.5 ${!isCloudSyncEnabled ? 'text-slate-400' : 'text-blue-600'}`} />
            <span>
              {!isCloudSyncEnabled
                ? loc(language, 'સિંક બંધ છે (OFF)', 'सिंक बंद है (OFF)', 'Sync: OFF')
                : isSyncing 
                ? loc(language, 'સિંક થઈ રહ્યું છે...', 'सिंक हो रहा है...', 'Syncing...') 
                : syncState?.lastUpdatedByDevice && syncState.lastUpdatedByDevice !== 'This Device'
                ? `⚡ ${syncState.lastUpdatedByDevice}`
                : loc(language, 'લાઇવ સિંક ચાલુ', 'लाइव सिंक चालू', 'Live Sync Active')}
            </span>
          </button>

          {/* Landing / Features Link */}
          <a
            href="/"
            className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-semibold transition-colors"
            title="Landing Page & Features"
          >
            <span>{loc(language, 'મુખ્ય પેજ', 'होम', 'Home')}</span>
          </a>

          {/* Language selector toggle */}
          <div className="relative flex items-center bg-slate-100 rounded-lg sm:rounded-xl p-0.5 border border-slate-200 shrink-0">
            {(['gu', 'hi', 'en'] as const).map(l => (
              <button
                key={l}
                onClick={() => onLanguageChange(l)}
                className={`px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-md sm:rounded-lg text-[11px] sm:text-xs font-semibold transition-all ${
                  language === l
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {l === 'gu' ? 'ગુ' : l === 'hi' ? 'हि' : 'EN'}
              </button>
            ))}
          </div>

          {/* Account Switcher Avatar Pill */}
          <button
            onClick={onOpenAccountSwitcher}
            className="flex items-center gap-1 sm:gap-2 p-0.5 pl-1 sm:pl-2 sm:pr-2.5 rounded-full border border-slate-200 hover:border-slate-300 hover:bg-slate-50 transition-all shadow-xs shrink-0"
            title="Google Account Switcher"
          >
            <img
              src={currentUser.photoUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser.displayName)}&background=1a73e8&color=fff`}
              referrerPolicy="no-referrer"
              crossOrigin="anonymous"
              onError={e => {
                const fallbackUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser.displayName)}&background=1a73e8&color=fff`;
                if (e.currentTarget.src !== fallbackUrl) {
                  e.currentTarget.src = fallbackUrl;
                }
              }}
              alt={currentUser.displayName}
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-full object-cover border border-blue-500/40"
            />
            <span className="text-xs font-semibold text-slate-700 hidden sm:inline max-w-[100px] truncate">
              {currentUser.displayName.split(' ')[0]}
            </span>
            <ChevronDown className="w-3 h-3 text-slate-400 hidden sm:inline" />
          </button>

          {/* Direct Google Log Out Action */}
          {onSignOut && (
            <button
              onClick={onSignOut}
              className="flex items-center gap-1.5 py-1.5 px-2.5 rounded-full border border-rose-200 text-rose-600 hover:bg-rose-50 hover:border-rose-300 text-xs font-semibold transition-all shadow-xs"
              title={loc(language, 'Google લોગ-આઉટ (Sign Out)', 'Google लॉग-आउट (Sign Out)', 'Log Out from Google')}
            >
              <LogOut size={13} />
              <span className="hidden md:inline">
                {loc(language, 'લોગ-આઉટ', 'लॉग-आउट', 'Log Out')}
              </span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
