import React, { useState } from 'react';
import { UserAccount } from '../../../shared/types';
import { AlertCircle, CheckCircle2, Eye, EyeOff, Loader2, ShieldCheck, X, ArrowRight, Globe, Smartphone } from 'lucide-react';
import { GoogleJwtPayload } from '../utils/googleIdentity';
import { loc, AppLanguage } from '../../../shared/utils/localeStrings';

interface GoogleSignInCardProps {
  onLoginWithCredential?: (payload: GoogleJwtPayload, idToken: string) => Promise<any>;
  onLoginWithOAuth?: () => Promise<any>;
  onSignInWithEmail?: (email: string, password: string) => Promise<any>;
  onSignUpWithEmail?: (email: string, password: string, fullName?: string) => Promise<any>;
  onLogin?: (email: string, name: string) => void;
  savedAccounts?: UserAccount[];
  language?: AppLanguage;
  isLoading?: boolean;
  error?: string | null;
  onClearError?: () => void;
  onClose?: () => void;
}

/**
 * Full-screen, cardless authentication page.
 * - No boxed card UI
 * - No phone number authentication
 * - Explicit Sign In / Sign Up tabs (email & password works seamlessly on iPhone / Safari / desktop)
 * - Single clean Google Sign-In button
 */
export const GoogleSignInCard: React.FC<GoogleSignInCardProps> = ({
  onLoginWithOAuth,
  onSignInWithEmail,
  onSignUpWithEmail,
  language = 'gu',
  isLoading = false,
  error = null,
  onClearError,
  onClose,
}) => {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localMessage, setLocalMessage] = useState<string | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  const switchMode = (nextMode: 'signin' | 'signup') => {
    setMode(nextMode);
    setLocalError(null);
    setLocalMessage(null);
    if (onClearError) onClearError();
  };

  const handleGoogleSignIn = async () => {
    setLocalError(null);
    setLocalMessage(null);
    if (onClearError) onClearError();
    if (!onLoginWithOAuth) return;
    try {
      await onLoginWithOAuth();
    } catch (err) {
      console.error('Google Sign-In error:', err);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setLocalMessage(null);
    if (onClearError) onClearError();

    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setLocalError(
        loc(
          language,
          'કૃપા કરીને ઈમેલ અને પાસવર્ડ બંને દાખલ કરો.',
          'कृपया ईमेल और पासवर्ड दोनों दर्ज करें।',
          'Please enter both email and password.'
        )
      );
      return;
    }

    try {
      if (mode === 'signin') {
        if (!onSignInWithEmail) return;
        await onSignInWithEmail(cleanEmail, password);
      } else {
        if (!onSignUpWithEmail) return;
        const result = await onSignUpWithEmail(cleanEmail, password, fullName.trim() || undefined);
        if (result?.needsEmailConfirmation) {
          setLocalMessage(
            loc(
              language,
              'તમારા ઈમેલ પર કન્ફર્મેશન લિંક મોકલાઈ છે. કૃપા કરીને ઈમેલ ચકાસીને સાઇન-ઇન કરો.',
              'आपके ईमेल पर कन्फर्मेशन लिंक भेजा गया है। कृपया ईमेल सत्यापित करके साइन-इन करें।',
              'A confirmation link has been sent to your email. Please verify and sign in.'
            )
          );
          setMode('signin');
          setPassword('');
        }
      }
    } catch (err: any) {
      if (!err) return;
      // Hook also sets authError, keep UI synced cleanly
      setLocalError(err.message || 'Authentication failed.');
    }
  };

  const activeError = error || localError;

  return (
    <div className="min-h-screen w-full bg-white grid grid-cols-1 lg:grid-cols-2">
      {/* Left Brand Canvas (Desktop Full-Height Split — Zero Cards) */}
      <aside className="hidden lg:flex flex-col justify-between bg-gradient-to-br from-[#0B3B96] via-[#1155CC] to-[#1D4ED8] text-white p-12 xl:p-16 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-white/10 blur-3xl pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-32 -left-20 w-[28rem] h-[28rem] rounded-full bg-indigo-400/20 blur-3xl pointer-events-none"
        />

        <div className="relative flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-white text-[#1155CC] font-black text-2xl flex items-center justify-center shadow-sm">
            ઉ
          </div>
          <div>
            <span className="font-extrabold text-xl tracking-tight block leading-none">ઉઘરાણી</span>
            <span className="text-[11px] text-blue-200 uppercase tracking-widest font-semibold">
              Ugharani Khata
            </span>
          </div>
        </div>

        <div className="relative space-y-6 max-w-md">
          <h1 className="text-4xl xl:text-5xl font-black leading-[1.12] tracking-tight">
            {loc(
              language,
              'તમારા વેપારનો ડિજિટલ હિસાબ, હંમેશા સુરક્ષિત.',
              'आपके व्यापार का डिजिटल हिसाब, हमेशा सुरक्षित।',
              'Simple, secure digital ledger for your business.'
            )}
          </h1>
          <p className="text-blue-100 text-sm leading-relaxed">
            {loc(
              language,
              'iPhone, Android અને ડેસ્કટોપ પર એક જ એકાઉન્ટથી ખાતાવહી, ઉઘરાણી અને બિલિંગ મેનેજ કરો.',
              'iPhone, Android और डेस्कटॉप पर एक ही अकाउंट से खाताबही, उघराणी और बिलिंग मैनेज करें।',
              'Manage customers, dues, cashbook, and billing from one account across iPhone, Android, and desktop.'
            )}
          </p>

          <div className="pt-4 space-y-3 text-sm text-blue-50">
            <div className="flex items-center gap-3">
              <ShieldCheck className="w-5 h-5 text-emerald-300 shrink-0" />
              <span>
                {loc(
                  language,
                  'ક્લાઉડ બેકઅપ અને મલ્ટી-ડિવાઇસ સિંક',
                  'क्लाउड बैकअप और मल्टी-डिवाइस सिंक',
                  'Cloud backup & multi-device sync'
                )}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <Smartphone className="w-5 h-5 text-sky-200 shrink-0" />
              <span>
                {loc(
                  language,
                  'iPhone (Safari), Android અને PC સપોર્ટ',
                  'iPhone (Safari), Android और PC सपोर्ट',
                  'Works seamlessly on iPhone, Android & Web'
                )}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <Globe className="w-5 h-5 text-indigo-200 shrink-0" />
              <span>ગુજરાતી • हिन्दी • English</span>
            </div>
          </div>
        </div>

        <p className="relative text-xs text-blue-200/90">
          © {new Date().getFullYear()} Ugharani Digital Ledger
        </p>
      </aside>

      {/* Right Full-Screen Open Auth Surface (Zero Cards / Zero Boxes) */}
      <main className="relative flex flex-col justify-center px-6 py-6 sm:py-10 sm:px-12 lg:px-16 xl:px-24 min-h-screen w-full">
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="absolute top-5 right-5 sm:top-7 sm:right-7 w-10 h-10 rounded-full hover:bg-slate-100 text-slate-600 flex items-center justify-center transition-colors"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        )}

        <div className="w-full max-w-md mx-auto space-y-5 sm:space-y-8">
          {/* Mobile Brand Header */}
          <div className="flex lg:hidden items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#1155CC] text-white font-black text-xl flex items-center justify-center">
              ઉ
            </div>
            <div>
              <span className="font-extrabold text-lg text-slate-900 tracking-tight block leading-none">
                ઉઘરાણી
              </span>
              <span className="text-[11px] text-slate-500 font-semibold">Ugharani Khata</span>
            </div>
          </div>

          {/* Heading */}
          <div className="space-y-2">
            <h2 className="text-3xl font-black text-slate-900 tracking-tight">
              {mode === 'signin'
                ? loc(language, 'ફરી સ્વાગત છે', 'फिर से स्वागत है', 'Welcome back')
                : loc(language, 'નવું એકાઉન્ટ બનાવો', 'नया अकाउंट बनाएं', 'Create your account')}
            </h2>
            <p className="text-sm text-slate-500">
              {mode === 'signin'
                ? loc(
                    language,
                    'Google અથવા તમારા ઈમેલથી સાઇન-ઇન કરો.',
                    'Google या अपने ईमेल से साइन-इन करें।',
                    'Sign in with Google or your email to continue.'
                  )
                : loc(
                    language,
                    'iPhone, Android અને Web માટે તમારું ફ્રી ખાતાવહી એકાઉન્ટ બનાવો.',
                    'iPhone, Android और Web के लिए अपना फ्री खाताबही अकाउंट बनाएं।',
                    'Get started on iPhone, Android, and desktop in seconds.'
                  )}
            </p>
          </div>

          {/* Minimal Underline Sign In / Sign Up Tabs */}
          <div className="flex border-b border-slate-200">
            <button
              type="button"
              onClick={() => switchMode('signin')}
              className={`flex-1 pb-3 text-sm font-bold transition-colors border-b-2 -mb-px ${
                mode === 'signin'
                  ? 'border-[#1155CC] text-[#1155CC]'
                  : 'border-transparent text-slate-400 hover:text-slate-700'
              }`}
            >
              {loc(language, 'સાઇન-ઇન (Sign In)', 'साइन-इन (Sign In)', 'Sign In')}
            </button>
            <button
              type="button"
              onClick={() => switchMode('signup')}
              className={`flex-1 pb-3 text-sm font-bold transition-colors border-b-2 -mb-px ${
                mode === 'signup'
                  ? 'border-[#1155CC] text-[#1155CC]'
                  : 'border-transparent text-slate-400 hover:text-slate-700'
              }`}
            >
              {loc(language, 'સાઇન-અપ (Sign Up)', 'साइन-अप (Sign Up)', 'Sign Up')}
            </button>
          </div>

          {/* Primary Google Sign-In Button */}
          <button
            type="button"
            disabled={isLoading}
            onClick={handleGoogleSignIn}
            className="w-full h-12 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 hover:border-slate-400 active:scale-[0.99] text-slate-800 font-bold text-sm transition-all flex items-center justify-center gap-3 disabled:opacity-60 disabled:cursor-not-allowed"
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
              {mode === 'signin'
                ? loc(language, 'Google સાથે સાઇન-ઇન કરો', 'Google से साइन-इन करें', 'Sign in with Google')
                : loc(language, 'Google સાથે સાઇન-અપ કરો', 'Google से साइन-अप करें', 'Sign up with Google')}
            </span>
          </button>

          {/* Hairline Divider */}
          <div className="relative flex items-center">
            <div className="flex-grow border-t border-slate-200" />
            <span className="px-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">
              {loc(language, 'અથવા ઈમેલથી', 'या ईमेल से', 'or with email')}
            </span>
            <div className="flex-grow border-t border-slate-200" />
          </div>

          {/* Notices */}
          {localMessage && (
            <div className="flex items-start gap-2.5 text-xs text-emerald-700 bg-emerald-50 px-3.5 py-3 rounded-lg">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <p className="leading-relaxed">{localMessage}</p>
            </div>
          )}

          {activeError && (
            <div className="flex items-start gap-2.5 text-xs text-rose-700 bg-rose-50 px-3.5 py-3 rounded-lg">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <p className="leading-relaxed">{activeError}</p>
            </div>
          )}

          {/* Open Email / Password Form (iPhone & Universal Friendly) */}
          <form onSubmit={handleEmailSubmit} className="space-y-4">
            {mode === 'signup' && (
              <div className="space-y-1.5">
                <label htmlFor="auth-name" className="block text-xs font-bold text-slate-700">
                  {loc(language, 'પૂરું નામ', 'पूरा नाम', 'Full Name')}
                </label>
                <input
                  id="auth-name"
                  type="text"
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  placeholder={loc(language, 'તમારું નામ', 'आपका नाम', 'Your name')}
                  autoComplete="name"
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1155CC]/30 focus:border-[#1155CC] transition-all"
                />
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="auth-email" className="block text-xs font-bold text-slate-700">
                {loc(language, 'ઈમેલ એડ્રેસ', 'ईमेल पता', 'Email Address')}
              </label>
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                className="w-full h-11 px-3.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1155CC]/30 focus:border-[#1155CC] transition-all"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="auth-password" className="block text-xs font-bold text-slate-700">
                {loc(language, 'પાસવર્ડ', 'पासवर्ड', 'Password')}
              </label>
              <div className="relative">
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={mode === 'signup' ? 6 : 1}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder={
                    mode === 'signup'
                      ? loc(language, 'ઓછામાં ઓછા 6 અક્ષર', 'कम से कम 6 अक्षर', 'Min. 6 characters')
                      : '••••••••'
                  }
                  autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                  className="w-full h-11 pl-3.5 pr-10 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1155CC]/30 focus:border-[#1155CC] transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(prev => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1"
                  aria-label={
                    showPassword
                      ? loc(language, 'પાસવર્ડ છુપાવો', 'पासवर्ड छिपाएं', 'Hide password')
                      : loc(language, 'પાસવર્ડ બતાવો', 'पासवर्ड दिखाएं', 'Show password')
                  }
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-12 rounded-xl bg-[#1155CC] hover:bg-[#0E46AA] text-white font-bold text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed mt-2"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <span>
                    {mode === 'signin'
                      ? loc(language, 'સાઇન-ઇન કરો', 'साइन-इन करें', 'Sign In')
                      : loc(language, 'એકાઉન્ટ બનાવો', 'अकाउंट बनाएं', 'Create Account')}
                  </span>
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          {/* Footer Mode Switch */}
          <p className="text-center text-xs text-slate-500">
            {mode === 'signin' ? (
              <>
                {loc(language, 'નવા યુઝર છો? ', 'नए यूज़र हैं? ', "Don't have an account? ")}
                <button
                  type="button"
                  onClick={() => switchMode('signup')}
                  className="font-bold text-[#1155CC] hover:underline"
                >
                  {loc(language, 'સાઇન-અપ કરો', 'साइन-अप करें', 'Sign up')}
                </button>
              </>
            ) : (
              <>
                {loc(language, 'પહેલેથી એકાઉન્ટ છે? ', 'पहले से अकाउंट है? ', 'Already have an account? ')}
                <button
                  type="button"
                  onClick={() => switchMode('signin')}
                  className="font-bold text-[#1155CC] hover:underline"
                >
                  {loc(language, 'સાઇન-ઇન કરો', 'साइन-इन करें', 'Sign in')}
                </button>
              </>
            )}
          </p>
        </div>
      </main>
    </div>
  );
};
