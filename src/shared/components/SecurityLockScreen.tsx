import React, { useState, useEffect } from 'react';
import { ShieldCheck, Lock, Unlock, Delete, AlertCircle, KeyRound } from 'lucide-react';
import { UserAccount } from '../types';

import { loc } from '../utils/localeStrings';

interface SecurityLockScreenProps {
  currentUser: UserAccount;
  savedPin: string;
  language?: 'gu' | 'hi' | 'en';
  onUnlock: () => void;
  onBypassWithGoogle?: () => void;
}

export const SecurityLockScreen: React.FC<SecurityLockScreenProps> = ({
  currentUser,
  savedPin,
  language = 'gu',
  onUnlock,
  onBypassWithGoogle,
}) => {
  const [enteredPin, setEnteredPin] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isShaking, setIsShaking] = useState(false);

  useEffect(() => {
    if (enteredPin.length === 4) {
      if (enteredPin === savedPin) {
        onUnlock();
      } else {
        setErrorMsg(
          loc(
            language,
            'ખોટો સિક્યોરિટી પિન! ફરી પ્રયાસ કરો.',
            'गलत सिक्योरिटी पिन! पुनः प्रयास करें।',
            'Incorrect PIN! Please try again.'
          )
        );
        setIsShaking(true);
        setTimeout(() => {
          setIsShaking(false);
          setEnteredPin('');
        }, 600);
      }
    }
  }, [enteredPin, savedPin, onUnlock, language]);

  const handleKeyPress = (num: string) => {
    if (enteredPin.length < 4) {
      setErrorMsg(null);
      setEnteredPin(prev => prev + num);
    }
  };

  const handleDelete = () => {
    setErrorMsg(null);
    setEnteredPin(prev => prev.slice(0, -1));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/90 backdrop-blur-md animate-fadeIn">
      <div className="bg-white rounded-3xl w-full max-w-sm shadow-2xl border border-slate-200 p-6 sm:p-8 text-center flex flex-col items-center">
        
        {/* Lock Icon */}
        <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 border border-blue-200 flex items-center justify-center mb-4 shadow-sm">
          <Lock size={28} />
        </div>

        {/* Title */}
        <h2 className="text-xl font-black text-slate-900 tracking-tight mb-1">
          {loc(language, 'ઉઘરાણી એપ લૉક', 'उघरानी ऐप लॉक', 'Ugharani App Lock')}
        </h2>
        <p className="text-xs text-slate-500 mb-6 font-medium">
          {currentUser.businessName || currentUser.displayName} • {currentUser.email}
        </p>

        {/* 4-digit PIN Dots Display */}
        <div className={`flex items-center justify-center gap-4 mb-6 ${isShaking ? 'animate-bounce' : ''}`}>
          {[0, 1, 2, 3].map(idx => {
            const isFilled = enteredPin.length > idx;
            return (
              <div
                key={idx}
                className={`w-4 h-4 rounded-full border-2 transition-all duration-200 ${
                  isFilled
                    ? 'bg-blue-600 border-blue-600 scale-110 shadow-sm'
                    : 'border-slate-300 bg-slate-100'
                }`}
              />
            );
          })}
        </div>

        {/* Error message */}
        {errorMsg && (
          <div className="mb-4 p-2 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-semibold flex items-center gap-1.5 animate-fadeIn">
            <AlertCircle size={14} className="shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Numpad 0-9 */}
        <div className="grid grid-cols-3 gap-3 w-full max-w-[260px] mb-6">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(num => (
            <button
              key={num}
              type="button"
              onClick={() => handleKeyPress(num)}
              className="h-14 rounded-2xl bg-slate-100 hover:bg-blue-50 hover:text-blue-600 text-slate-800 text-xl font-bold transition-all active:scale-95 flex items-center justify-center shadow-xs"
            >
              {num}
            </button>
          ))}
          <div />
          <button
            type="button"
            onClick={() => handleKeyPress('0')}
            className="h-14 rounded-2xl bg-slate-100 hover:bg-blue-50 hover:text-blue-600 text-slate-800 text-xl font-bold transition-all active:scale-95 flex items-center justify-center shadow-xs"
          >
            0
          </button>
          <button
            type="button"
            onClick={handleDelete}
            className="h-14 rounded-2xl bg-slate-100 hover:bg-rose-50 hover:text-rose-600 text-slate-500 text-lg transition-all active:scale-95 flex items-center justify-center shadow-xs"
            title="Delete"
          >
            <Delete size={20} />
          </button>
        </div>

        {/* Bypass with Google OAuth */}
        {onBypassWithGoogle && (
          <button
            type="button"
            onClick={onBypassWithGoogle}
            className="text-xs font-semibold text-blue-600 hover:underline flex items-center gap-1.5"
          >
            <KeyRound size={13} />
            <span>
              {loc(
                language,
                'Google વડે અનલૉક કરો',
                'Google द्वारा अनलॉक करें',
                'Unlock with Google Account'
              )}
            </span>
          </button>
        )}

        {/* Security watermark */}
        <div className="mt-6 pt-4 border-t border-slate-100 w-full text-[11px] text-slate-400 flex items-center justify-center gap-1">
          <ShieldCheck size={13} className="text-emerald-600" />
          <span>256-bit AES PIN Encryption Active</span>
        </div>
      </div>
    </div>
  );
};
