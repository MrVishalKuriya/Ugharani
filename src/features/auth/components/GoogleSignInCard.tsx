import React from 'react';
import { UserAccount } from '../../../shared/types';
import { AlertCircle, Loader2, ShieldCheck, Phone, Mail, X } from 'lucide-react';
import { GoogleJwtPayload } from '../utils/googleIdentity';
import { loc, AppLanguage } from '../../../shared/utils/localeStrings';

interface GoogleSignInCardProps {
  onLoginWithCredential?: (payload: GoogleJwtPayload, idToken: string) => Promise<any>;
  onLoginWithOAuth?: () => Promise<any>;
  onLogin?: (email: string, name: string) => void;
  onLoginWithPhone?: (phoneNumber: string, name?: string, businessName?: string) => void;
  savedAccounts?: UserAccount[];
  language?: AppLanguage;
  isLoading?: boolean;
  error?: string | null;
  onClearError?: () => void;
  onClose?: () => void;
}

/**
 * Clean single-account Google Sign-In screen.
 * No manual phone number input, no manual email form, no duplicate Google buttons.
 * Uses Google OAuth 2.0 with `user.phonenumbers.read` permission to fetch
 * Gmail profile + linked phone number automatically and store them in the database.
 */
export const GoogleSignInCard: React.FC<GoogleSignInCardProps> = ({
  onLoginWithOAuth,
  language = 'gu',
  isLoading = false,
  error = null,
  onClearError,
  onClose,
}) => {
  const [phoneInput, setPhoneInput] = React.useState('');
  const [linkPhone, setLinkPhone] = React.useState(true);

  const handleGoogleSignIn = async () => {
    if (onClearError) onClearError();
    const digits = phoneInput.replace(/\D/g, '').slice(-10);
    if (linkPhone && digits.length === 10) {
      try {
        localStorage.setItem('ugharani_pending_link_phone', `+91 ${digits}`);
      } catch {
        // Ignore
      }
    }
    if (!onLoginWithOAuth) return;
    try {
      await onLoginWithOAuth();
    } catch (err) {
      console.error('Google Sign-In error:', err);
    }
  };

  return (
    <div
      onClick={e => {
        if (onClose && e.target === e.currentTarget) onClose();
      }}
      className="min-h-screen flex items-center justify-center p-4 sm:p-8 bg-[#F3F5F9]"
    >
      <div className="w-full max-w-sm bg-white rounded-lg border border-slate-200 shadow-xl overflow-hidden">
        {/* Deep Blue Brand Header */}
        <div className="bg-[#1155CC] text-white px-6 py-7 text-center relative">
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

          <div className="w-14 h-14 mx-auto rounded-lg bg-white text-[#1155CC] font-black text-2xl flex items-center justify-center shadow-sm mb-3.5">
            ઉ
          </div>
          <h1 className="text-xl font-extrabold tracking-tight leading-tight">
            {loc(language, 'ઉઘરાણી (Ugharani Khata)', 'उघराणी (Ugharani Khata)', 'Ugharani Khata')}
          </h1>
          <p className="text-xs text-blue-100 mt-1">
            {loc(
              language,
              '100% સુરક્ષિત અને ફ્રી ડિજિટલ ખાતાબુક',
              '100% सुरक्षित और फ्री डिजिटल खाताबुक',
              '100% Safe & Free Digital Khatabook'
            )}
          </p>
        </div>

        {/* Single Google Sign-In Content */}
        <div className="p-6 space-y-5 text-center">
          <div className="space-y-1.5">
            <h2 className="text-base font-extrabold text-slate-900">
              {loc(
                language,
                'તમારા Google એકાઉન્ટથી લૉગિન કરો',
                'अपने Google अकाउंट से लॉगिन करें',
                'Sign in with your Google Account'
              )}
            </h2>
            <p className="text-xs text-slate-500 leading-relaxed">
              {loc(
                language,
                'લૉગિન સમયે Google તમારી Gmail વિગત અને લિંક થયેલો ફોન નંબર મેળવવાની પરવાનગી માંગશે અને આપમેળે ડેટાબેઝમાં સેવ કરશે.',
                'लॉगिन के समय Google आपकी Gmail जानकारी और लिंक मोबाइल नंबर की अनुमति मांगेगा और अपने आप डेटाबेस में सेव करेगा।',
                'Google will request permission to read your Gmail profile and linked phone number, saving them directly to your account.'
              )}
            </p>
          </div>

          {/* Optional Free Mobile Number Input (No Google Verification Needed) */}
          <div className="text-left space-y-2 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
            <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={linkPhone}
                onChange={e => setLinkPhone(e.target.checked)}
                className="rounded border-slate-300 text-[#1155CC] focus:ring-[#1155CC]"
              />
              <span>
                {loc(
                  language,
                  'લૉગિન સાથે મારો મોબાઇલ નંબર સેવ કરો',
                  'लॉगिन के साथ मेरा मोबाइल नंबर सेव करें',
                  'Save my mobile number with login'
                )}
              </span>
            </label>
            {linkPhone && (
              <div className="flex items-center rounded-lg border border-slate-300 bg-white overflow-hidden focus-within:ring-2 focus-within:ring-[#1155CC]">
                <span className="px-2.5 py-2 text-xs font-bold text-slate-500 bg-slate-100 border-r border-slate-200">
                  +91
                </span>
                <input
                  type="tel"
                  maxLength={10}
                  value={phoneInput}
                  onChange={e => setPhoneInput(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  placeholder="98765 43210"
                  className="w-full px-3 py-2 text-sm font-mono text-slate-900 focus:outline-none"
                />
              </div>
            )}
          </div>

          {error && (
            <div className="p-3 rounded-md bg-rose-50 border border-rose-200 text-left flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div className="text-xs text-rose-800">
                <p className="font-bold">
                  {loc(language, 'લૉગિન સૂચના', 'लॉगिन सूचना', 'Sign-in Notice')}
                </p>
                <p className="text-rose-700 mt-0.5">{error}</p>
              </div>
            </div>
          )}

          {/* ONE Single Official-Style Google OAuth Button */}
          <button
            type="button"
            disabled={isLoading}
            onClick={handleGoogleSignIn}
            className="w-full min-h-[48px] px-4 rounded-md border border-slate-300 bg-white hover:bg-slate-50 hover:border-[#1155CC] active:scale-[0.99] text-slate-800 font-bold text-sm shadow-xs transition-all flex items-center justify-center gap-3 disabled:opacity-65 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <Loader2 className="w-5 h-5 animate-spin text-[#1155CC] shrink-0" />
            ) : (
              <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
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
              {isLoading
                ? loc(
                    language,
                    'Google સાથે જોડાઈ રહ્યું છે...',
                    'Google से जुड़ रहे हैं...',
                    'Connecting to Google...'
                  )
                : loc(
                    language,
                    'Google સાથે ચાલુ રાખો',
                    'Google से जारी रखें',
                    'Continue with Google'
                  )}
            </span>
          </button>

          {/* Compact Permissions Summary */}
          <div className="pt-4 border-t border-slate-100 space-y-2.5 text-left">
            <div className="flex items-center gap-2.5 text-xs text-slate-600">
              <Mail className="w-4 h-4 text-[#1155CC] shrink-0" />
              <span>
                {loc(
                  language,
                  'Gmail નામ, ફોટો અને ઈમેલ આપમેળે લેવાશે',
                  'Gmail नाम, फोटो और ईमेल अपने आप लिए जाएंगे',
                  'Gmail name, photo & email imported automatically'
                )}
              </span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-slate-600">
              <Phone className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                {loc(
                  language,
                  'Google એકાઉન્ટ સાથે લિંક ફોન નંબરની પરવાનગી લઈને સેવ થશે',
                  'Google अकाउंट से लिंक फोन नंबर अनुमति लेकर सेव होगा',
                  'Linked Google phone number saved with your permission'
                )}
              </span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-slate-600">
              <ShieldCheck className="w-4 h-4 text-indigo-600 shrink-0" />
              <span>
                {loc(
                  language,
                  'સુરક્ષિત Google OAuth 2.0 સાઇન-ઇન',
                  'सुरक्षित Google OAuth 2.0 साइन-इन',
                  'Protected by Google OAuth 2.0'
                )}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
