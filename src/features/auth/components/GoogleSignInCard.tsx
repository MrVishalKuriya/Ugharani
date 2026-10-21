import React, { useState } from 'react';
import { UserAccount } from '../../../shared/types';
import { Shield, ArrowRight } from 'lucide-react';

interface GoogleSignInCardProps {
  onLogin: (email: string, name: string) => void;
  savedAccounts: UserAccount[];
}

export const GoogleSignInCard: React.FC<GoogleSignInCardProps> = ({ onLogin, savedAccounts }) => {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    onLogin(email, name);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gray-50 dark:bg-[#131314]">
      <div className="w-full max-w-md bg-white dark:bg-[#1e1f20] rounded-3xl p-8 border border-gray-200 dark:border-neutral-700 shadow-xl text-center">
        
        {/* Google 4-color emblem */}
        <div className="w-16 h-16 rounded-full bg-white dark:bg-neutral-800 border border-gray-200 dark:border-neutral-700 shadow-sm mx-auto flex items-center justify-center gap-1.5 mb-4">
          <span className="w-2.5 h-2.5 rounded-full bg-[#1A73E8]" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#D93025]" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#F9AB00]" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#1E8E3E]" />
        </div>

        <h1 className="text-2xl font-black text-gray-900 dark:text-gray-100 mb-1">ઉઘરાણી (Ugharani)</h1>
        <p className="text-xs text-gray-500 mb-4">Digital Khata & Cloud Payment Ledger</p>

        <div className="inline-flex items-center gap-2 px-3 py-1 bg-green-50 dark:bg-green-950/30 text-green-700 dark:text-green-400 rounded-full text-xs font-semibold border border-green-200 dark:border-green-800 mb-6">
          <Shield size={13} />
          <span>Google સુરક્ષિત ઓટો-સિંક</span>
        </div>

        {/* 1-Tap Google Account Login for Saved Accounts */}
        {savedAccounts.length > 0 && (
          <div className="mb-6 text-left">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">1-Tap Fast Login:</h3>
            <div className="space-y-2">
              {savedAccounts.map(acc => (
                <button
                  key={acc.id}
                  onClick={() => onLogin(acc.email, acc.displayName)}
                  className="w-full flex items-center justify-between p-3 rounded-2xl border border-gray-200 dark:border-neutral-700 hover:border-blue-500 hover:bg-blue-50/50 dark:hover:bg-blue-950/20 transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={acc.photoUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(acc.displayName)}`}
                      alt={acc.displayName}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                    <div className="text-left">
                      <p className="font-bold text-sm text-gray-900 dark:text-gray-100 leading-tight">{acc.displayName}</p>
                      <p className="text-xs text-gray-500">{acc.businessName}</p>
                    </div>
                  </div>
                  <ArrowRight size={16} className="text-gray-400 group-hover:text-blue-600 transition-colors" />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Manual Google Account Entry */}
        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-200 dark:border-neutral-700" /></div>
          <div className="relative flex justify-center text-xs uppercase"><span className="bg-white dark:bg-[#1e1f20] px-3 text-gray-400 font-semibold">અથવા અન્ય Email</span></div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 text-left">
          <div>
            <label className="text-xs font-semibold text-gray-600 dark:text-gray-400 block mb-1">Google Email *</label>
            <input
              type="email"
              required
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="vishalpravinbhai6@gmail.com"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-600 dark:text-gray-400 block mb-1">વેપારીનું નામ (Name)</label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Vishal Patel"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <button
            type="submit"
            className="w-full py-3 bg-[#1A73E8] hover:bg-blue-600 text-white rounded-xl text-sm font-bold shadow-sm transition-colors flex items-center justify-center gap-2 mt-4"
          >
            <span>Google સાથે સાઇન-ઇન કરો</span>
          </button>
        </form>
      </div>
    </div>
  );
};
