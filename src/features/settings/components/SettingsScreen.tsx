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
import { loc, AppLanguage } from '../../../shared/utils/localeStrings';
import { SpotlightCard } from '../../../shared/components/SpotlightCard';
import { MagneticButton } from '../../../shared/components/MagneticButton';

interface SettingsScreenProps {
  currentUser: UserAccount;
  language: AppLanguage;
  onLanguageChange: (lang: AppLanguage) => void;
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
        loc(
          language,
          'બેકઅપ ફાઈલ સફળતાપૂર્વક ડાઉનલોડ થઈ ગઈ!',
          'बैकअप फाइल सफलतापूर्वक डाउनलोड हो गई!',
          'Backup JSON downloaded successfully!'
        )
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
    <div className="space-y-4 max-w-2xl mx-auto animate-fadeIn">
      {/* Google Account Profile Card */}
      <SpotlightCard variant="blue" className="p-4 sm:p-6 shadow-xs">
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

          <MagneticButton
            onClick={onOpenAccountSwitcher}
            className="self-end sm:self-auto px-4 py-2 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 active:scale-95 shadow-xs"
          >
            <UserCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-600" />
            <span>{loc(language, 'ખાતું બદલો', 'खाता बदलें', 'Switch')}</span>
          </MagneticButton>
        </div>
      </SpotlightCard>

      {/* Dedicated Cloud Auto-Sync Master Switch */}
      <SpotlightCard
        variant={isCloudSyncEnabled ? 'emerald' : 'default'}
        className={`p-5 shadow-xs transition-all ${
          isCloudSyncEnabled
            ? 'border-emerald-200'
            : 'border-slate-200'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3">
            <div className={`p-3 rounded-2xl shrink-0 transition-colors ${
              isCloudSyncEnabled 
                ? 'bg-emerald-600 text-white shadow-md' 
                : 'bg-slate-200 text-slate-500'
            }`}>
              <Cloud className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="font-bold text-slate-900 text-sm sm:text-base">
                  {loc(language, 'ક્લાઉડ ઓટો-સિંક ફીચર (Cloud Auto-Sync)', 'क्लाउड ऑटो-सिंक फीचर (Cloud Auto-Sync)', 'Cloud Auto-Sync Feature')}
                </h4>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                  isCloudSyncEnabled
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                    : 'bg-slate-200 text-slate-700 border border-slate-300'
                }`}>
                  {isCloudSyncEnabled 
                    ? loc(language, 'ચાલુ (ON)', 'चालू (ON)', 'ACTIVE (ON)') 
                    : loc(language, 'બંધ (OFF)', 'बंद (OFF)', 'DISABLED (OFF)')}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {isCloudSyncEnabled
                  ? loc(
                      language,
                      'ઓન છે: મોબાઇલ, ટેબ્લેટ અને કોમ્પ્યુટર વચ્ચે રિયલ-ટાઇમ ક્લાઉડ સિંક ચાલુ છે.',
                      'सक्रिय: मोबाइल, टैबलेट और कंप्यूटर के बीच लाइव क्लाउड सिंक चालू है।',
                      'Enabled: Real-time background sync across all devices is active.'
                    )
                  : loc(
                      language,
                      'ઓફ છે: એપ્લિકેશન ૧૦૦% ઓફલાઇન મોડમાં છે. બધો જ ડેટા તમારા ડિવાઇસમાં સ્થાનિક રીતે સુરક્ષિત છે.',
                      'निष्क्रिय: १००% ऑफलाइन मोड। सभी डेटा आपके डिवाइस में सुरक्षित है।',
                      'Disabled: 100% offline local mode. All data is saved strictly on this device.'
                    )}
              </p>

