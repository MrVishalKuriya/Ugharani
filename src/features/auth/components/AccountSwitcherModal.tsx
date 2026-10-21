import React, { useState } from 'react';
import { UserAccount } from '../../../shared/types';
import { X, Check, Plus, LogOut, ShieldCheck, Building2 } from 'lucide-react';

interface AccountSwitcherModalProps {
  currentUser: UserAccount | null;
  accounts: UserAccount[];
  onSwitch: (account: UserAccount) => void;
  onAddAccount: (email: string, name: string, business: string) => void;
  onSignOut: () => void;
  onClose: () => void;
}

export const AccountSwitcherModal: React.FC<AccountSwitcherModalProps> = ({
  currentUser,
  accounts,
  onSwitch,
  onAddAccount,
  onSignOut,
  onClose,
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newEmail, setNewEmail] = useState('');
  const [newName, setNewName] = useState('');
  const [newBusiness, setNewBusiness] = useState('');

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmail.trim()) return;
    onAddAccount(newEmail, newName, newBusiness);
    setShowAddForm(false);
    setNewEmail('');
    setNewName('');
    setNewBusiness('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-[#1e1f20] rounded-3xl w-full max-w-md shadow-2xl border border-gray-200 dark:border-neutral-700 overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-gray-100 dark:border-neutral-800">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 flex items-center justify-center font-black text-blue-600 text-sm">
              G
            </div>
            <div>
              <h3 className="font-bold text-gray-900 dark:text-gray-100 text-base">Google એકાઉન્ટ સ્વિચર</h3>
              <p className="text-xs text-gray-500">Google Workspace Multi-Tenant Ledger</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-neutral-800 text-gray-500 hover:text-gray-700 dark:text-gray-400"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-5">
          {/* Active Account Banner */}
          {currentUser && (
            <div className="bg-gray-50 dark:bg-neutral-800/60 p-4 rounded-2xl border border-gray-200 dark:border-neutral-700 text-center">
              <div className="w-16 h-16 rounded-full mx-auto relative mb-3">
                <img
                  src={currentUser.photoUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser.displayName)}&background=1a73e8&color=fff`}
                  alt={currentUser.displayName}
                  className="w-16 h-16 rounded-full object-cover border-2 border-blue-500 shadow-sm"
                />
                <span className="absolute bottom-0 right-0 w-4 h-4 rounded-full bg-green-500 border-2 border-white dark:border-neutral-800" />
              </div>
              <h4 className="font-bold text-gray-900 dark:text-gray-100 text-base">{currentUser.displayName}</h4>
              <p className="text-xs text-gray-500 mb-2">{currentUser.email}</p>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white dark:bg-neutral-900 rounded-full border border-gray-200 dark:border-neutral-700 text-xs font-semibold text-green-700 dark:text-green-400">
                <Building2 size={13} />
                <span>{currentUser.businessName}</span>
              </div>
              <p className="text-[11px] text-gray-400 mt-2">UPI VPA: {currentUser.upiId}</p>
            </div>
          )}

          {/* Other Saved Accounts */}
          <div>
            <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">અન્ય ખાતાઓ (Switch Merchant)</h4>
            <div className="space-y-2">
              {accounts.map(acc => {
                const isActive = currentUser?.id === acc.id;
                return (
                  <div
                    key={acc.id}
                    onClick={() => onSwitch(acc)}
                    className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${
                      isActive
                        ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/20'
                        : 'border-gray-200 dark:border-neutral-700 hover:border-gray-300 dark:hover:border-neutral-600 bg-white dark:bg-neutral-900'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={acc.photoUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(acc.displayName)}`}
                        alt={acc.displayName}
                        className="w-9 h-9 rounded-full object-cover"
                      />
                      <div>
                        <p className="font-semibold text-sm text-gray-900 dark:text-gray-100 leading-tight">{acc.businessName}</p>
                        <p className="text-xs text-gray-500">{acc.email}</p>
                      </div>
                    </div>
                    {isActive ? (
                      <span className="p-1.5 rounded-full bg-blue-600 text-white">
                        <Check size={14} />
                      </span>
                    ) : (
                      <span className="text-xs font-medium text-blue-600 hover:underline">સ્વિચ કરો</span>
                    )}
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
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-dashed border-gray-300 dark:border-neutral-700 hover:border-blue-500 text-blue-600 dark:text-blue-400 text-sm font-semibold transition-colors"
              >
                <Plus size={16} />
                <span>નવું Google એકાઉન્ટ જોડો (Add Account)</span>
              </button>
            ) : (
              <form onSubmit={handleAddSubmit} className="bg-gray-50 dark:bg-neutral-800/80 p-4 rounded-2xl border border-gray-200 dark:border-neutral-700 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-700 dark:text-gray-300">નવું Google ખાતું વિગત</span>
                  <button type="button" onClick={() => setShowAddForm(false)} className="text-xs text-gray-400 hover:text-gray-600">બંધ કરો</button>
                </div>
                <div>
                  <label className="text-xs text-gray-600 dark:text-gray-400 block mb-1">Google Email ID *</label>
                  <input
                    type="email"
                    required
                    value={newEmail}
                    onChange={e => setNewEmail(e.target.value)}
                    placeholder="user@gmail.com"
                    className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-600 dark:text-gray-400 block mb-1">તમારું નામ (Name)</label>
                  <input
                    type="text"
                    value={newName}
                    onChange={e => setNewName(e.target.value)}
                    placeholder="દા.ત. રમેશભાઈ પટેલ"
                    className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-600 dark:text-gray-400 block mb-1">દુકાન / પેઢીનું નામ</label>
                  <input
                    type="text"
                    value={newBusiness}
                    onChange={e => setNewBusiness(e.target.value)}
                    placeholder="દા.ત. રમેશ ટ્રેડિંગ કંપની"
                    className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-bold shadow-sm transition-colors"
                >
                  ખાતું ઉમેરો અને લૉગિન કરો
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-gray-50 dark:bg-neutral-900/50 border-t border-gray-100 dark:border-neutral-800 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs text-gray-500">
            <ShieldCheck size={14} className="text-green-600" />
            <span>Google SSL Encrypted</span>
          </div>
          <button
            onClick={() => {
              onSignOut();
              onClose();
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 text-xs font-bold transition-colors"
          >
            <LogOut size={14} />
            <span>સાઇન-આઉટ (Sign Out)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
