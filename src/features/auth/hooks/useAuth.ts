import { useState, useEffect } from 'react';
import { UserAccount } from '../../../shared/types';
import { db } from '../../../shared/lib/db/indexedDb';

export function useAuth() {
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => db.getCurrentUser());
  const [accounts, setAccounts] = useState<UserAccount[]>(() => db.getUsers());
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  // Sync state changes with storage
  useEffect(() => {
    db.setCurrentUser(currentUser);
  }, [currentUser]);

  const switchAccount = (account: UserAccount) => {
    setIsSyncing(true);
    setCurrentUser(account);
    setTimeout(() => {
      setIsSyncing(false);
    }, 600);
  };

  const loginWithGoogle = (email: string, displayName: string, businessName?: string, upiId?: string) => {
    const cleanEmail = email.trim().toLowerCase();
    const existing = accounts.find(a => a.email.toLowerCase() === cleanEmail);
    if (existing) {
      switchAccount(existing);
      return existing;
    }
    const newAccount: UserAccount = {
      id: `usr_g_${Date.now()}`,
      email: cleanEmail,
      displayName: displayName.trim() || cleanEmail.split('@')[0],
      photoUrl: `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName || cleanEmail)}&background=1a73e8&color=fff`,
      authProvider: 'GOOGLE',
      businessName: businessName?.trim() || `${displayName || cleanEmail}'s Textiles`,
      upiId: upiId?.trim() || `${cleanEmail.split('@')[0]}@okhdfcbank`,
    };
    const updated = [...accounts, newAccount];
    setAccounts(updated);
    db.saveUsers(updated);
    switchAccount(newAccount);
    return newAccount;
  };

  const signOut = () => {
    setCurrentUser(null);
    db.setCurrentUser(null);
  };

  const triggerCloudSync = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
    }, 800);
  };

  return {
    currentUser,
    accounts,
    isSyncing,
    switchAccount,
    loginWithGoogle,
    signOut,
    triggerCloudSync,
  };
}
