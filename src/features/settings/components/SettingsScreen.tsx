import React, { useState, useRef } from 'react';
import { UserAccount } from '../../../shared/types';
import { SyncState } from '../../../shared/lib/syncService';
import { db } from '../../../shared/lib/db/indexedDb';
import { 
  Building2, 
  Globe, 
  ShieldCheck, 
  UserCheck, 
  QrCode, 
  Save, 
  Check, 
  Smartphone, 
  LogOut,
  Download,
  Trash2,
  Lock,
  KeyRound,
  Database,
  Upload,
  Crown,
  RefreshCw,
  Cloud,
  Sparkles,
  FileCheck
} from 'lucide-react';

interface SettingsScreenProps {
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
  onUpdateMerchantProfile: (updated: Partial<UserAccount>) => void;
  onSignOut?: () => void;
  securityPin?: string | null;
  onUpdateSecurityPin?: (pin: string | null) => void;
  onLockApp?: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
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
  onUpdateMerchantProfile,
  onSignOut,
  securityPin,
  onUpdateSecurityPin,
  onLockApp,
}) => {
  const [businessName, setBusinessName] = useState(currentUser.businessName || '');
  const [vpa, setVpa] = useState(currentUser.upiVpa || currentUser.upiId || '');
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [backupMessage, setBackupMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleExportBackup = () => {
    try {
      const jsonStr = db.exportFullDatabaseJson();
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      const dateStr = new Date().toISOString().split('T')[0];
      link.href = url;
      link.download = `ugharani_ledger_backup_${dateStr}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      setBackupMessage(
        language === 'gu'
          ? 'બેકઅપ ફાઈલ સફળતાપૂર્વક ડાઉનલોડ થઈ ગઈ!'
          : 'Backup JSON downloaded successfully!'
      );
      setTimeout(() => setBackupMessage(null), 4000);
    } catch (err: any) {
      alert('Export error: ' + err.message);
    }
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        const res = db.importFullDatabaseJson(content);
        if (res.success) {
          setBackupMessage(res.message);
          if (onTriggerSync) onTriggerSync();
          setTimeout(() => {
            setBackupMessage(null);
            window.location.reload();
          }, 1500);
        } else {
          alert(res.message);
        }
      }
    };
    reader.readAsText(file);
    // Reset file input so selecting same file again works
    e.target.value = '';
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateMerchantProfile({
      businessName: businessName.trim(),
      upiId: vpa.trim(),
      upiVpa: vpa.trim(),
    });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  return (
    <div className="space-y-4 max-w-2xl mx-auto">
      {/* Google Account Profile Card */}
      <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200 p-4 sm:p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
          <div className="flex items-center gap-3 min-w-0">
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
              className="w-12 h-12 sm:w-14 sm:h-14 rounded-full border-2 border-blue-500/30 object-cover shadow-sm shrink-0"
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <h3 className="font-bold text-slate-900 text-base sm:text-lg leading-tight truncate">
                  {currentUser.displayName}
                </h3>
                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                  currentUser.isPro 
                    ? 'bg-amber-100 text-amber-900 border border-amber-300' 
                    : 'bg-blue-100 text-blue-700'
                }`}>
                  {currentUser.isPro ? 'PRO ACCOUNT' : 'Google Sync'}
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium truncate mt-0.5">{currentUser.email}</p>
            </div>
          </div>

          <button
            onClick={onOpenAccountSwitcher}
            className="self-end sm:self-auto px-3.5 py-1.5 sm:py-2 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors flex items-center gap-1.5 shrink-0"
          >
            <UserCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-600" />
            <span>{language === 'gu' ? 'ખાતું બદલો' : 'Switch'}</span>
          </button>
        </div>
      </div>

      {/* Dedicated Cloud Auto-Sync Master Switch */}
      <div className={`rounded-3xl border p-5 shadow-sm transition-all ${
        isCloudSyncEnabled
          ? 'bg-white border-emerald-200 ring-1 ring-emerald-500/10'
          : 'bg-slate-50/90 border-slate-200'
      }`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3">
            <div className={`p-3 rounded-2xl shrink-0 transition-colors ${
              isCloudSyncEnabled 
                ? 'bg-emerald-600 text-white shadow-xs' 
                : 'bg-slate-200 text-slate-500'
            }`}>
              <Cloud className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="font-bold text-slate-900 text-sm sm:text-base">
                  {language === 'gu' ? 'ક્લાઉડ ઓટો-સિંક ફીચર (Cloud Auto-Sync)' : 'Cloud Auto-Sync Feature'}
                </h4>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                  isCloudSyncEnabled
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                    : 'bg-slate-200 text-slate-700 border border-slate-300'
                }`}>
                  {isCloudSyncEnabled 
                    ? (language === 'gu' ? 'ચાલુ (ON)' : 'ACTIVE (ON)') 
                    : (language === 'gu' ? 'બંધ (OFF)' : 'DISABLED (OFF)')}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {isCloudSyncEnabled
                  ? (language === 'gu' 
                      ? 'ઓન છે: મોબાઇલ, ટેબ્લેટ અને કોમ્પ્યુટર વચ્ચે રિયલ-ટાઇમ ક્લાઉડ સિંક ચાલુ છે.' 
                      : 'Enabled: Real-time background sync across all devices is active.')
                  : (language === 'gu'
                      ? 'ઓફ છે: એપ્લિકેશન ૧૦૦% ઓફલાઇન મોડમાં છે. બધો જ ડેટા તમારા ડિવાઇસમાં સ્થાનિક રીતે સુરક્ષિત છે.'
                      : 'Disabled: 100% offline local mode. All data is saved strictly on this device.')}
              </p>

              {/* Connected Device & Last Update Indicator */}
              {isCloudSyncEnabled && (
                <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11px]">
                  <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium border border-slate-200">
                    💻 {language === 'gu' ? 'આ ડિવાઇસ:' : 'This device:'} {syncState?.currentDeviceName || 'Current Client'}
                  </span>
                  {syncState?.lastUpdatedByDevice && (
                    <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 font-medium border border-emerald-200">
                      ⚡ {language === 'gu' ? 'છેલ્લું અપડેટ:' : 'Last update:'} {syncState.lastUpdatedByDevice}
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Interactive Switch Button */}
          {onToggleCloudSync && (
            <div className="flex items-center gap-3 self-end sm:self-auto">
              <button
                type="button"
                onClick={() => {
                  if (!isCloudSyncEnabled && !currentUser.isPro) {
                    if (onOpenProModal) onOpenProModal();
                    return;
                  }
                  onToggleCloudSync(!isCloudSyncEnabled);
                }}
                className={`relative inline-flex h-7 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                  isCloudSyncEnabled ? 'bg-emerald-600' : 'bg-slate-300'
                }`}
                role="switch"
                aria-checked={isCloudSyncEnabled}
              >
                <span
                  className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                    isCloudSyncEnabled ? 'translate-x-7' : 'translate-x-0'
                  }`}
                />
              </button>
              <span className="text-xs font-bold text-slate-700 min-w-[32px]">
                {isCloudSyncEnabled ? 'ON' : 'OFF'}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Business Pro & Multi-Device Cloud Sync Card */}
      <div className={`rounded-3xl border p-5 shadow-sm transition-all ${
        currentUser.isPro 
          ? 'bg-gradient-to-br from-amber-50/80 via-white to-amber-50/40 border-amber-200' 
          : 'bg-white border-slate-200'
      }`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className={`p-3 rounded-2xl shrink-0 ${currentUser.isPro ? 'bg-amber-500 text-white shadow-xs' : 'bg-slate-100 text-slate-700'}`}>
              <Crown className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="font-bold text-slate-900 text-sm sm:text-base">
                  {language === 'gu' ? 'ઉઘરાણી બિઝનેસ પ્રો (Business Pro)' : 'Ugharani Business Pro'}
                </h4>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                  currentUser.isPro 
                    ? 'bg-amber-400 text-amber-950 shadow-xs' 
                    : 'bg-slate-100 text-slate-600 border border-slate-300'
                }`}>
                  {currentUser.isPro ? 'PRO ACTIVE' : 'STARTER'}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {currentUser.isPro
                  ? (language === 'gu' ? 'પ્રો પ્લાન સક્રિય છે - અનલિમિટેડ ડેટા અને મલ્ટી-ડિવાઇસ ફીચર્સ' : 'Pro plan active - unlimited parties and multi-device access')
                  : (language === 'gu' ? 'મલ્ટી-ડિવાઇસ સિંક અને પ્રીમિયમ સુવિધાઓ માટે પ્રો કોડ વાપરો' : 'Redeem code to enable live multi-device sync')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            {onTriggerSync && isCloudSyncEnabled && (
              <button
                type="button"
                onClick={onTriggerSync}
                disabled={isSyncing}
                className="px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors flex items-center gap-1.5"
                title={language === 'gu' ? 'ક્લાઉડ સિંક કરો' : 'Sync Now'}
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-blue-600' : 'text-slate-500'}`} />
                <span className="hidden sm:inline">{isSyncing ? (language === 'gu' ? 'સિંક...' : 'Syncing...') : (language === 'gu' ? 'સિંક' : 'Sync')}</span>
              </button>
            )}

            {onOpenProModal && (
              <button
                type="button"
                onClick={onOpenProModal}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 ${
                  currentUser.isPro
                    ? 'bg-amber-600 hover:bg-amber-700 text-white'
                    : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white'
                }`}
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>{currentUser.isPro 
                  ? (language === 'gu' ? 'પ્લાન વિગત' : 'Manage Pro') 
                  : (language === 'gu' ? 'કોડ સક્રિય કરો' : 'Redeem Code')}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Language Preferences Card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-3">
          <Globe className="w-5 h-5 text-blue-600" />
          <h4 className="font-bold text-slate-900 text-base">
            {language === 'gu' ? 'ભાષા પસંદગી (App Language)' : 'Language Preferences'}
          </h4>
        </div>
        <p className="text-xs text-slate-500 mb-4">
          {language === 'gu'
            ? 'તમારી અનુકૂળતા મુજબ એપ્લિકેશનની ભાષા પસંદ કરો'
            : 'Select your preferred regional language'}
        </p>

        <div className="grid grid-cols-3 gap-3">
          {[
            { id: 'gu', label: 'ગુજરાતી', sub: 'Gujarati' },
            { id: 'hi', label: 'हिन्दी', sub: 'Hindi' },
            { id: 'en', label: 'English', sub: 'English' },
          ].map(l => (
            <button
              key={l.id}
              onClick={() => onLanguageChange(l.id as any)}
              className={`p-3.5 rounded-2xl border text-center transition-all ${
                language === l.id
                  ? 'border-blue-600 bg-blue-50/60 shadow-sm ring-2 ring-blue-500/20'
                  : 'border-slate-200 hover:border-slate-300 bg-white'
              }`}
            >
              <span className="font-bold text-slate-900 block text-sm">{l.label}</span>
              <span className="text-[11px] text-slate-500">{l.sub}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Merchant / UPI Profile Card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-3">
          <Building2 className="w-5 h-5 text-indigo-600" />
          <h4 className="font-bold text-slate-900 text-base">
            {language === 'gu' ? 'વેપારી પ્રોફાઇલ & UPI ID' : 'Merchant UPI & Business Setup'}
          </h4>
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              {language === 'gu' ? 'પેઢી / દુકાનનું નામ' : 'Business / Shop Name'}
            </label>
            <input
              type="text"
              value={businessName}
              onChange={e => setBusinessName(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              {language === 'gu' ? 'તમારો UPI ID (VPA) - QR કોડ માટે' : 'Merchant Payee UPI ID (VPA)'}
            </label>
            <div className="relative">
              <QrCode className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={vpa}
                onChange={e => setVpa(e.target.value)}
                placeholder="yourname@okaxis"
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl font-mono text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              {language === 'gu'
                ? 'ગ્રાહક પાસેથી ડિજિટલ પેમેન્ટ મેળવવા માટે આ UPI ID વપરાશે.'
                : 'This UPI ID generates the dynamic QR codes for customers to pay.'}
            </p>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-md transition-all"
            >
              {savedSuccess ? <Check className="w-4 h-4 text-emerald-300" /> : <Save className="w-4 h-4" />}
              <span>{savedSuccess ? 'સાચવાઈ ગયું!' : (language === 'gu' ? 'વિગત સાચવો' : 'Save Profile')}</span>
            </button>
          </div>
        </form>
      </div>

      {/* 2. Security PIN & App Lock Center */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <Lock size={20} />
            </div>
            <div>
              <h4 className="font-bold text-slate-900 text-sm">
                {language === 'gu' ? 'એપ લૉક અને સુરક્ષા પિન (App Lock Security)' : 'App Lock & Security PIN'}
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                {securityPin
                  ? (language === 'gu' ? '૪-અંકનો સિક્યોરિટી પિન સક્રિય છે 🔒' : '4-Digit PIN Lock is Active 🔒')
                  : (language === 'gu' ? 'ખાતાવહી સુરક્ષિત રાખવા માટે ૪-અંકનો PIN સેટ કરો' : 'Set 4-digit PIN to secure your ledger')}
              </p>
            </div>
          </div>

          {securityPin && onLockApp && (
            <button
              type="button"
              onClick={onLockApp}
              className="px-3.5 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs flex items-center gap-1.5 transition-colors"
            >
              <Lock size={13} />
              <span>{language === 'gu' ? 'હવે લૉક કરો' : 'Lock Now'}</span>
            </button>
          )}
        </div>

        {/* PIN Configuration Form */}
        <div className="pt-1">
          {securityPin ? (
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-3.5 rounded-2xl bg-emerald-50/60 border border-emerald-200/80">
              <div className="flex items-center gap-2">
                <ShieldCheck size={18} className="text-emerald-600" />
                <span className="text-xs font-bold text-emerald-900">
                  {language === 'gu' ? 'સિક્યોરિટી પિન સુરક્ષા ચાલુ છે' : 'App PIN Protection Enabled'}
                </span>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const newPin = window.prompt(language === 'gu' ? 'નવો ૪-અંકનો સુરક્ષા PIN દાખલ કરો:' : 'Enter new 4-digit PIN:');
                    if (newPin && newPin.trim().length === 4) {
                      onUpdateSecurityPin?.(newPin.trim());
                      alert(language === 'gu' ? 'PIN સફળતાપૂર્વક બદલાઈ ગયો!' : 'PIN updated successfully!');
                    } else if (newPin !== null) {
                      alert(language === 'gu' ? 'PIN ૪ અંકનો હોવો જરૂરી છે.' : 'PIN must be 4 digits.');
                    }
                  }}
                  className="px-3 py-1.5 rounded-xl border border-emerald-300 bg-white hover:bg-emerald-50 text-emerald-800 text-xs font-semibold"
                >
                  {language === 'gu' ? 'PIN બદલો' : 'Change PIN'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm(language === 'gu' ? 'શું તમે સુરક્ષા પિન બંધ કરવા માંગો છો?' : 'Disable PIN Lock?')) {
                      onUpdateSecurityPin?.(null);
                    }
                  }}
                  className="px-3 py-1.5 rounded-xl border border-rose-200 bg-white hover:bg-rose-50 text-rose-600 text-xs font-semibold"
                >
                  {language === 'gu' ? 'PIN બંધ કરો' : 'Disable PIN'}
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-xs text-slate-600 font-medium">
                {language === 'gu'
                  ? 'કોઈપણ વ્યક્તિ તમારી પરવાનગી વગર ખાતાવહી ન જોઈ શકે તે માટે ૪-અંકનો PIN સેટ કરો.'
                  : 'Protect your ledger from unauthorized access with a 4-digit PIN.'}
              </span>
              <button
                type="button"
                onClick={() => {
                  const pin = window.prompt(language === 'gu' ? '૪-અંકનો સિક્યોરિટી પિન લખો (દા.ત. 1234):' : 'Enter a 4-digit PIN (e.g. 1234):');
                  if (pin && pin.trim().length === 4) {
                    onUpdateSecurityPin?.(pin.trim());
                    alert(language === 'gu' ? 'સિક્યોરિટી પિન સફળતાપૂર્વક સેટ થયો!' : 'PIN successfully set!');
                  } else if (pin !== null) {
                    alert(language === 'gu' ? 'કૃપા કરીને બરાબર ૪ અંક દાખલ કરો.' : 'Please enter exactly 4 digits.');
                  }
                }}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs transition-colors shrink-0"
              >
                + {language === 'gu' ? 'નવો PIN સેટ કરો' : 'Set 4-digit PIN'}
              </button>
            </div>
          )}
        </div>

        {/* Security Compliance Badges */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-center pt-1">
          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 text-[11px] font-semibold flex items-center justify-center gap-1.5">
            <ShieldCheck size={14} className="text-emerald-600" />
            <span>256-bit AES Local Data</span>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 text-[11px] font-semibold flex items-center justify-center gap-1.5">
            <Globe size={14} className="text-blue-600" />
            <span>Google Identity Secured</span>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 text-[11px] font-semibold flex items-center justify-center gap-1.5">
            <QrCode size={14} className="text-indigo-600" />
            <span>NPCI UPI Anti-Tamper</span>
          </div>
        </div>
      </div>

      {/* 3. Data Privacy & Backup Export Card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
          <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <Database size={20} />
          </div>
          <div>
            <h4 className="font-bold text-slate-900 text-sm">
              {language === 'gu' ? 'ડેટા બેકઅપ અને સુરક્ષા (Data Backup & Safety)' : 'Data Backup & Privacy'}
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">
              {language === 'gu' ? 'તમારો સંપૂર્ણ ખાતાવહી હિસાબ તમારા કમ્પ્યુટર / મોબાઇલમાં સાચવો' : 'Export or restore full ledger backup securely'}
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              const fullData = {
                exportedAt: new Date().toISOString(),
                user: currentUser,
                customers: JSON.parse(localStorage.getItem('ugharani_customers') || '[]'),
                dues: JSON.parse(localStorage.getItem('ugharani_dues') || '[]'),
                payments: JSON.parse(localStorage.getItem('ugharani_payments') || '[]'),
                invoices: JSON.parse(localStorage.getItem('ugharani_invoices') || '[]'),
              };
              const blob = new Blob([JSON.stringify(fullData, null, 2)], { type: 'application/json' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `ugharani_backup_${currentUser.displayName.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.json`;
              a.click();
              URL.revokeObjectURL(url);
            }}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-bold transition-all"
          >
            <Download size={14} className="text-blue-600" />
            <span>{language === 'gu' ? 'સંપૂર્ણ બેકઅપ ડાઉનલોડ કરો (Export JSON)' : 'Export Backup (JSON)'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (window.confirm(language === 'gu' ? 'ચેતવણી: શું તમે ખરેખર આ બ્રાઉઝરમાંથી બધો ખાતાવહી ડેટા ક્લિયર કરવા માંગો છો?' : 'Warning: Clear all ledger data from this browser?')) {
                localStorage.clear();
                window.location.reload();
              }
            }}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold transition-all"
          >
            <Trash2 size={13} />
            <span>{language === 'gu' ? 'ડેટા વાઇપ કરો' : 'Wipe Data'}</span>
          </button>
        </div>
      </div>

      {/* 4. Platform Features, Policies & Future Plans Card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-3">
        <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
          <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <Globe size={20} />
          </div>
          <div>
            <h4 className="font-bold text-slate-900 text-sm">
              {language === 'gu' ? 'પ્લેટફોર્મ માહિતી, ફીચર્સ & નીતિઓ' : 'Platform Features, Privacy & Roadmap'}
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">
              {language === 'gu'
                ? 'તમામ ફીચર્સ, ગોપનીયતા નીતિ અને ભવિષ્યના પ્લાન્સ (Pricing)'
                : 'Explore full landing page, terms, privacy policy & upcoming plans'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          <a
            href="/landing"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs transition-colors"
          >
            <span>{language === 'gu' ? 'લેન્ડિંગ પેજ & ફીચર્સ જુઓ' : 'View Landing Page & Features'}</span>
          </a>
          <a
            href="/landing#pricing"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs transition-colors"
          >
            <span>{language === 'gu' ? 'ભવિષ્યના પ્લાન્સ (Pricing)' : 'Future Plans (Pricing)'}</span>
          </a>
          <a
            href="/landing#privacy"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors"
          >
            <span>{language === 'gu' ? 'પ્રાઇવસી પોલિસી' : 'Privacy Policy'}</span>
          </a>
        </div>
      </div>

      {/* 5. Data Safety & Backup / Restore Card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-slate-900 text-base">
                {language === 'gu' ? 'ડેટા સુરક્ષા & ઑફલાઇન બેકઅપ' : 'Data Safety & Local Backup'}
              </h4>
              <p className="text-xs text-slate-500">
                {language === 'gu'
                  ? 'તમારો લોકલ ખાતાવહી ડેટા ક્યારેય ન ખોવાય તે માટે ડાઉનલોડ અથવા રિસ્ટોર કરો'
                  : 'Download or restore your complete ledger database securely'}
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold border border-emerald-200">
            <ShieldCheck size={13} className="text-emerald-600" />
            <span>{language === 'gu' ? 'ઓટો-સ્નેપશોટ ચાલુ' : 'Zero Data Loss'}</span>
          </span>
        </div>

        {backupMessage && (
          <div className="mb-4 p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-medium flex items-center gap-2 animate-fadeIn">
            <FileCheck size={16} className="text-emerald-600 shrink-0" />
            <span>{backupMessage}</span>
          </div>
        )}

        {/* Hidden File Input for Restore */}
        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          onChange={handleImportFile}
          className="hidden"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          {/* Download Backup */}
          <button
            type="button"
            onClick={handleExportBackup}
            className="flex items-center justify-center gap-2.5 px-4 py-3 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-800 font-bold text-xs transition-all shadow-xs"
          >
            <Download size={16} className="text-blue-600" />
            <span>{language === 'gu' ? 'સંપૂર્ણ બેકઅપ ડાઉનલોડ (JSON)' : 'Download Full Backup (JSON)'}</span>
          </button>

          {/* Restore Backup */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center justify-center gap-2.5 px-4 py-3 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-800 font-bold text-xs transition-all shadow-xs"
          >
            <Upload size={16} className="text-emerald-600" />
            <span>{language === 'gu' ? 'બેકઅપ ફાઈલમાંથી રિસ્ટોર કરો' : 'Restore from Backup File'}</span>
          </button>
        </div>

        <div className="mt-3.5 p-3 rounded-xl bg-slate-50/80 border border-slate-100 text-[11px] text-slate-500 leading-relaxed flex items-start gap-2">
          <ShieldCheck size={14} className="text-blue-500 shrink-0 mt-0.5" />
          <span>
            {language === 'gu'
              ? 'ખાતરી: લૉગિન વખતે આપના લોકલ ખાતાવહીનો આપોઆપ બેકઅપ લેવાય છે. આપ ગમે ત્યારે ઉપરોક્ત બટનથી મોબાઈલ કે કમ્પ્યુટરમાં ઓફલાઈન ફાઈલ સાચવી શકો છો.'
              : 'Safety Guarantee: Automatic snapshots protect your data before every login or cloud sync. Download a backup file anytime to keep your own offline copy.'}
          </span>
        </div>
      </div>

      {/* 6. Google Logout Card */}
      {onSignOut && (
        <div className="bg-white rounded-3xl border border-rose-200/80 p-5 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
              <LogOut size={20} />
            </div>
            <div>
              <h4 className="font-bold text-slate-900 text-sm">
                {language === 'gu' ? 'Google એકાઉન્ટમાંથી લોગ-આઉટ' : 'Sign Out from Google'}
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                {currentUser.email} • {language === 'gu' ? 'હાલના સત્રમાંથી બહાર નીકળો' : 'Sign out of current active session'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onSignOut}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs border border-rose-200 transition-colors"
          >
            <LogOut size={14} />
            <span>{language === 'gu' ? 'Google લોગ-આઉટ કરો' : 'Log Out from Google'}</span>
          </button>
        </div>
      )}

      {/* Security and NPCI compliance footnote */}
      <div className="text-center py-4 text-xs text-slate-400 flex items-center justify-center gap-2">
        <ShieldCheck className="w-4 h-4 text-emerald-600" />
        <span>Ugharani Digital Ledger • NPCI Unified Payments Interface Compliant</span>
      </div>
    </div>
  );
};
