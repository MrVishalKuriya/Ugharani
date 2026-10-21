import React, { useState } from 'react';
import { UserAccount } from '../../../shared/types';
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
  Trash2
} from 'lucide-react';

interface SettingsScreenProps {
  currentUser: UserAccount;
  language: 'gu' | 'hi' | 'en';
  onLanguageChange: (lang: 'gu' | 'hi' | 'en') => void;
  onOpenAccountSwitcher: () => void;
  onUpdateMerchantProfile: (updated: Partial<UserAccount>) => void;
  onSignOut?: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  currentUser,
  language,
  onLanguageChange,
  onOpenAccountSwitcher,
  onUpdateMerchantProfile,
  onSignOut,
}) => {
  const [businessName, setBusinessName] = useState(currentUser.businessName || '');
  const [vpa, setVpa] = useState(currentUser.upiVpa || currentUser.upiId || '');
  const [savedSuccess, setSavedSuccess] = useState(false);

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
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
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
              className="w-14 h-14 rounded-full border-2 border-blue-500/30 object-cover shadow-sm"
            />
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="font-bold text-slate-900 text-lg leading-tight">
                  {currentUser.displayName}
                </h3>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-100 text-blue-700">
                  Google Sync
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium">{currentUser.email}</p>
            </div>
          </div>

          <button
            onClick={onOpenAccountSwitcher}
            className="px-3.5 py-2 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors flex items-center gap-1.5"
          >
            <UserCheck className="w-4 h-4 text-blue-600" />
            <span>{language === 'gu' ? 'ખાતું બદલો' : 'Switch'}</span>
          </button>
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

      {/* Google Logout Card */}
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
