import React, { useState, useEffect, useRef } from 'react';
import { UserAccount } from '../../../shared/types';
import {
  Phone,
  ArrowRight,
  AlertCircle,
  Loader2,
  Building2,
  X,
  Pencil,
  Mail,
  CheckCircle2,
  User,
} from 'lucide-react';
import {
  initGoogleIdentityServices,
  GoogleJwtPayload,
} from '../utils/googleIdentity';

interface GoogleSignInCardProps {
  onLoginWithCredential?: (payload: GoogleJwtPayload, idToken: string) => Promise<any>;
  onLoginWithOAuth?: () => Promise<any>;
  onLogin: (email: string, name: string) => void;
  onLoginWithPhone?: (phoneNumber: string, name?: string, businessName?: string) => void;
  savedAccounts: UserAccount[];
  isLoading?: boolean;
  error?: string | null;
  onClearError?: () => void;
  onClose?: () => void;
}

export const GoogleSignInCard: React.FC<GoogleSignInCardProps> = ({
  onLoginWithCredential,
  onLoginWithOAuth,
  onLogin,
  onLoginWithPhone,
  savedAccounts,
  isLoading = false,
  error = null,
  onClearError,
  onClose,
}) => {
  const [authTab, setAuthTab] = useState<'phone' | 'google'>('phone');
  const [phoneStep, setPhoneStep] = useState<'enter' | 'confirm'>('enter');
  const [phoneDigits, setPhoneDigits] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [shopName, setShopName] = useState('');

  // Email fallback fields
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [validationMsg, setValidationMsg] = useState<string | null>(null);
  const phoneInputRef = useRef<HTMLInputElement | null>(null);

  // Initialize Google Identity Services when Google tab is active
  useEffect(() => {
    if (!onLoginWithCredential || authTab !== 'google') return;

    const cleanup = initGoogleIdentityServices({
      buttonElementId: 'google-one-click-btn-container',
      autoPrompt: false,
      onSuccess: async (payload, idToken) => {
        try {
          if (onClearError) onClearError();
          await onLoginWithCredential(payload, idToken);
        } catch (err: any) {
          console.error('One-click sign in error:', err);
        }
      },
      onError: err => {
        console.warn('Google One-Tap notification:', err);
      },
    });

    return cleanup;
  }, [onLoginWithCredential, onClearError, authTab]);

  const formattedDisplayPhone =
    phoneDigits.length === 10
      ? `+91 ${phoneDigits.slice(0, 5)} ${phoneDigits.slice(5)}`
      : `+91 ${phoneDigits}`;

  const matchedAccount =
    phoneDigits.length === 10
      ? savedAccounts.find(
          acc => (acc.phoneNumber || '').replace(/\D/g, '').slice(-10) === phoneDigits
        )
      : undefined;

  const handleOAuthClick = async () => {
    if (onClearError) onClearError();
    setValidationMsg(null);
    if (onLoginWithOAuth) {
      try {
        await onLoginWithOAuth();
      } catch (err: any) {
        console.error('OAuth trigger error:', err);
      }
    }
  };

  const handlePhoneContinue = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationMsg(null);
    if (phoneDigits.length !== 10) {
      setValidationMsg('કૃપા કરીને 10 અંકનો માન્ય મોબાઇલ નંબર દાખલ કરો (Enter a valid 10-digit mobile number)');
      return;
    }

    if (matchedAccount) {
      setOwnerName(prev => prev || matchedAccount.displayName || '');
      setShopName(prev => prev || matchedAccount.businessName || '');
    }
    setPhoneStep('confirm');
  };

  const handleEditPhoneNumber = () => {
    setValidationMsg(null);
    setPhoneStep('enter');
    setTimeout(() => {
      phoneInputRef.current?.focus();
    }, 40);
  };

  const handlePhoneConfirmLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationMsg(null);
    if (phoneDigits.length !== 10) {
      setPhoneStep('enter');
      setValidationMsg('કૃપા કરીને 10 અંકનો માન્ય મોબાઇલ નંબર દાખલ કરો');
      return;
    }
    if (onLoginWithPhone) {
      if (email.trim()) {
        try {
          localStorage.setItem('ugharani_pending_link_email', email.trim());
        } catch {
          // Ignore
        }
      }
      onLoginWithPhone(phoneDigits, ownerName.trim(), shopName.trim());
    } else {
      onLogin(`${phoneDigits}@phone.ugharani.app`, ownerName.trim() || `Merchant ${phoneDigits.slice(-4)}`);
    }
  };

  const handleManualEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationMsg(null);
    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes('@') || !trimmed.includes('.')) {
      setValidationMsg('કૃપા કરીને સાચું Email એડ્રેસ લખો (Enter a valid email address)');
      return;
    }
    onLogin(trimmed, name.trim());
  };

  const handleSavedAccountClick = (acc: UserAccount) => {
    if (acc.authProvider === 'PHONE' && acc.phoneNumber && onLoginWithPhone) {
      onLoginWithPhone(acc.phoneNumber, acc.displayName, acc.businessName);
      return;
    }
    onLogin(acc.email, acc.displayName);
  };

  return (
    <div
      onClick={e => {
        if (onClose && e.target === e.currentTarget) onClose();
      }}
      className={`min-h-screen flex items-center justify-center p-3 sm:p-4 ${
        onClose ? 'bg-slate-900/55 backdrop-blur-xs' : 'bg-[#F3F5F9]'
      }`}
    >
      <div className="w-full max-w-md bg-white rounded-lg border border-slate-200 shadow-xl overflow-hidden">
        {/* Authentic Khatabook Deep Blue Top Brand Header */}
        <div className="bg-[#1155CC] text-white px-5 py-5 relative">
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="absolute top-3 right-3 w-9 h-9 rounded-md hover:bg-white/15 text-white flex items-center justify-center transition-colors"
              aria-label="Close"
            >
              <X size={18} />
            </button>
          )}
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-md bg-white text-[#1155CC] font-black text-lg flex items-center justify-center shrink-0 shadow-xs">
              ઉ
            </div>
            <div className="min-w-0 text-left">
              <h1 className="text-lg font-extrabold tracking-tight leading-tight">
                ઉઘરાણી (Ugharani Khata)
              </h1>
              <p className="text-xs text-blue-100 mt-0.5">
                100% Safe & Free Digital Khatabook
              </p>
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-6">
          {/* Login Method Segmented Switch (Mobile Number | Google / Email) */}
          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-md mb-5">
            <button
              type="button"
              onClick={() => {
                setAuthTab('phone');
                setValidationMsg(null);
              }}
              className={`min-h-[38px] rounded-md text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
                authTab === 'phone'
                  ? 'bg-white text-[#1155CC] shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Phone size={14} />
              <span>મોબાઇલ નંબર (Mobile)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthTab('google');
                setValidationMsg(null);
              }}
              className={`min-h-[38px] rounded-md text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
                authTab === 'google'
                  ? 'bg-white text-[#1155CC] shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Mail size={14} />
              <span>Google / Email</span>
            </button>
          </div>

          {/* Global Error / Validation Notice */}
          {(error || validationMsg) && (
            <div className="mb-4 p-3 rounded-md bg-rose-50 border border-rose-200 text-left flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div className="text-xs text-rose-800">
                <p className="font-bold">લૉગિન સૂચના</p>
                <p className="text-rose-700 mt-0.5">{error || validationMsg}</p>
              </div>
            </div>
          )}

          {/* TAB 1: Khatabook Mobile Phone Login with Edit Option */}
          {authTab === 'phone' ? (
            phoneStep === 'enter' ? (
              <form onSubmit={handlePhoneContinue} className="space-y-4 text-left">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">
                    તમારો મોબાઇલ નંબર દાખલ કરો (Mobile Number) *
                  </label>
                  <div className="flex items-stretch">
                    <div className="px-3 bg-slate-100 border border-r-0 border-slate-300 rounded-l-md flex items-center gap-1.5 text-sm font-bold text-slate-700 shrink-0">
                      <span>🇮🇳</span>
                      <span className="tabular-nums">+91</span>
                    </div>
                    <input
                      ref={phoneInputRef}
                      type="tel"
                      inputMode="numeric"
                      autoFocus
                      required
                      maxLength={10}
                      value={phoneDigits}
                      onChange={e => {
                        const clean = e.target.value.replace(/\D/g, '').slice(0, 10);
                        setPhoneDigits(clean);
                        setValidationMsg(null);
                      }}
                      placeholder="98765 43210"
                      className="flex-1 min-w-0 px-3.5 py-3 border border-slate-300 rounded-r-md bg-white text-base font-bold tracking-wider text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1155CC] focus:border-[#1155CC]"
                    />
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1.5">
                    આ નંબર પર તમારું ડિજિટલ ખાતાબુક અને ઉઘરાણી ડેટા સુરક્ષિત રહેશે.
                  </p>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    દુકાન / પેઢીનું નામ (Shop Name — Optional)
                  </label>
                  <input
                    type="text"
                    value={shopName}
                    onChange={e => setShopName(e.target.value)}
                    placeholder="દા.ત. શ્રી ગણેશ ટ્રેડર્સ / Patel Store"
                    className="w-full px-3.5 py-2.5 rounded-md border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1155CC]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={phoneDigits.length < 10}
                  className="w-full min-h-[46px] bg-[#1155CC] hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white rounded-md text-sm font-extrabold uppercase tracking-wide flex items-center justify-center gap-2 transition-colors shadow-xs"
                >
                  <span>આગળ વધો (Continue)</span>
                  <ArrowRight size={16} />
                </button>
              </form>
            ) : (
              /* Step 2: Confirm Phone Number with 1-Tap EDIT Button */
              <form onSubmit={handlePhoneConfirmLogin} className="space-y-4 text-left">
                <div className="p-3.5 rounded-md bg-blue-50/70 border border-blue-200 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <span className="text-[11px] font-semibold text-slate-500 block">
                      લૉગિન મોબાઇલ નંબર (Login Number)
                    </span>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span className="text-base font-extrabold text-slate-900 tabular-nums">
                        {formattedDisplayPhone}
                      </span>
                    </div>
                  </div>

                  {/* Direct Edit Phone Number Button */}
                  <button
                    type="button"
                    onClick={handleEditPhoneNumber}
                    className="min-h-[36px] px-3 py-1.5 rounded-md bg-white border border-blue-300 hover:bg-blue-50 text-[#1155CC] text-xs font-bold inline-flex items-center gap-1.5 shrink-0 transition-colors"
                  >
                    <Pencil size={13} />
                    <span>બદલો (Edit)</span>
                  </button>
                </div>

                {matchedAccount && (
                  <p className="text-xs font-semibold text-emerald-700">
                    તમારું જૂનું ખાતું મળ્યું ({matchedAccount.businessName}) — સીધો પ્રવેશ કરો.
                  </p>
                )}

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    તમારું નામ (Owner Name)
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={ownerName}
                      onChange={e => setOwnerName(e.target.value)}
                      placeholder="દા.ત. મહેશભાઈ પટેલ"
                      className="w-full pl-9 pr-3 py-2.5 rounded-md border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#1155CC]"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    દુકાન / પેઢીનું નામ (Business Name)
                  </label>
                  <div className="relative">
                    <Building2 className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={shopName}
                      onChange={e => setShopName(e.target.value)}
                      placeholder="દા.ત. પટેલ ટ્રેડર્સ"
                      className="w-full pl-9 pr-3 py-2.5 rounded-md border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#1155CC]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleEditPhoneNumber}
                    className="min-h-[46px] rounded-md border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-bold transition-colors"
                  >
                    નંબર બદલો
                  </button>
                  <button
                    type="submit"
                    className="col-span-2 min-h-[46px] bg-[#15803D] hover:bg-emerald-700 text-white rounded-md text-sm font-extrabold uppercase tracking-wide flex items-center justify-center gap-1.5 shadow-xs transition-colors"
                  >
                    <span>ખાતામાં પ્રવેશ કરો</span>
                    <ArrowRight size={16} />
                  </button>
                </div>
              </form>
            )
          ) : (
            /* TAB 2: Google & Email Sign-In */
            <div className="space-y-4">
              <div
                id="google-one-click-btn-container"
                className="w-full flex justify-center min-h-[44px]"
              />

              {onLoginWithOAuth && (
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={handleOAuthClick}
                  className="w-full min-h-[44px] px-4 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs transition-colors flex items-center justify-center gap-2.5 disabled:opacity-60"
                >
                  {isLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin text-[#1155CC]" />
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
                  <span>
                    {isLoading ? 'Google સાથે જોડાઈ રહ્યું છે...' : 'Google OAuth સાથે સાઇન-ઇન કરો'}
                  </span>
                </button>
              )}

              <div className="relative my-3">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-200" />
                </div>
                <div className="relative flex justify-center text-[11px]">
                  <span className="bg-white px-2.5 text-slate-400 font-semibold">
                    અથવા Email દાખલ કરો
                  </span>
                </div>
              </div>

              <form onSubmit={handleManualEmailSubmit} className="space-y-3 text-left">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Email ID *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={e => {
                      setEmail(e.target.value);
                      setValidationMsg(null);
                    }}
                    placeholder="merchant@example.com"
                    className="w-full px-3.5 py-2.5 rounded-md border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#1155CC]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    વેપારીનું પૂરું નામ (Merchant Name)
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="Mahesh Parikh"
                    className="w-full px-3.5 py-2.5 rounded-md border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#1155CC]"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full min-h-[44px] bg-[#1155CC] hover:bg-blue-700 text-white rounded-md text-sm font-bold transition-colors"
                >
                  ખાતામાં પ્રવેશ કરો (Enter Khata)
                </button>
              </form>
            </div>
          )}

          {/* Saved Merchant Accounts (1-Tap Quick Login) */}
          {savedAccounts.length > 0 && (
            <div className="mt-5 pt-4 border-t border-slate-200 text-left">
              <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                સાચવેલા ખાતાઓ (1-Tap Login)
              </h3>
              <div className="space-y-2">
                {savedAccounts.map(acc => (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() => handleSavedAccountClick(acc)}
                    className="w-full flex items-center justify-between p-2.5 rounded-md border border-slate-200 hover:border-[#1155CC] hover:bg-blue-50/40 transition-colors group bg-slate-50/50"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-9 h-9 rounded-md bg-[#1155CC] text-white font-extrabold text-xs flex items-center justify-center shrink-0">
                        {(acc.businessName || acc.displayName || 'M').slice(0, 2).toUpperCase()}
                      </div>
                      <div className="text-left min-w-0">
                        <p className="font-bold text-xs sm:text-sm text-slate-900 leading-tight truncate">
                          {acc.businessName || acc.displayName}
                        </p>
                        <p className="text-[11px] text-slate-500 tabular-nums truncate mt-0.5">
                          {acc.phoneNumber || acc.email}
                        </p>
                      </div>
                    </div>
                    <ArrowRight
                      size={15}
                      className="text-slate-400 group-hover:text-[#1155CC] shrink-0 transition-colors"
                    />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
