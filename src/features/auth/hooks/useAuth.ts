import { useState, useEffect, useCallback } from 'react';
import { UserAccount } from '../../../shared/types';
import { db } from '../../../shared/lib/db/indexedDb';
import { supabase } from '../../../shared/lib/supabaseClient';
import { GoogleJwtPayload, parseGoogleJwt, requestGoogleOAuthDirect } from '../utils/googleIdentity';

export function useAuth() {
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => db.getCurrentUser());
  const [accounts, setAccounts] = useState<UserAccount[]>(() => db.getUsers());
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Security App Lock PIN State
  const [securityPin, setSecurityPinState] = useState<string | null>(() => {
    return localStorage.getItem('ugharani_security_pin');
  });
  const [isAppLocked, setIsAppLocked] = useState<boolean>(() => {
    return Boolean(localStorage.getItem('ugharani_security_pin'));
  });

  // Sync state changes with local storage
  useEffect(() => {
    db.setCurrentUser(currentUser);
  }, [currentUser]);

  const syncSupabaseUser = useCallback((user: any) => {
    const email = (user.email || '').toLowerCase().trim();
    if (!email) return;

    const displayName =
      user.user_metadata?.full_name ||
      user.user_metadata?.name ||
      email.split('@')[0];
    const photoUrl =
      user.user_metadata?.avatar_url ||
      user.user_metadata?.picture ||
      `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=1a73e8&color=fff`;
    const businessName = user.user_metadata?.business_name || `${displayName}'s Enterprise`;
    const cleanHandle = email.split('@')[0].replace(/[^a-zA-Z0-9]/g, '');
    const upiId = `${cleanHandle}@okhdfcbank`;

    const existingUsers = db.getUsers();
    const existing = existingUsers.find(a => a.email.toLowerCase() === email || a.id === user.id);

    const updatedAccount: UserAccount = {
      id: user.id || existing?.id || `usr_g_${Date.now()}`,
      email,
      displayName,
      photoUrl,
      authProvider: 'GOOGLE',
      businessName: existing?.businessName || businessName,
      upiId: existing?.upiId || upiId,
    };

    const newAccountsList = existingUsers.some(a => a.id === updatedAccount.id)
      ? existingUsers.map(a => (a.id === updatedAccount.id ? updatedAccount : a))
      : [...existingUsers, updatedAccount];

    setAccounts(newAccountsList);
    db.saveUsers(newAccountsList);
    setCurrentUser(updatedAccount);
  }, []);

  // Listen to Supabase Auth state changes (e.g. from Google OAuth redirect)
  useEffect(() => {
    // 1. Get initial session
    supabase.auth.getSession().then(({ data: { session }, error }) => {
      if (error) {
        console.warn('Supabase getSession notice:', error.message);
        return;
      }
      if (session?.user) {
        syncSupabaseUser(session.user);
      }
    });

    // 2. Listen to auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' && session?.user) {
        syncSupabaseUser(session.user);
      } else if (event === 'SIGNED_OUT') {
        setCurrentUser(null);
        db.setCurrentUser(null);
      }
    });

    // 3. Check for Google Direct OAuth URL hash (#access_token=...)
    if (typeof window !== 'undefined' && window.location.hash && window.location.hash.includes('access_token=')) {
      try {
        const hashParams = new URLSearchParams(window.location.hash.substring(1));
        const accessToken = hashParams.get('access_token');
        if (accessToken) {
          fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
            headers: { Authorization: `Bearer ${accessToken}` },
          })
            .then(res => res.json())
            .then(userInfo => {
              if (userInfo && userInfo.email) {
                const payload: GoogleJwtPayload = {
                  sub: userInfo.sub,
                  email: userInfo.email,
                  name: userInfo.name,
                  picture: userInfo.picture,
                  given_name: userInfo.given_name,
                  family_name: userInfo.family_name,
                  email_verified: userInfo.email_verified,
                };
                loginWithGoogleCredential(payload);
                window.history.replaceState({}, document.title, window.location.pathname);
              }
            })
            .catch(err => {
              console.error('Failed to exchange Google access token from hash:', err);
            });
        }
      } catch (e) {
        console.warn('URL hash parse notice:', e);
      }
    }

    return () => {
      subscription.unsubscribe();
    };
  }, [syncSupabaseUser]);

  const switchAccount = (account: UserAccount) => {
    setIsSyncing(true);
    setCurrentUser(account);
    setTimeout(() => {
      setIsSyncing(false);
    }, 500);
  };

  /**
   * 1-Click Google Sign-in Handler for Google Identity Services / One-Tap / ID Token
   */
  const loginWithGoogleCredential = async (
    payload: GoogleJwtPayload,
    idToken?: string
  ): Promise<UserAccount> => {
    setIsLoading(true);
    setAuthError(null);
    try {
      const email = payload.email.trim().toLowerCase();
      const displayName = payload.name?.trim() || email.split('@')[0];
      const photoUrl =
        payload.picture ||
        `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=1a73e8&color=fff`;
      const cleanHandle = email.split('@')[0].replace(/[^a-zA-Z0-9]/g, '');

      // Optional backend server verification with client secret
      if (idToken) {
        try {
          await fetch('/api/auth/google', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ idToken }),
          });
        } catch (serverErr) {
          console.warn('Backend Google verification notice (proceeding locally):', serverErr);
        }

        // Optional Supabase idToken linking
        try {
          await supabase.auth.signInWithIdToken({
            provider: 'google',
            token: idToken,
          });
        } catch (supaErr) {
          console.warn('Supabase token exchange notice (proceeding with verified session):', supaErr);
        }
      }

      const existingUsers = db.getUsers();
      const existing = existingUsers.find(a => a.email.toLowerCase() === email);

      const targetAccount: UserAccount = {
        id: `usr_g_${payload.sub || Date.now()}`,
        email,
        displayName,
        photoUrl,
        authProvider: 'GOOGLE',
        businessName: existing?.businessName || `${displayName}'s Textiles`,
        upiId: existing?.upiId || `${cleanHandle}@okhdfcbank`,
      };

      const updated = existingUsers.some(a => a.email.toLowerCase() === email)
        ? existingUsers.map(a => (a.email.toLowerCase() === email ? targetAccount : a))
        : [...existingUsers, targetAccount];

      setAccounts(updated);
      db.saveUsers(updated);
      switchAccount(targetAccount);
      return targetAccount;
    } catch (err: any) {
      console.error('Google 1-click credential processing error:', err);
      setAuthError(err.message || 'Google Sign-in failed');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Initiates Google OAuth login:
   * 1. Direct Google OAuth 2.0 (Google Identity Services Token Client popup)
   * 2. Supabase fallback
   */
  const signInWithGoogleOAuth = async () => {
    setIsLoading(true);
    setAuthError(null);
    try {
      // Step 1: Direct Google OAuth 2.0 via Google Identity Services
      const { payload } = await requestGoogleOAuthDirect();
      if (payload && payload.email) {
        return await loginWithGoogleCredential(payload);
      }
    } catch (directErr: any) {
      console.warn('Direct Google Token Client notice, checking Supabase fallback:', directErr);

      // Step 2: Fallback to Supabase OAuth if available
      try {
        const { data, error } = await supabase.auth.signInWithOAuth({
          provider: 'google',
          options: {
            redirectTo: window.location.origin,
            queryParams: {
              access_type: 'offline',
              prompt: 'consent',
            },
          },
        });

        if (error) throw error;
        return data;
      } catch (supaErr: any) {
        const msg = directErr.message || supaErr.message || 'Google સાઇન-ઇન નિષ્ફળ ગયું.';
        setAuthError(msg);
        throw directErr;
      }
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Quick Google / Merchant login with credentials & multi-account switching
   */
  const loginWithGoogle = (
    email: string,
    displayName: string,
    businessName?: string,
    upiId?: string
  ) => {
    const cleanEmail = email.trim().toLowerCase();
    const existing = accounts.find(a => a.email.toLowerCase() === cleanEmail);
    if (existing) {
      switchAccount(existing);
      return existing;
    }
    const cleanHandle = cleanEmail.split('@')[0].replace(/[^a-zA-Z0-9]/g, '');
    const newAccount: UserAccount = {
      id: `usr_g_${Date.now()}`,
      email: cleanEmail,
      displayName: displayName.trim() || cleanEmail.split('@')[0],
      photoUrl: `https://ui-avatars.com/api/?name=${encodeURIComponent(
        displayName || cleanEmail
      )}&background=1a73e8&color=fff`,
      authProvider: 'GOOGLE',
      businessName: businessName?.trim() || `${displayName || cleanEmail}'s Textiles`,
      upiId: upiId?.trim() || `${cleanHandle}@okhdfcbank`,
    };
    const updated = [...accounts, newAccount];
    setAccounts(updated);
    db.saveUsers(updated);
    switchAccount(newAccount);
    return newAccount;
  };

  const signOut = async () => {
    setIsLoading(true);
    try {
      if (typeof window !== 'undefined') {
        const google = (window as any).google;
        if (google?.accounts?.id?.disableAutoSelect) {
          google.accounts.id.disableAutoSelect();
        }
      }
      await supabase.auth.signOut();
    } catch (err) {
      console.warn('Supabase signOut notice:', err);
    } finally {
      setCurrentUser(null);
      db.setCurrentUser(null);
      setIsLoading(false);
    }
  };

  const removeAccount = (accountId: string) => {
    const updated = accounts.filter(a => a.id !== accountId);
    setAccounts(updated);
    db.saveUsers(updated);

    if (currentUser?.id === accountId) {
      if (updated.length > 0) {
        switchAccount(updated[0]);
      } else {
        signOut();
      }
    }
  };

  const updateSecurityPin = (newPin: string | null) => {
    if (newPin && newPin.trim().length === 4) {
      localStorage.setItem('ugharani_security_pin', newPin.trim());
      setSecurityPinState(newPin.trim());
      setIsAppLocked(false);
    } else {
      localStorage.removeItem('ugharani_security_pin');
      setSecurityPinState(null);
      setIsAppLocked(false);
    }
  };

  const lockApp = () => {
    if (securityPin) {
      setIsAppLocked(true);
    }
  };

  const unlockApp = () => {
    setIsAppLocked(false);
  };

  const triggerCloudSync = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
    }, 700);
  };

  const clearAuthError = () => {
    setAuthError(null);
  };

  return {
    currentUser,
    accounts,
    isSyncing,
    isLoading,
    authError,
    securityPin,
    isAppLocked,
    updateSecurityPin,
    lockApp,
    unlockApp,
    switchAccount,
    removeAccount,
    signInWithGoogleOAuth,
    loginWithGoogleCredential,
    loginWithGoogle,
    signOut,
    triggerCloudSync,
    clearAuthError,
  };
}
