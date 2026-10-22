import React, { useState, useEffect } from 'react';
import { UserAccount } from '../../../shared/types';
import { X, Check, Plus, LogOut, Building2, Loader2, AlertCircle, Trash2, ShieldCheck } from 'lucide-react';
import { useToast } from '../../../shared/components/Toast';
import { loc, AppLanguage } from '../../../shared/utils/localeStrings';

interface AccountSwitcherModalProps {
  isOpen?: boolean;
  currentUser: UserAccount | null;
  accounts: UserAccount[];
  language?: AppLanguage;
  onSwitch: (account: UserAccount) => void;
  onAddAccount: (email: string, name: string, business: string) => void;
  onLoginWithOAuth?: () => Promise<any>;
  onSignOut: () => void;
  onRemoveAccount?: (accountId: string) => void;
  onClose: () => void;
}

export const AccountSwitcherModal: React.FC<AccountSwitcherModalProps> = ({
  isOpen = true,
  currentUser,
  accounts,
  language = 'gu',
  onSwitch,
  onAddAccount,
  onLoginWithOAuth,
  onSignOut,
  onRemoveAccount,
  onClose,
}) => {
  const toast = useToast();
  const [showAddForm, setShowAddForm] = useState(false);
  const [newEmail, setNewEmail] = useState('');
  const [newName, setNewName] = useState('');
  const [newBusiness, setNewBusiness] = useState('');
  const [isOAuthLoading, setIsOAuthLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleOAuthSignIn = async () => {
    if (!onLoginWithOAuth) return;
    setIsOAuthLoading(true);
    setFormError(null);
    try {
      await onLoginWithOAuth();
      toast.success(loc(language, 'Google OAuth શરૂ થયું...', 'Google OAuth शुरू हुआ...', 'Google OAuth initiated...'));
    } catch (err: any) {
      const msg = err.message || loc(language, 'Google સાઇન-ઇન નિષ્ફળ ગયું.', 'Google साइन-इन विफल रहा।', 'Google Sign-In failed.');
      setFormError(msg);
      toast.error(msg);
    } finally {
      setIsOAuthLoading(false);
    }
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const emailTrimmed = newEmail.trim();
    if (!emailTrimmed) {
      const msg = loc(language, 'Email દાખલ કરવો જરૂરી છે', 'Email दर्ज करना आवश्यक है', 'Email is required');
      setFormError(msg);
      toast.error(msg);
      return;
    }
    if (!emailTrimmed.includes('@') || !emailTrimmed.includes('.')) {
      const msg = loc(language, 'કૃપા કરીને માન્ય Email લખો', 'कृपया वैध Email दर्ज करें', 'Please enter a valid email');
      setFormError(msg);
      toast.error(msg);
      return;
    }

    onAddAccount(emailTrimmed, newName.trim(), newBusiness.trim());
    toast.success(loc(language, `${emailTrimmed} ખાતું સફળતાપૂર્વક ઉમેરાયું!`, `${emailTrimmed} खाता सफलतापूर्वक जोड़ा गया!`, `Account ${emailTrimmed} added successfully!`));
    setShowAddForm(false);
    setNewEmail('');
    setNewName('');
    setNewBusiness('');
  };

  return (
    <div
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn"
    >
      <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-100 bg-slate-50/70">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-white border border-slate-200 shadow-xs flex items-center justify-center p-2">
              <svg className="w-full h-full" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">
                {loc(language, 'Google એકાઉન્ટ સ્વિચર', 'Google खाता स्विचर', 'Google Account Switcher')}
              </h3>
              <p className="text-xs text-slate-500">Google Multi-Tenant Business Khata</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-200 text-slate-400 hover:text-slate-700 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-5">
          {/* Error Banner */}
          {formError && (
            <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center gap-2">
              <AlertCircle size={16} className="text-rose-600 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {/* Active Account Banner */}
          {currentUser && (
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-center">
              <div className="w-16 h-16 rounded-full mx-auto relative mb-3">
                <img
                  src={
                    currentUser.photoUrl ||
                    `https://ui-avatars.com/api/?name=${encodeURIComponent(
                      currentUser.displayName
                    )}&background=1a73e8&color=fff`
                  }
                  referrerPolicy="no-referrer"
                  crossOrigin="anonymous"
                  onError={e => {
                    const fallbackUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(
                      currentUser.displayName
                    )}&background=1a73e8&color=fff`;
                    if (e.currentTarget.src !== fallbackUrl) {
                      e.currentTarget.src = fallbackUrl;
                    }
                  }}
                  alt={currentUser.displayName}
                  className="w-16 h-16 rounded-full object-cover border-2 border-blue-500 shadow-sm"
                />
                <span className="absolute bottom-0 right-0 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white" />
              </div>
              <h4 className="font-bold text-slate-900 text-base">{currentUser.displayName}</h4>
              <p className="text-xs text-slate-500 mb-2">{currentUser.email}</p>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white rounded-full border border-slate-200 text-xs font-semibold text-emerald-700">
                <Building2 size={13} />
                <span>{currentUser.businessName}</span>
              </div>
              <p className="text-[11px] text-slate-400 mt-2 font-mono">UPI VPA: {currentUser.upiId}</p>

              {/* Sign out and Remove this Active Account */}
              <div className="mt-3 pt-2.5 border-t border-slate-200/60 flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (onRemoveAccount) onRemoveAccount(currentUser.id);
                    else onSignOut();
                    toast.info(loc(language, 'ખાતું હટાવી દેવામાં આવ્યું', 'खाता हटा दिया गया', 'Account removed'));
                  }}
                  className="text-xs text-rose-600 hover:text-rose-700 font-semibold flex items-center gap-1.5 py-1 px-2.5 rounded-lg hover:bg-rose-50 transition-colors"
                >
                  <Trash2 size={13} />
                  <span>{loc(language, 'ખાતું સાઇન-આઉટ કરી હટાવો', 'खाता साइन-आउट कर हटाएं', 'Sign Out & Remove Account')}</span>
                </button>
              </div>
            </div>
          )}

          {/* Real Google OAuth Action */}
          {onLoginWithOAuth && (
            <button
              type="button"
              disabled={isOAuthLoading}
              onClick={handleOAuthSignIn}
              className="w-full py-2.5 px-4 rounded-xl border border-slate-200 hover:border-blue-400 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs shadow-xs transition-all flex items-center justify-center gap-2.5 disabled:opacity-60"
            >
              {isOAuthLoading ? (
                <Loader2 size={16} className="animate-spin text-blue-600" />
              ) : (
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
              )}
              <span>{loc(language, 'Google એકાઉન્ટ સાથે લોગિન (Google OAuth)', 'Google खाते के साथ लॉगिन (Google OAuth)', 'Sign In with Google Account (OAuth)')}</span>
            </button>
          )}

          {/* Other Saved Accounts */}
          <div>
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              {loc(language, 'અન્ય ખાતાઓ (Switch Merchant)', 'अन्य खाते (Switch Merchant)', 'Saved Accounts (Switch Merchant)')}
            </h4>
            <div className="space-y-2">
              {accounts.map(acc => {
                const isActive = currentUser?.id === acc.id;
                return (
                  <div
                    key={acc.id}
                    onClick={() => {
                      onSwitch(acc);
                      toast.info(loc(language, `${acc.businessName} ખાતામાં સ્વિચ કર્યું`, `${acc.businessName} खाते में स्विच किया गया`, `Switched to ${acc.businessName}`));
                    }}
                    className={`flex items-center justify-between p-3 rounded-2xl border cursor-pointer transition-all ${
                      isActive
                        ? 'border-blue-500 bg-blue-50/50'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={
                          acc.photoUrl ||
                          `https://ui-avatars.com/api/?name=${encodeURIComponent(acc.displayName)}`
                        }
                        referrerPolicy="no-referrer"
                        crossOrigin="anonymous"
                        onError={e => {
                          const fallbackUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(
                            acc.displayName
                          )}&background=1a73e8&color=fff`;
                          if (e.currentTarget.src !== fallbackUrl) {
                            e.currentTarget.src = fallbackUrl;
                          }
                        }}
                        alt={acc.displayName}
                        className="w-9 h-9 rounded-full object-cover border border-slate-200"
                      />
                      <div>
                        <p className="font-semibold text-sm text-slate-900 leading-tight">
                          {acc.businessName}
                        </p>
                        <p className="text-xs text-slate-500">{acc.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {isActive ? (
                        <span className="p-1 rounded-full bg-blue-600 text-white" title={loc(language, 'સક્રિય એકાઉન્ટ', 'सक्रिय खाता', 'Active Account')}>
                          <Check size={13} />
                        </span>
                      ) : (
                        <span className="text-xs font-semibold text-blue-600 hover:underline">
                          {loc(language, 'સ્વિચ કરો', 'स्विच करें', 'Switch')}
                        </span>
                      )}

                      {/* Remove Account Button */}
                      {onRemoveAccount && (
                        <button
                          type="button"
                          onClick={e => {
                            e.stopPropagation();
                            onRemoveAccount(acc.id);
                            toast.info(loc(language, 'ખાતું લિસ્ટમાંથી હટાવી દીધું', 'खाता सूची से हटा दिया गया', 'Account removed from list'));
                          }}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors ml-1"
                          title={loc(language, 'ખાતું હટાવો (Remove Account)', 'खाता हटाएं (Remove Account)', 'Remove Account')}
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Add Another Account Toggle */}
          <div>
            {!showAddForm ? (
              <button
                onClick={() => setShowAddForm(true)}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-2xl border border-dashed border-slate-300 hover:border-blue-500 text-blue-600 text-sm font-semibold transition-colors"
              >
                <Plus size={16} />
                <span>{loc(language, 'નવું વેપારી ખાતું ઉમેરો (Add Account)', 'नया खाता जोड़ें (Add Account)', '+ Add Another Merchant Account')}</span>
              </button>
            ) : (
              <form
                onSubmit={handleAddSubmit}
                className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700">
                    {loc(language, 'નવું વેપારી ખાતું વિગત', 'नए खाते का विवरण', 'New Merchant Account Details')}
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="text-xs text-slate-400 hover:text-slate-600"
                  >
                    {loc(language, 'બંધ કરો', 'बंद करें', 'Cancel')}
                  </button>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600 block mb-1">
                    Google Email ID *
                  </label>
                  <input
                    type="email"
                    required
                    value={newEmail}
                    onChange={e => setNewEmail(e.target.value)}
                    placeholder="merchant@gmail.com"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600 block mb-1">
                    {loc(language, 'માલિકનું નામ (Owner Name)', 'मालिक का नाम (Owner Name)', 'Owner Full Name')}
                  </label>
                  <input
                    type="text"
                    value={newName}
                    onChange={e => setNewName(e.target.value)}
                    placeholder="Ramesh Patel"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600 block mb-1">
                    {loc(language, 'દુકાન / પેઢીનું નામ (Business Name)', 'दुकान / फर्म का नाम (Business Name)', 'Shop / Business Name')}
                  </label>
                  <input
                    type="text"
                    value={newBusiness}
                    onChange={e => setNewBusiness(e.target.value)}
                    placeholder="Shree Ram Textiles"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors"
                >
                  {loc(language, 'ખાતું સેવ કરો', 'खाता सहेजें', 'Save Account')}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/70 flex items-center justify-between">
          <button
            onClick={() => {
              onSignOut();
              toast.info(loc(language, 'સફળતાપૂર્વક સાઇન-આઉટ થયા', 'सफलतापूर्वक साइन-आउट किया गया', 'Signed out successfully'));
            }}
            className="flex items-center gap-1.5 text-xs font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 px-3 py-2 rounded-xl transition-colors"
          >
            <LogOut size={14} />
            <span>{loc(language, 'બધા ખાતાઓમાંથી લોગ-આઉટ', 'सभी खातों से लॉग-आउट', 'Log Out of All Accounts')}</span>
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-semibold transition-colors"
          >
            {loc(language, 'પૂર્ણ (Done)', 'संपन्न (Done)', 'Done')}
          </button>
        </div>
      </div>
    </div>
  );
};
