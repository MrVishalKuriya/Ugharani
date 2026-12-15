import React, { useState, useEffect } from 'react';
import { UserAccount } from '../../../shared/types';
import {
  X,
  Check,
  Plus,
  LogOut,
  Building2,
  Loader2,
  AlertCircle,
  Trash2,
  Phone,
  Pencil,
} from 'lucide-react';
import { useToast } from '../../../shared/components/Toast';
import { loc, AppLanguage } from '../../../shared/utils/localeStrings';

interface AccountSwitcherModalProps {
  isOpen?: boolean;
  currentUser: UserAccount | null;
  accounts: UserAccount[];
  language?: AppLanguage;
  onSwitch: (account: UserAccount) => void;
  onAddAccount: (email: string, name: string, business: string) => void;
  onAddPhoneAccount?: (phoneNumber: string, name: string, business: string) => void;
  onUpdateProfile?: (updated: Partial<UserAccount>) => void;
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
  onAddPhoneAccount,
  onUpdateProfile,
  onLoginWithOAuth,
  onSignOut,
  onRemoveAccount,
  onClose,
}) => {
  const toast = useToast();
  const [showAddForm, setShowAddForm] = useState(false);
  const [addMode, setAddMode] = useState<'phone' | 'email'>('phone');
  const [newPhone, setNewPhone] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newName, setNewName] = useState('');
  const [newBusiness, setNewBusiness] = useState('');
  const [isOAuthLoading, setIsOAuthLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Inline Edit Active Account (Phone Number + Name + Business)
  const [isEditingActive, setIsEditingActive] = useState(false);
  const [editPhone, setEditPhone] = useState('');
  const [editName, setEditName] = useState('');
  const [editBusiness, setEditBusiness] = useState('');

  useEffect(() => {
    if (currentUser) {
      setEditPhone((currentUser.phoneNumber || '').replace(/\D/g, '').slice(-10));
      setEditName(currentUser.displayName || '');
      setEditBusiness(currentUser.businessName || '');
    }
  }, [currentUser, isEditingActive]);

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

  const handleSaveEditActive = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const digits = editPhone.replace(/\D/g, '');
    if (digits.length > 0 && digits.length !== 10) {
      const msg = loc(
        language,
        'કૃપા કરીને 10 અંકનો માન્ય મોબાઇલ નંબર દાખલ કરો.',
        'कृपया 10 अंकों का वैध मोबाइल नंबर दर्ज करें।',
        'Please enter a valid 10-digit mobile number.'
      );
      setFormError(msg);
      toast.error(msg);
      return;
    }

    const formattedPhone =
      digits.length === 10 ? `+91 ${digits.slice(0, 5)} ${digits.slice(5)}` : undefined;

    onUpdateProfile?.({
      phoneNumber: formattedPhone,
      displayName: editName.trim() || currentUser?.displayName,
      businessName: editBusiness.trim() || currentUser?.businessName,
    });
    toast.success(
      loc(
        language,
        'મોબાઇલ નંબર અને પ્રોફાઇલ અપડેટ થઈ!',
        'मोबाइल नंबर और प्रोफ़ाइल अपडेट हुई!',
        'Phone number & profile updated!'
      )
    );
    setIsEditingActive(false);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (addMode === 'phone') {
      const digits = newPhone.replace(/\D/g, '');
      if (digits.length !== 10) {
        const msg = loc(
          language,
          'કૃપા કરીને 10 અંકનો માન્ય મોબાઇલ નંબર લખો',
          'कृपया 10 अंकों का वैध मोबाइल नंबर दर्ज करें',
          'Please enter a valid 10-digit phone number'
        );
        setFormError(msg);
        toast.error(msg);
        return;
      }

      if (onAddPhoneAccount) {
        onAddPhoneAccount(digits, newName.trim(), newBusiness.trim());
      } else {
        onAddAccount(`${digits}@phone.ugharani.app`, newName.trim(), newBusiness.trim());
      }
      toast.success(
        loc(
          language,
          `+91 ${digits} ખાતું ઉમેરાયું!`,
          `+91 ${digits} खाता जोड़ा गया!`,
          `Account +91 ${digits} added!`
        )
      );
      setShowAddForm(false);
      setNewPhone('');
      setNewName('');
      setNewBusiness('');
      return;
    }

    const emailTrimmed = newEmail.trim();
    if (!emailTrimmed || !emailTrimmed.includes('@') || !emailTrimmed.includes('.')) {
      const msg = loc(language, 'કૃપા કરીને માન્ય Email લખો', 'कृपया वैध Email दर्ज करें', 'Please enter a valid email');
      setFormError(msg);
      toast.error(msg);
      return;
    }

    onAddAccount(emailTrimmed, newName.trim(), newBusiness.trim());
    toast.success(
      loc(
        language,
        `${emailTrimmed} ખાતું ઉમેરાયું!`,
        `${emailTrimmed} खाता जोड़ा गया!`,
        `Account ${emailTrimmed} added!`
      )
    );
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
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-[2px]"
    >
      <div className="bg-white rounded-lg w-full max-w-md shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Khatabook Deep Blue Header */}
        <div className="flex items-center justify-between px-4 py-3.5 bg-[#1155CC] text-white shrink-0">
          <div className="min-w-0">
            <h3 className="font-bold text-base leading-tight truncate">
              {loc(language, 'બિઝનેસ ખાતું સ્વિચ / સુધારો', 'बिजनेस खाता स्विच / एडिट', 'Business Account & Profile')}
            </h3>
            <p className="text-[11px] text-blue-100 mt-0.5">
              {loc(language, 'મોબાઇલ નંબર અને દુકાન ખાતાઓ મેનેજ કરો', 'मोबाइल नंबर और दुकान खाते मैनेज करें', 'Manage mobile number & merchant accounts')}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-md hover:bg-white/15 text-white flex items-center justify-center shrink-0 transition-colors"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-4 overflow-y-auto space-y-4">
          {/* Error Banner */}
          {formError && (
            <div className="p-3 rounded-md bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-800 flex items-center gap-2">
              <AlertCircle size={15} className="text-rose-600 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {/* Active Account Card with Direct Phone Number Edit Option */}
          {currentUser && (
            <div className="bg-slate-50 p-4 rounded-md border border-slate-200">
              {!isEditingActive ? (
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-11 h-11 rounded-md bg-[#1155CC] text-white font-extrabold text-sm flex items-center justify-center shrink-0">
                        {(currentUser.businessName || currentUser.displayName || 'M').slice(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-bold text-slate-900 text-sm truncate">
                          {currentUser.businessName || currentUser.displayName}
                        </h4>
                        <p className="text-xs text-slate-700 font-semibold tabular-nums flex items-center gap-1 mt-0.5">
                          <Phone size={12} className="text-[#1155CC] shrink-0" />
                          <span>
                            {currentUser.phoneNumber ||
                              loc(language, 'મોબાઇલ નંબર સેટ નથી', 'मोबाइल नंबर सेट नहीं', 'No phone number set')}
                          </span>
                        </p>
                        <p className="text-[11px] text-slate-500 truncate mt-0.5">
                          {currentUser.displayName} · {currentUser.email}
                        </p>
                      </div>
                    </div>

                    {onUpdateProfile && (
                      <button
                        type="button"
                        onClick={() => setIsEditingActive(true)}
                        className="px-2.5 py-1.5 rounded-md bg-white border border-blue-200 hover:bg-blue-50 text-[#1155CC] text-xs font-bold inline-flex items-center gap-1 shrink-0 transition-colors"
                      >
                        <Pencil size={12} />
                        <span>{loc(language, 'બદલો', 'एडिट', 'Edit')}</span>
                      </button>
                    )}
                  </div>

                  <div className="pt-2.5 border-t border-slate-200 flex items-center justify-between gap-2 text-[11px]">
                    <span className="text-slate-500 font-mono truncate">
                      UPI: {currentUser.upiVpa || currentUser.upiId}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        if (onRemoveAccount) onRemoveAccount(currentUser.id);
                        else onSignOut();
                        toast.info(loc(language, 'ખાતું હટાવી દેવામાં આવ્યું', 'खाता हटा दिया गया', 'Account removed'));
                      }}
                      className="text-rose-600 hover:text-rose-700 font-semibold inline-flex items-center gap-1 shrink-0"
                    >
                      <Trash2 size={12} />
                      <span>{loc(language, 'હટાવો', 'हटाएं', 'Remove')}</span>
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSaveEditActive} className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800">
                      {loc(language, 'મોબાઇલ નંબર અને પ્રોફાઇલ સુધારો', 'मोबाइल नंबर व प्रोफ़ाइल संपादित करें', 'Edit Phone Number & Profile')}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setIsEditingActive(false);
                        setFormError(null);
                      }}
                      className="text-xs font-semibold text-slate-500 hover:text-slate-800"
                    >
                      {loc(language, 'રદ કરો', 'रद्द करें', 'Cancel')}
                    </button>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-600 block mb-1">
                      {loc(language, 'મોબાઇલ નંબર (+91)', 'मोबाइल नंबर (+91)', 'Mobile Number (+91)')}
                    </label>
                    <div className="flex items-stretch">
                      <span className="px-2.5 bg-slate-100 border border-r-0 border-slate-300 rounded-l-md flex items-center text-xs font-bold text-slate-700 tabular-nums">
                        +91
                      </span>
                      <input
                        type="tel"
                        inputMode="numeric"
                        maxLength={10}
                        autoFocus
                        value={editPhone}
                        onChange={e => setEditPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                        placeholder="9876543210"
                        className="flex-1 px-3 py-2 rounded-r-md border border-slate-300 bg-white text-sm font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1155CC]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div>
                      <label className="text-[11px] font-bold text-slate-600 block mb-1">
                        {loc(language, 'માલિકનું નામ', 'मालिक का नाम', 'Owner Name')}
                      </label>
                      <input
                        type="text"
                        value={editName}
                        onChange={e => setEditName(e.target.value)}
                        className="w-full px-3 py-2 rounded-md border border-slate-300 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-[#1155CC]"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-slate-600 block mb-1">
                        {loc(language, 'દુકાનનું નામ', 'दुकान का नाम', 'Shop Name')}
                      </label>
                      <input
                        type="text"
                        value={editBusiness}
                        onChange={e => setEditBusiness(e.target.value)}
                        className="w-full px-3 py-2 rounded-md border border-slate-300 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-[#1155CC]"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full min-h-[40px] bg-[#1155CC] hover:bg-blue-700 text-white rounded-md text-xs font-bold transition-colors"
                  >
                    {loc(language, 'ફેરફાર સાચવો (Save)', 'बदलाव सहेजें (Save)', 'Save Changes')}
                  </button>
                </form>
              )}
            </div>
          )}

          {/* Other Saved Accounts */}
          <div>
            <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
              {loc(language, 'સાચવેલા ખાતાઓ', 'सहेजे गए खाते', 'Saved Merchant Accounts')}
            </h4>
            <div className="space-y-2">
              {accounts.map(acc => {
                const isActive = currentUser?.id === acc.id;
                return (
                  <div
                    key={acc.id}
                    onClick={() => {
                      onSwitch(acc);
                      toast.info(
                        loc(
                          language,
                          `${acc.businessName} ખાતામાં સ્વિચ કર્યું`,
                          `${acc.businessName} खाते में स्विच किया गया`,
                          `Switched to ${acc.businessName}`
                        )
                      );
                    }}
                    className={`flex items-center justify-between p-2.5 rounded-md border cursor-pointer transition-colors ${
                      isActive
                        ? 'border-[#1155CC] bg-blue-50/50'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-9 h-9 rounded-md bg-blue-50 text-[#1155CC] border border-blue-200 font-extrabold text-xs flex items-center justify-center shrink-0">
                        {(acc.businessName || acc.displayName || 'M').slice(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-xs sm:text-sm text-slate-900 leading-tight truncate">
                          {acc.businessName || acc.displayName}
                        </p>
                        <p className="text-[11px] text-slate-500 tabular-nums truncate">
                          {acc.phoneNumber || acc.email}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {isActive ? (
                        <span className="p-1 rounded-md bg-[#1155CC] text-white">
                          <Check size={13} />
                        </span>
                      ) : (
                        <span className="text-xs font-bold text-[#1155CC]">
                          {loc(language, 'સ્વિચ', 'स्विच', 'Switch')}
                        </span>
                      )}

                      {onRemoveAccount && (
                        <button
                          type="button"
                          onClick={e => {
                            e.stopPropagation();
                            onRemoveAccount(acc.id);
                            toast.info(loc(language, 'ખાતું હટાવી દીધું', 'खाता हटा दिया गया', 'Account removed'));
                          }}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors"
                          title="Remove Account"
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

          {/* Add Another Account (Phone Number or Email) */}
          <div>
            {!showAddForm ? (
              <button
                type="button"
                onClick={() => setShowAddForm(true)}
                className="w-full min-h-[42px] flex items-center justify-center gap-1.5 px-4 rounded-md border border-dashed border-slate-300 hover:border-[#1155CC] text-[#1155CC] text-xs font-bold transition-colors"
              >
                <Plus size={15} />
                <span>{loc(language, 'નવું વેપારી ખાતું ઉમેરો (ફોન નંબરથી)', 'नया खाता जोड़ें (फ़ोन नंबर से)', 'Add Merchant Account (Phone / Email)')}</span>
              </button>
            ) : (
              <form
                onSubmit={handleAddSubmit}
                className="bg-slate-50 p-3.5 rounded-md border border-slate-200 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700">
                    {loc(language, 'નવું ખાતું ઉમેરો', 'नया खाता जोड़ें', 'Add New Account')}
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="text-xs font-semibold text-slate-500 hover:text-slate-700"
                  >
                    {loc(language, 'બંધ કરો', 'रद्द करें', 'Cancel')}
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-1 p-1 bg-slate-200/70 rounded-md">
                  <button
                    type="button"
                    onClick={() => setAddMode('phone')}
                    className={`py-1.5 rounded-md text-[11px] font-bold transition-colors ${
                      addMode === 'phone' ? 'bg-white text-[#1155CC]' : 'text-slate-600'
                    }`}
                  >
                    {loc(language, 'મોબાઇલ નંબર', 'मोबाइल नंबर', 'Mobile Number')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setAddMode('email')}
                    className={`py-1.5 rounded-md text-[11px] font-bold transition-colors ${
                      addMode === 'email' ? 'bg-white text-[#1155CC]' : 'text-slate-600'
                    }`}
                  >
                    Email ID
                  </button>
                </div>

                {addMode === 'phone' ? (
                  <div>
                    <label className="text-[11px] font-bold text-slate-600 block mb-1">
                      {loc(language, 'મોબાઇલ નંબર *', 'मोबाइल नंबर *', 'Mobile Number *')}
                    </label>
                    <div className="flex items-stretch">
                      <span className="px-2.5 bg-slate-100 border border-r-0 border-slate-300 rounded-l-md flex items-center text-xs font-bold text-slate-700">
                        +91
                      </span>
                      <input
                        type="tel"
                        inputMode="numeric"
                        required
                        maxLength={10}
                        value={newPhone}
                        onChange={e => setNewPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                        placeholder="9876543210"
                        className="flex-1 px-3 py-2 rounded-r-md border border-slate-300 bg-white text-xs font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1155CC]"
                      />
                    </div>
                  </div>
                ) : (
                  <div>
                    <label className="text-[11px] font-bold text-slate-600 block mb-1">
                      Email ID *
                    </label>
                    <input
                      type="email"
                      required
                      value={newEmail}
                      onChange={e => setNewEmail(e.target.value)}
                      placeholder="merchant@gmail.com"
                      className="w-full px-3 py-2 rounded-md border border-slate-300 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-[#1155CC]"
                    />
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[11px] font-bold text-slate-600 block mb-1">
                      {loc(language, 'માલિકનું નામ', 'मालिक का नाम', 'Owner Name')}
                    </label>
                    <input
                      type="text"
                      value={newName}
                      onChange={e => setNewName(e.target.value)}
                      placeholder="Ramesh Patel"
                      className="w-full px-3 py-2 rounded-md border border-slate-300 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-[#1155CC]"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-600 block mb-1">
                      {loc(language, 'દુકાનનું નામ', 'दुकान का नाम', 'Shop Name')}
                    </label>
                    <input
                      type="text"
                      value={newBusiness}
                      onChange={e => setNewBusiness(e.target.value)}
                      placeholder="Shree Ram Store"
                      className="w-full px-3 py-2 rounded-md border border-slate-300 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-[#1155CC]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full min-h-[40px] bg-[#1155CC] hover:bg-blue-700 text-white rounded-md text-xs font-bold transition-colors"
                >
                  {loc(language, 'ખાતું સેવ કરો', 'खाता सहेजें', 'Save Account')}
                </button>
              </form>
            )}
          </div>

          {onLoginWithOAuth && (
            <button
              type="button"
              disabled={isOAuthLoading}
              onClick={handleOAuthSignIn}
              className="w-full min-h-[40px] px-4 rounded-md border border-slate-200 hover:border-blue-400 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {isOAuthLoading ? (
                <Loader2 size={14} className="animate-spin text-[#1155CC]" />
              ) : (
                <Building2 size={14} className="text-[#1155CC]" />
              )}
              <span>{loc(language, 'Google એકાઉન્ટ સાથે લોગિન', 'Google खाते से लॉगिन', 'Sign In with Google')}</span>
            </button>
          )}
        </div>

        {/* Footer */}
        <div className="p-3.5 border-t border-slate-200 bg-slate-50 flex items-center justify-between shrink-0">
          <button
            type="button"
            onClick={() => {
              onSignOut();
              toast.info(loc(language, 'સફળતાપૂર્વક સાઇન-આઉટ થયા', 'सफलतापूर्वक साइन-आउट किया गया', 'Signed out successfully'));
            }}
            className="flex items-center gap-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50 px-3 py-2 rounded-md transition-colors"
          >
            <LogOut size={14} />
            <span>{loc(language, 'લોગ-આઉટ', 'लॉग-आउट', 'Log Out')}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-md bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold transition-colors"
          >
            {loc(language, 'પૂર્ણ (Done)', 'पूर्ण (Done)', 'Done')}
          </button>
        </div>
      </div>
    </div>
  );
};
