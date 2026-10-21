import React from 'react';
import { UserAccount } from '../types';
import { ShieldCheck, Cloud, Globe, ChevronDown, LogOut } from 'lucide-react';

interface TopNavbarProps {
  currentUser: UserAccount;
  language: 'gu' | 'hi' | 'en';
  onLanguageChange: (lang: 'gu' | 'hi' | 'en') => void;
  onOpenAccountSwitcher: () => void;
  onSignOut?: () => void;
}

export const TopNavbar: React.FC<TopNavbarProps> = ({
  currentUser,
  language,
  onLanguageChange,
  onOpenAccountSwitcher,
  onSignOut,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        {/* Brand / Logo - always links to Landing Page / */}
        <a href="/" className="flex items-center gap-2.5 hover:opacity-95 transition-opacity cursor-pointer">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
            <span className="font-extrabold text-lg tracking-tight">ઉ</span>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="font-extrabold text-slate-900 text-lg tracking-tight">
                {language === 'gu' ? 'ઉઘરાણી' : 'Ugharani'}
              </h1>
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                PRO
              </span>
            </div>
            <p className="text-[11px] text-slate-500 hidden sm:block">
              {language === 'gu' ? 'ડિજિટલ ખાતાવહી અને ચુકવણી કેન્દ્ર' : 'Digital Ledger & Verification'}
            </p>
          </div>
        </a>

        {/* Right Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Google Sync Pill Badge */}
          <div className="hidden md:flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <Cloud className="w-3.5 h-3.5" />
            <span>Google Auto-Sync</span>
          </div>

          {/* Landing / Features Link */}
          <a
            href="/"
            className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-semibold transition-colors"
            title="Landing Page & Features"
          >
            <span>{language === 'gu' ? 'મુખ્ય પેજ / વિશે' : 'Home / About'}</span>
          </a>

          {/* Language selector toggle */}
          <div className="relative flex items-center bg-slate-100 rounded-xl p-0.5 border border-slate-200">
            {(['gu', 'hi', 'en'] as const).map(l => (
              <button
                key={l}
                onClick={() => onLanguageChange(l)}
                className={`px-2 py-1 rounded-lg text-xs font-semibold transition-all ${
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
            className="flex items-center gap-2 p-1 pl-2 sm:pr-2.5 rounded-full border border-slate-200 hover:border-slate-300 hover:bg-slate-50 transition-all shadow-xs"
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
              className="w-7 h-7 rounded-full object-cover border border-blue-500/40"
            />
            <span className="text-xs font-semibold text-slate-700 hidden sm:inline max-w-[100px] truncate">
              {currentUser.displayName.split(' ')[0]}
            </span>
            <ChevronDown className="w-3 h-3 text-slate-400" />
          </button>

          {/* Direct Google Log Out Action */}
          {onSignOut && (
            <button
              onClick={onSignOut}
              className="flex items-center gap-1.5 py-1.5 px-2.5 rounded-full border border-rose-200 text-rose-600 hover:bg-rose-50 hover:border-rose-300 text-xs font-semibold transition-all shadow-xs"
              title={language === 'gu' ? 'Google લોગ-આઉટ (Sign Out)' : 'Log Out from Google'}
            >
              <LogOut size={13} />
              <span className="hidden md:inline">
                {language === 'gu' ? 'લોગ-આઉટ' : 'Log Out'}
              </span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
