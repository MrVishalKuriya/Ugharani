import React, { useState, useEffect } from 'react';
import { UserAccount } from '../../../shared/types';
import { Shield, ArrowRight, AlertCircle, Loader2, Building2, CheckCircle2, X } from 'lucide-react';
import {
  initGoogleIdentityServices,
  GoogleJwtPayload,
  GOOGLE_CLIENT_ID,
} from '../utils/googleIdentity';

interface GoogleSignInCardProps {
  onLoginWithCredential?: (payload: GoogleJwtPayload, idToken: string) => Promise<any>;
  onLoginWithOAuth?: () => Promise<any>;
  onLogin: (email: string, name: string) => void;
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
  savedAccounts,
  isLoading = false,
  error = null,
  onClearError,
  onClose,
}) => {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [validationMsg, setValidationMsg] = useState<string | null>(null);
  const [gisLoaded, setGisLoaded] = useState(false);

  // Initialize Google Identity Services (One-Tap & rendered official Google button)
  useEffect(() => {
    if (!onLoginWithCredential) return;

    const cleanup = initGoogleIdentityServices({
      buttonElementId: 'google-one-click-btn-container',
      autoPrompt: true,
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

    setGisLoaded(true);
    return cleanup;
  }, [onLoginWithCredential, onClearError]);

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

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationMsg(null);
    const trimmed = email.trim();
    if (!trimmed) {
      setValidationMsg('કૃપા કરીને માન્ય ઈમેલ દાખલ કરો (Please enter a valid email)');
      return;
    }
    if (!trimmed.includes('@') || !trimmed.includes('.')) {
      setValidationMsg('કૃપા કરીને સાચું Email એડ્રેસ લખો (Invalid email format)');
      return;
    }
    onLogin(trimmed, name.trim());
  };

  return (
    <div
      onClick={e => {
        if (onClose && e.target === e.currentTarget) onClose();
      }}
      className={`min-h-screen flex items-center justify-center p-4 animate-fadeIn ${
        onClose ? 'bg-slate-900/55 backdrop-blur-sm' : 'bg-transparent'
      }`}
    >
      <div className="w-full max-w-md glass-surface-strong p-6 sm:p-8 border border-slate-200/90 shadow-xl text-center relative">
        {onClose && (
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors"
            title="Back to Landing Page"
          >
            <X size={18} />
          </button>
        )}
        {/* Google 4-color emblem */}
        <div className="w-16 h-16 bg-white border border-slate-200 shadow-sm mx-auto flex items-center justify-center p-3 mb-4">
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

        <h1 className="text-2xl font-black text-slate-900 tracking-tight mb-1">
          ઉઘરાણી (Ugharani ERP)
        </h1>
        <p className="text-xs text-slate-500 font-medium mb-3">
          Google Workspace & Cloud Business Ledger
        </p>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full text-xs font-semibold border border-emerald-200 mb-5">
          <Shield size={13} className="text-emerald-600" />
          <span>Google 1-Click One-Tap Sign In</span>
        </div>

        {/* Global Error Notice */}
        {(error || validationMsg) && (
          <div className="mb-5 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-left flex items-start gap-2.5 animate-fadeIn">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div className="text-xs text-rose-800">
              <p className="font-bold">પ્રમાણીકરણ સૂચના (Auth Notice)</p>
              <p className="text-rose-700 mt-0.5">{error || validationMsg}</p>
            </div>
          </div>
        )}

        {/* 1. Official Google Identity Services 1-Click Container */}
        <div className="mb-4">
          <div
            id="google-one-click-btn-container"
            className="w-full flex justify-center min-h-[44px]"
          />
        </div>

        {/* 2. Direct Google OAuth Button Fallback */}
        {onLoginWithOAuth && (
          <button
            type="button"
            disabled={isLoading}
            onClick={handleOAuthClick}
            className="w-full py-3 px-4 rounded-2xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs shadow-xs hover:shadow-md transition-all flex items-center justify-center gap-2.5 active:scale-[0.99] disabled:opacity-60 mb-5"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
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

        {/* 3. 1-Tap Google Account Login for Saved Accounts */}
        {savedAccounts.length > 0 && (
          <div className="mb-6 text-left">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              સાચવેલા વેપારી ખાતાઓ (1-Tap Switch):
            </h3>
            <div className="space-y-2">
              {savedAccounts.map(acc => (
                <button
                  key={acc.id}
                  onClick={() => onLogin(acc.email, acc.displayName)}
                  className="w-full flex items-center justify-between p-3 rounded-2xl border border-slate-200 hover:border-blue-500 hover:bg-blue-50/50 transition-all group bg-slate-50/50"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={
                        acc.photoUrl ||
                        `https://ui-avatars.com/api/?name=${encodeURIComponent(
                          acc.displayName
                        )}&background=1a73e8&color=fff`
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
                      className="w-10 h-10 rounded-full object-cover border border-slate-200"
                    />
                    <div className="text-left">
                      <p className="font-bold text-sm text-slate-900 leading-tight">
                        {acc.displayName}
                      </p>
                      <p className="text-xs text-slate-500 flex items-center gap-1">
                        <Building2 size={11} />
                        <span>{acc.businessName}</span>
                      </p>
                    </div>
                  </div>
                  <ArrowRight
                    size={16}
                    className="text-slate-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all"
                  />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Divider */}
        <div className="relative my-5">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-200" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-white px-3 text-slate-400 font-semibold">
              અથવા સીધું Email દાખલ કરો
            </span>
          </div>
        </div>

        {/* Manual Google Account Entry */}
        <form onSubmit={handleManualSubmit} className="space-y-3 text-left">
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">
              Google Email ID *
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
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">
              વેપારીનું પૂરું નામ (Merchant Name)
            </label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Mahesh Parikh"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <button
            type="submit"
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 mt-4"
          >
            <span>ખાતામાં પ્રવેશ કરો (Enter Khata)</span>
          </button>
        </form>
      </div>
    </div>
  );
};