              {/* Connected Device & Last Update Indicator */}
              {isCloudSyncEnabled && (
                <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11px]">
                  <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium border border-slate-200">
                    💻 {loc(language, 'આ ડિવાઇસ:', 'यह डिवाइस:', 'This device:')} {syncState?.currentDeviceName || 'Current Client'}
                  </span>
                  {syncState?.lastUpdatedByDevice && (
                    <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 font-medium border border-emerald-200">
                      ⚡ {loc(language, 'છેલ્લું અપડેટ:', 'अंतिम अपडेट:', 'Last update:')} {syncState.lastUpdatedByDevice}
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
                className={`relative inline-flex h-7 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 shadow-xs ${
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
      </SpotlightCard>

      {/* Business Pro & Multi-Device Cloud Sync Card */}
      <SpotlightCard
        variant={currentUser.isPro ? 'default' : 'blue'}
        className={`p-5 shadow-xs transition-all ${
          currentUser.isPro 
            ? 'border-amber-300' 
            : 'border-slate-200'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className={`p-3 rounded-2xl shrink-0 ${currentUser.isPro ? 'bg-amber-500 text-white shadow-md' : 'bg-blue-50 text-blue-600'}`}>
              <Crown className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="font-bold text-slate-900 text-sm sm:text-base">
                  {loc(language, 'ઉઘરાણી બિઝનેસ પ્રો (Business Pro)', 'उघराणी बिजनेस प्रो (Business Pro)', 'Ugharani Business Pro')}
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
                  ? loc(language, 'પ્રો પ્લાન સક્રિય છે - અનલિમિટેડ ડેટા અને મલ્ટી-ડિવાઇસ ફીચર્સ', 'प्रो प्लान सक्रिय है - असीमित डेटा एवं मल्टी-डिवाइस फीचर्स', 'Pro plan active - unlimited parties and multi-device access')
                  : loc(language, 'મલ્ટી-ડિવાઇસ સિંક અને પ્રીમિયમ સુવિધાઓ માટે પ્રો કોડ વાપરો', 'मल्टी-डिवाइस सिंक और प्रीमियम सुविधाओं के लिए प्रो कोड रिडीम करें', 'Redeem code to enable live multi-device sync')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            {onTriggerSync && isCloudSyncEnabled && (
              <button
                type="button"
                onClick={onTriggerSync}
                disabled={isSyncing}
                className="px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors flex items-center gap-1.5 active:scale-95"
                title={loc(language, 'ક્લાઉડ સિંક કરો', 'क्लाउड सिंक करें', 'Sync Now')}
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-blue-600' : 'text-slate-500'}`} />
                <span className="hidden sm:inline">
                  {isSyncing 
                    ? loc(language, 'સિંક...', 'सिंक...', 'Syncing...') 
                    : loc(language, 'સિંક', 'सिंक', 'Sync')}
                </span>
              </button>
            )}

            {onOpenProModal && (
              <MagneticButton
                type="button"
                onClick={onOpenProModal}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 ${
                  currentUser.isPro
                    ? 'bg-amber-600 hover:bg-amber-700 text-white'
                    : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white'
                }`}
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>
                  {currentUser.isPro 
                    ? loc(language, 'પ્લાન વિગત', 'प्लान विवरण', 'Manage Pro') 
                    : loc(language, 'કોડ સક્રિય કરો', 'कोड रिडीम करें', 'Redeem Code')}
                </span>
              </MagneticButton>
            )}
          </div>
        </div>
      </SpotlightCard>

      {/* Language Preferences Card */}
      <SpotlightCard variant="default" className="p-6 shadow-xs">
        <div className="flex items-center gap-2 mb-3">
          <Globe className="w-5 h-5 text-blue-600" />
          <h4 className="font-bold text-slate-900 text-base">
            {loc(language, 'ભાષા પસંદગી (App Language)', 'भाषा प्राथमिकता (App Language)', 'Language Preferences')}
          </h4>
        </div>
        <p className="text-xs text-slate-500 mb-4">
          {loc(language, 'તમારી અનુકૂળતા મુજબ એપ્લિકેશનની ભાષા પસંદ કરો', 'अपनी सुविधा अनुसार एप्लिकेशन की भाषा चुनें', 'Select your preferred regional language')}
        </p>

        <div className="grid grid-cols-3 gap-3">
          {[
            { id: 'gu', label: 'ગુજરાતી', sub: 'Gujarati' },
            { id: 'hi', label: 'हिन्दी', sub: 'Hindi' },
            { id: 'en', label: 'English', sub: 'English' },
          ].map(l => (
            <button
              key={l.id}
              onClick={() => onLanguageChange(l.id as AppLanguage)}
              className={`p-3.5 rounded-2xl border text-center transition-all ${
                language === l.id
                  ? 'border-blue-600 bg-blue-50/80 shadow-xs ring-2 ring-blue-500/20'
                  : 'border-slate-200 hover:border-slate-300 bg-white/70'
              }`}
            >
              <span className="font-bold text-slate-900 block text-sm">{l.label}</span>
              <span className="text-[11px] text-slate-500">{l.sub}</span>
            </button>
          ))}
        </div>
      </SpotlightCard>

      {/* Merchant / UPI Profile Card */}
      <SpotlightCard variant="blue" className="p-6 shadow-xs">
        <div className="flex items-center gap-2 mb-3">
          <Building2 className="w-5 h-5 text-indigo-600" />
          <h4 className="font-bold text-slate-900 text-base">
            {loc(language, 'વેપારી પ્રોફાઇલ & UPI ID', 'व्यापारी प्रोफाइल एवं UPI ID', 'Merchant UPI & Business Setup')}
          </h4>
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              {loc(language, 'પેઢી / દુકાનનું નામ', 'दुकान / फर्म का नाम', 'Business / Shop Name')}
            </label>
            <input
              type="text"
              required
              value={businessName}
              onChange={e => setBusinessName(e.target.value)}
              placeholder="e.g. Shree Ganesh Textiles"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              {loc(language, 'UPI VPA ID (જેમાં પૈસા જમા થશે)', 'UPI VPA ID (जिसमें राशि जमा होगी)', 'UPI ID / VPA (To Receive Payments)')}
            </label>
            <input
              type="text"
              required
              value={vpa}
              onChange={e => setVpa(e.target.value)}
              placeholder="merchant@okaxis"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-xs"
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            <span className="text-xs text-slate-400">
              {loc(language, 'આ UPI ID ગ્રાહકોના QR કોડમાં વાપરવામાં આવશે.', 'यह UPI ID ग्राहकों के QR कोड में इस्तेमाल होगा।', 'Used to construct instant NPCI payment QR codes.')}
            </span>
            <MagneticButton
              type="submit"
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md transition-all flex items-center gap-1.5 active:scale-95"
            >
              {savedSuccess ? <Check size={14} /> : <Save size={14} />}
              <span>{savedSuccess ? loc(language, 'સાચવ્યું!', 'सहेजा गया!', 'Saved!') : loc(language, 'પ્રોફાઇલ સાચવો', 'प्रोफाइल सहेजें', 'Save Profile')}</span>
            </MagneticButton>
          </div>
        </form>
      </SpotlightCard>

      {/* Security PIN Protection Card */}
      <SpotlightCard variant="emerald" className="p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
          <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <Lock size={20} />
          </div>
          <div>
            <h4 className="font-bold text-slate-900 text-sm">
              {loc(language, 'એપ સિક્યોરિટી અને PIN લૉક', 'ऐप सुरक्षा एवं PIN लॉक', 'App PIN Lock & Protection')}
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">
              {loc(language, 'તમારી ખાતાવહીને ખાનગી રાખવા ૪-અંકનો સુરક્ષા PIN સેટ કરો', 'अपने बहीखाते को सुरक्षित रखने हेतु ४-अंकीय PIN सेट करें', 'Protect your ledger with a 4-digit security PIN')}
            </p>
          </div>
        </div>

        {/* PIN Configuration Form */}
        <div className="pt-1">
          {securityPin ? (
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-3.5 rounded-2xl bg-emerald-50/60 border border-emerald-200/80">
              <div className="flex items-center gap-2">
                <ShieldCheck size={18} className="text-emerald-600" />
                <span className="text-xs font-bold text-emerald-900">
                  {loc(language, 'સિક્યોરિટી પિન સુરક્ષા ચાલુ છે', 'सुरक्षा पिन सुरक्षा चालू है', 'App PIN Protection Enabled')}
                </span>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const newPin = window.prompt(loc(language, 'નવો ૪-અંકનો સુરક્ષા PIN દાખલ કરો:', 'नया ४-अंकीय सुरक्षा PIN दर्ज करें:', 'Enter new 4-digit PIN:'));
                    if (newPin && newPin.trim().length === 4) {
                      onUpdateSecurityPin?.(newPin.trim());
                      alert(loc(language, 'PIN સફળતાપૂર્વક બદલાઈ ગયો!', 'PIN सफलतापूर्वक अपडेट किया गया!', 'PIN updated successfully!'));
                    } else if (newPin !== null) {
                      alert(loc(language, 'PIN ૪ અંકનો હોવો જરૂરી છે.', 'PIN ४ अंकों का होना चाहिए।', 'PIN must be 4 digits.'));
                    }
                  }}
                  className="px-3 py-1.5 rounded-xl border border-emerald-300 bg-white hover:bg-emerald-50 text-emerald-800 text-xs font-semibold active:scale-95 transition-all"
                >
                  {loc(language, 'PIN બદલો', 'PIN बदलें', 'Change PIN')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onUpdateSecurityPin?.(null);
                  }}
                  className="px-3 py-1.5 rounded-xl border border-rose-200 bg-white hover:bg-rose-50 text-rose-600 text-xs font-semibold active:scale-95 transition-all"
                >
                  {loc(language, 'PIN બંધ કરો', 'PIN हटाएं', 'Disable PIN')}
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-xs text-slate-600 font-medium">
                {loc(
                  language,
                  'કોઈપણ વ્યક્તિ તમારી પરવાનગી વગર ખાતાવહી ન જોઈ શકે તે માટે ૪-અંકનો PIN સેટ કરો.',
                  'कोई भी आपकी अनुमति के बिना बहीखाता न देख सके इसके लिए ४-अंकीय PIN सेट करें।',
                  'Protect your ledger from unauthorized access with a 4-digit PIN.'
                )}
              </span>
              <MagneticButton
                type="button"
                onClick={() => {
                  const pin = window.prompt(loc(language, '૪-અંકનો સિક્યોરિટી પિન લખો (દા.ત. 1234):', '४-अंकीय सुरक्षा पिन दर्ज करें (उदा. 1234):', 'Enter a 4-digit PIN (e.g. 1234):'));
                  if (pin && pin.trim().length === 4) {
                    onUpdateSecurityPin?.(pin.trim());
                    alert(loc(language, 'સિક્યોરિટી પિન સફળતાપૂર્વક સેટ થયો!', 'सुरक्षा पिन सफलतापूर्वक सेट हुआ!', 'PIN successfully set!'));
                  } else if (pin !== null) {
                    alert(loc(language, 'કૃપા કરીને બરાબર ૪ અંક દાખલ કરો.', 'कृपया ठीक ४ अंक दर्ज करें।', 'Please enter exactly 4 digits.'));
                  }
                }}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md transition-all shrink-0 active:scale-95"
              >
                + {loc(language, 'નવો PIN સેટ કરો', 'नया PIN सेट करें', 'Set 4-digit PIN')}
              </MagneticButton>
            </div>
          )}
        </div>

        {/* Security Compliance Badges */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-center pt-1">
          <div className="p-2.5 rounded-xl bg-slate-50/80 border border-slate-200 text-slate-700 text-[11px] font-semibold flex items-center justify-center gap-1.5">
            <ShieldCheck size={14} className="text-emerald-600" />
            <span>256-bit AES Local Data</span>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-50/80 border border-slate-200 text-slate-700 text-[11px] font-semibold flex items-center justify-center gap-1.5">
            <Globe size={14} className="text-blue-600" />
            <span>Google Identity Secured</span>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-50/80 border border-slate-200 text-slate-700 text-[11px] font-semibold flex items-center justify-center gap-1.5">
            <QrCode size={14} className="text-indigo-600" />
            <span>NPCI UPI Anti-Tamper</span>
          </div>
        </div>
      </SpotlightCard>

      {/* Data Privacy & Backup Export Card */}
      <SpotlightCard variant="default" className="p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
          <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <Database size={20} />
          </div>
          <div>
            <h4 className="font-bold text-slate-900 text-sm">
              {loc(language, 'ડેટા બેકઅપ અને સુરક્ષા (Data Backup & Safety)', 'डेटा बैकअप एवं सुरक्षा (Data Backup & Safety)', 'Data Backup & Privacy')}
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">
              {loc(language, 'તમારો સંપૂર્ણ ખાતાવહી હિસાબ તમારા કમ્પ્યુટર / મોબાઇલમાં સાચવો', 'अपना संपूर्ण बहीखाता अपने कंप्यूटर / मोबाइल में सुरक्षित करें', 'Export or restore full ledger backup securely')}
            </p>
          </div>
        </div>

        {backupMessage && (
          <div className="p-3 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-semibold border border-emerald-200">
            {backupMessage}
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <MagneticButton
            type="button"
            onClick={handleExportBackup}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-bold transition-all shadow-xs"
          >
            <Download size={14} className="text-blue-600" />
            <span>{loc(language, 'સંપૂર્ણ બેકઅપ ડાઉનલોડ કરો (Export JSON)', 'संपूर्ण बैकअप डाउनलोड करें (Export JSON)', 'Export Backup (JSON)')}</span>
          </MagneticButton>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold transition-all active:scale-95"
          >
            <Upload size={13} />
            <span>{loc(language, 'રિસ્ટોર કરો', 'रिस्टोर करें', 'Restore Backup')}</span>
          </button>
        </div>
      </SpotlightCard>

      {/* Platform Features, Policies & Future Plans Card */}
      <SpotlightCard variant="default" className="p-6 shadow-xs space-y-3">
        <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
          <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <Globe size={20} />
          </div>
          <div>
            <h4 className="font-bold text-slate-900 text-sm">
              {loc(language, 'પ્લેટફોર્મ માહિતી, ફીચર્સ & નીતિઓ', 'प्लेटफॉर्म जानकारी, फीचर्स एवं नीतियां', 'Platform Features, Privacy & Roadmap')}
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">
              {loc(language, 'તમામ ફીચર્સ, ગોપનીયતા નીતિ અને ભવિષ્યના પ્લાન્સ (Pricing)', 'सभी सुविधाएं, गोपनीयता नीति एवं मूल्य निर्धारण', 'Explore full landing page, terms, privacy policy & upcoming plans')}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          <a
            href="/landing"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs transition-colors"
          >
            <span>{loc(language, 'લેન્ડિંગ પેજ & ફીચર્સ જુઓ', 'लैंडिंग पेज एवं फीचर्स देखें', 'View Landing Page & Features')}</span>
          </a>
          <a
            href="/landing#pricing"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs transition-colors"
          >
            <span>{loc(language, 'ભવિષ્યના પ્લાન્સ (Pricing)', 'मूल्य निर्धारण (Pricing)', 'Future Plans (Pricing)')}</span>
          </a>
          <a
            href="/landing#privacy"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors"
          >
            <span>{loc(language, 'પ્રાઇવસી પોલિસી', 'गोपनीयता नीति', 'Privacy Policy')}</span>
          </a>
        </div>
      </SpotlightCard>

      {/* Google Logout Card */}
      {onSignOut && (
        <SpotlightCard variant="rose" className="p-5 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-rose-200/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
              <LogOut size={20} />
            </div>
            <div>
              <h4 className="font-bold text-slate-900 text-sm">
                {loc(language, 'Google એકાઉન્ટમાંથી લોગ-આઉટ', 'Google खाते से लॉग-आउट', 'Sign Out from Google')}
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                {currentUser.email} • {loc(language, 'હાલના સત્રમાંથી બહાર નીકળો', 'सक्रिय सत्र समाप्त करें', 'Sign out of current active session')}
              </p>
            </div>
          </div>
          <MagneticButton
            type="button"
            onClick={onSignOut}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs border border-rose-200 transition-colors active:scale-95 shadow-xs"
          >
            <LogOut size={14} />
            <span>{loc(language, 'Google લોગ-આઉટ કરો', 'Google लॉग-आउट करें', 'Log Out from Google')}</span>
          </MagneticButton>
        </SpotlightCard>
      )}

      {/* Hidden File Input for Restore */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        onChange={handleImportFile}
        className="hidden"
      />

      {/* Security and NPCI compliance footnote */}
      <div className="text-center py-4 text-xs text-slate-400 flex items-center justify-center gap-2">
        <ShieldCheck className="w-4 h-4 text-emerald-600" />
        <span>Ugharani Digital Ledger • NPCI Unified Payments Interface Compliant</span>
      </div>
    </div>
  );
};
