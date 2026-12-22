import { useState, useEffect, useCallback, useRef } from 'react';
import { UserAccount } from '../../../shared/types';
import { db } from '../../../shared/lib/db/indexedDb';
import { supabase, isSupabaseConfigured } from '../../../shared/lib/supabaseClient';
import { 
  syncService, 
  getDeterministicUserId, 
  isValidProCode,
  SyncState,
  DeviceMutation
} from '../../../shared/lib/syncService';
import {
  GoogleJwtPayload,
  GOOGLE_PHONE_SCOPE,
  fetchGooglePhoneNumber,
  formatGooglePhoneNumber,
  requestGoogleOAuthDirect,
} from '../utils/googleIdentity';

export function useAuth() {
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => db.getCurrentUser());
  const [accounts, setAccounts] = useState<UserAccount[]>(() => db.getUsers());
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [syncState, setSyncState] = useState<SyncState>(() => syncService.getState());
  const [syncTick, setSyncTick] = useState<number>(0);
  const [lastRemoteMutation, setLastRemoteMutation] = useState<DeviceMutation | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isCloudSyncEnabled, setIsCloudSyncEnabled] = useState<boolean>(() => syncService.isSyncEnabled());

  // Security App Lock PIN State
  const [securityPin, setSecurityPinState] = useState<string | null>(() => {
    return localStorage.getItem('ugharani_security_pin');
  });
  const [isAppLocked, setIsAppLocked] = useState<boolean>(() => {
    return Boolean(localStorage.getItem('ugharani_security_pin'));
  });

  // Track if initial sync has executed
  const hasInitializedSyncRef = useRef<boolean>(false);

  // Subscribe to syncService state
  useEffect(() => {
    const unsubscribe = syncService.subscribe((state) => {
      setSyncState(state);
      setIsSyncing(state.isSyncing);
    });
    return unsubscribe;
  }, []);

  // Sync state changes with local storage
  useEffect(() => {
    db.setCurrentUser(currentUser);
  }, [currentUser]);

  /**
   * Cloud Data Synchronizer
   * Pulls customers, invoices, dues, payments from Supabase and hydrates local storage
   */
  const performCloudHydration = useCallback(async (user: UserAccount) => {
    if (!user || !user.id || !isSupabaseConfigured) return;
    setIsSyncing(true);
    try {
      // 1. Ensure any offline guest/demo records are claimed by this user
      db.migrateDemoOrGuestData(user.id);

      // 2. Sync / fetch profile first (persists phoneNumber, businessName, upiId, Pro status)
      const cloudProfile = await syncService.syncProfile(user);
      let effectiveUser = user;
      if (cloudProfile) {
        effectiveUser = {
          ...user,
          phoneNumber: user.phoneNumber || cloudProfile.phoneNumber,
          displayName: user.displayName || cloudProfile.displayName || user.displayName,
          businessName: user.businessName || cloudProfile.businessName || user.businessName,
          upiId: user.upiId || cloudProfile.upiId || user.upiId,
          upiVpa: user.upiVpa || cloudProfile.upiVpa || user.upiVpa,
          isPro: cloudProfile.isPro ?? user.isPro,
          planTier: (cloudProfile.planTier as any) ?? user.planTier ?? 'STARTER',
          proCode: cloudProfile.proCode ?? user.proCode,
          proActivatedAt: cloudProfile.proActivatedAt ?? user.proActivatedAt,
          brandLogoUrl: cloudProfile.brandLogoUrl ?? user.brandLogoUrl,
          brandPrimaryColor: cloudProfile.brandPrimaryColor || user.brandPrimaryColor || '#1155CC',
          invoiceFooterNote: cloudProfile.invoiceFooterNote ?? user.invoiceFooterNote,
          invoicePrefix: cloudProfile.invoicePrefix || user.invoicePrefix || 'INV',
        };
        setCurrentUser(effectiveUser);
        const allUsers = db.getUsers().map(u => (u.id === effectiveUser.id ? effectiveUser : u));
        db.saveUsers(allUsers);
        setAccounts(allUsers);
      }

      // 3. Flush any pending offline outbox mutations BEFORE pulling cloud state
      await syncService.flushOutbox(effectiveUser.id);

      // 4. Pull cloud records and merge safely with any unsynced local-only records
      const cloudData = await syncService.pullAllData(effectiveUser.id);

      if (cloudData) {
        if (cloudData.profile?.phone_number && !effectiveUser.phoneNumber) {
          const withCloudPhone: UserAccount = {
            ...effectiveUser,
            phoneNumber: cloudData.profile.phone_number,
          };
          effectiveUser = withCloudPhone;
          setCurrentUser(withCloudPhone);
          const allUsers = db.getUsers().map(u => (u.id === withCloudPhone.id ? withCloudPhone : u));
          db.saveUsers(allUsers);
          setAccounts(allUsers);
        }

        const mergeCollection = <T extends { id: string }>(
          localItems: T[],
          cloudItems: T[],
          table: 'customers' | 'invoices' | 'dues' | 'payments' | 'cashbook'
        ): { merged: T[]; localOnly: T[] } => {
          const pendingDeletes = syncService.getPendingDeleteIds(effectiveUser.id, table);
          const pendingUpserts = syncService.getPendingUpserts<T>(effectiveUser.id, table);
          const pendingUpsertMap = new Map(pendingUpserts.map(item => [item.id, item]));
          const cloudMap = new Map(
            cloudItems.filter(item => !pendingDeletes.has(item.id)).map(item => [item.id, item])
          );

          const mergedMap = new Map<string, T>();
          cloudMap.forEach((val, id) => mergedMap.set(id, val));

          const localOnly: T[] = [];
          localItems.forEach(item => {
            if (pendingDeletes.has(item.id)) return;
            if (!cloudMap.has(item.id)) {
              localOnly.push(item);
              mergedMap.set(item.id, item);
            } else if (pendingUpsertMap.has(item.id)) {
              // Keep newer local edit waiting in outbox
              mergedMap.set(item.id, item);
            }
          });

          return { merged: Array.from(mergedMap.values()), localOnly };
        };

        const mergedCust = mergeCollection(
          db.getCustomers(effectiveUser.id),
          cloudData.customers || [],
          'customers'
        );
        const mergedInv = mergeCollection(
          db.getInvoices(effectiveUser.id),
          cloudData.invoices || [],
          'invoices'
        );
        const mergedDues = mergeCollection(
          db.getDues(effectiveUser.id),
          cloudData.dues || [],
          'dues'
        );
        const mergedPay = mergeCollection(
          db.getPayments(effectiveUser.id),
          cloudData.payments || [],
          'payments'
        );
        const mergedCashbook = mergeCollection(
          db.getCashbookEntries(effectiveUser.id),
          cloudData.cashbook || [],
          'cashbook'
        );

        db.setCustomers(effectiveUser.id, mergedCust.merged);
        db.setInvoices(effectiveUser.id, mergedInv.merged);
        db.setDues(effectiveUser.id, mergedDues.merged);
        db.setPayments(effectiveUser.id, mergedPay.merged);
        db.setCashbookEntries(effectiveUser.id, mergedCashbook.merged);

        // Push any unsynced local-only records up to Supabase
        if (
          mergedCust.localOnly.length > 0 ||
          mergedInv.localOnly.length > 0 ||
          mergedDues.localOnly.length > 0 ||
          mergedPay.localOnly.length > 0 ||
          mergedCashbook.localOnly.length > 0
        ) {
          syncService
            .pushAllLocalData(
              effectiveUser.id,
              mergedCust.localOnly,
              mergedInv.localOnly,
              mergedDues.localOnly,
              mergedPay.localOnly,
              mergedCashbook.localOnly
            )
            .catch(() => {});
        }

        setSyncTick(t => t + 1);
      }
    } catch (e) {
      console.warn('Hydration exception:', e);
    } finally {
      setIsSyncing(false);
    }
  }, []);

  // Always keep cloud sync ON in the background whenever user is logged in with Gmail
  useEffect(() => {
    if (currentUser?.authProvider === 'GOOGLE' && isSupabaseConfigured) {
      if (!syncService.isSyncEnabled()) {
        syncService.setSyncEnabled(true);
      }
      if (!isCloudSyncEnabled) {
        setIsCloudSyncEnabled(true);
      }
    }
  }, [currentUser?.id, currentUser?.authProvider, isCloudSyncEnabled]);

  // Initial cloud hydration on mount
  useEffect(() => {
    if (currentUser && !hasInitializedSyncRef.current) {
      hasInitializedSyncRef.current = true;
      if (currentUser.authProvider === 'GOOGLE' && isSupabaseConfigured) {
        syncService.setSyncEnabled(true);
        setIsCloudSyncEnabled(true);
      }
      performCloudHydration(currentUser);
    }
  }, [currentUser, performCloudHydration]);

  /**
   * BACKGROUND EVENT-DRIVEN & REALTIME SYNC ENGINE
   * Always ON silently for Gmail users:
   * 1. Supabase Realtime WebSocket: Instantly receives live updates from other devices
   * 2. Online Event: Auto-reconnects and flushes offline queue when device gets internet
   * 3. Smart Tab Focus: Refetches fresh data when returning to tab
   * 4. Periodic background refetch while tab is visible
   */
  useEffect(() => {
    const effectiveSyncOn = isCloudSyncEnabled || currentUser?.authProvider === 'GOOGLE';
    if (!currentUser || !effectiveSyncOn) return;

    let lastSyncTime = Date.now();
    let realtimeDebounceTimer: ReturnType<typeof setTimeout> | null = null;

    // 1. Smart Tab focus trigger (refetch fresh server data when user returns to tab)
    const onVisibilityChange = () => {
      const now = Date.now();
      if (
        document.visibilityState === 'visible' &&
        syncService.isSyncEnabled() &&
        now - lastSyncTime > 15000 // 15 seconds threshold
      ) {
        lastSyncTime = now;
        performCloudHydration(currentUser);
      }
    };
    window.addEventListener('visibilitychange', onVisibilityChange);

    // 2. Network Online trigger: Flush queue when device reconnects to Wi-Fi / Mobile Data
    const onOnline = () => {
      if (syncService.isSyncEnabled()) {
        lastSyncTime = Date.now();
        performCloudHydration(currentUser);
      }
    };
    window.addEventListener('online', onOnline);

    // 3. Supabase Realtime WebSocket (Instant Sub-50ms delta push from other devices)
    let unsubscribeRealtime = () => {};
    if (isSupabaseConfigured && isCloudSyncEnabled && currentUser?.id) {
      unsubscribeRealtime = syncService.subscribeToRealtimeChanges(
        currentUser.id,
        (mutation: DeviceMutation) => {
          if (!syncService.isSyncEnabled()) return;
          // Sub-50ms instant delta application
          const { table, eventType, data } = mutation;
          if (table === 'customers') {
            if (eventType === 'DELETE') {
              db.deleteCustomer(data.id, true);
            } else {
              db.saveCustomer(data, true);
            }
          } else if (table === 'dues') {
            if (eventType === 'DELETE') {
              db.deleteDue(data.id, true);
            } else {
              db.saveDue(data, true);
            }
          } else if (table === 'invoices') {
            if (eventType === 'DELETE') {
              db.deleteInvoice(data.id, true);
            } else {
              db.saveInvoice(data, true);
            }
          } else if (table === 'payments') {
            if (eventType === 'DELETE') {
              db.deletePayment(data.id, true);
            } else {
              db.savePayment(data, true);
            }
          } else if (table === 'cashbook') {
            if (eventType === 'DELETE') {
              db.deleteCashbookEntry(data.id, true);
            } else {
              db.saveCashbookEntry(data, true);
            }
          }
          setLastRemoteMutation(mutation);
          setSyncTick(t => t + 1);
        },
        () => {
          // Fallback if full sync is needed
          if (!syncService.isSyncEnabled()) return;
          if (realtimeDebounceTimer) clearTimeout(realtimeDebounceTimer);
          realtimeDebounceTimer = setTimeout(() => {
            lastSyncTime = Date.now();
            performCloudHydration(currentUser);
          }, 1500);
        }
      );
    }

    // 4. Background Fallback Refetch (every 15s to guarantee fresh state if tab is active - Rule 4)
    const fallbackInterval = setInterval(() => {
      if (document.visibilityState === 'visible' && syncService.isSyncEnabled()) {
        performCloudHydration(currentUser);
      }
    }, 15000);

    return () => {
      if (realtimeDebounceTimer) clearTimeout(realtimeDebounceTimer);
      clearInterval(fallbackInterval);
      window.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('online', onOnline);
      unsubscribeRealtime();
    };
  }, [currentUser, isCloudSyncEnabled, performCloudHydration]);

  const syncSupabaseUser = useCallback(async (user: any, providerToken?: string | null) => {
    const email = (user.email || '').toLowerCase().trim();
    if (!email) return;

    const deterministicId = getDeterministicUserId(email);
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
    const existing = existingUsers.find(a => a.email.toLowerCase() === email || a.id === deterministicId);

    // Prefer phone freshly returned by Google People API / metadata, then fall back to existing saved phone
    let resolvedPhone: string | undefined;
    if (providerToken) {
      resolvedPhone = await fetchGooglePhoneNumber(providerToken);
    }
    if (!resolvedPhone) {
      resolvedPhone =
        formatGooglePhoneNumber(user.phone) ||
        formatGooglePhoneNumber(user.user_metadata?.phone_number) ||
        formatGooglePhoneNumber(user.user_metadata?.phone) ||
        existing?.phoneNumber;
    }

    // Auto-migrate local data from old ID to deterministic ID if needed
    if (existing && existing.id !== deterministicId) {
      db.migrateUserData(existing.id, deterministicId);
    }

    const updatedAccount: UserAccount = {
      id: deterministicId,
      email,
      phoneNumber: resolvedPhone,
      displayName,
      photoUrl,
      authProvider: 'GOOGLE',
      businessName: existing?.businessName || businessName,
      upiId: existing?.upiId || upiId,
      isPro: existing?.isPro || false,
      planTier: existing?.planTier || (existing?.isPro ? 'PRO' : 'STARTER'),
      proCode: existing?.proCode,
      proActivatedAt: existing?.proActivatedAt,
    };

    const newAccountsList = existingUsers.some(a => a.id === updatedAccount.id)
      ? existingUsers.map(a => (a.id === updatedAccount.id ? updatedAccount : a))
      : [...existingUsers, updatedAccount];

    setAccounts(newAccountsList);
    db.saveUsers(newAccountsList);
    setCurrentUser(updatedAccount);
    await performCloudHydration(updatedAccount);
  }, [performCloudHydration]);

  // Listen to Supabase Auth state changes & Google Direct OAuth URL hash check
  useEffect(() => {
    let unsubscribeSupabase = () => {};

    if (isSupabaseConfigured) {
      // Surface any OAuth error returned in URL query/hash
      if (typeof window !== 'undefined') {
        const searchParams = new URLSearchParams(window.location.search);
        const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
        const oauthErr =
          searchParams.get('error_description') ||
          hashParams.get('error_description') ||
          searchParams.get('error') ||
          hashParams.get('error');
        if (oauthErr) {
          setAuthError(`Google Sign-In error: ${decodeURIComponent(oauthErr)}`);
          window.history.replaceState(null, '', window.location.pathname);
        }
      }

      supabase.auth.getSession().then(({ data: { session }, error }) => {
        if (error) {
          console.warn('Supabase getSession notice:', error.message);
          return;
        }
        if (session?.user) {
          syncSupabaseUser(session.user, session.provider_token);
        } else {
          const cached = db.getCurrentUser();
          const hasOAuthParams =
            typeof window !== 'undefined' &&
            (window.location.hash.includes('access_token=') ||
              window.location.search.includes('code='));
          if (
            cached &&
            cached.authProvider === 'GOOGLE' &&
            !hasOAuthParams &&
            (typeof navigator === 'undefined' || navigator.onLine !== false)
          ) {
            console.warn(
              '[Ugharani Auth] Cached Google user has no active Supabase JWT session — clearing stale session for fresh sign-in.'
            );
            setCurrentUser(null);
            db.setCurrentUser(null);
            setAuthError('Session expired for secure cloud sync. Please sign in with Google again.');
          }
        }
      });

      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange((event, session) => {
        console.info('[Ugharani Auth] Event:', event, {
          hasSession: Boolean(session),
          email: session?.user?.email || null,
        });
        if (
          (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'INITIAL_SESSION') &&
          session?.user
        ) {
          syncSupabaseUser(session.user, session.provider_token);
        } else if (event === 'SIGNED_OUT') {
          setCurrentUser(null);
          db.setCurrentUser(null);
        }
      });

      unsubscribeSupabase = () => {
        subscription?.unsubscribe?.();
      };
    }

    // Legacy Google Direct OAuth URL hash check (ONLY for non-Supabase Google tokens).
    // Never intercept or clear Supabase Auth OAuth callbacks (#access_token=...&refresh_token=...).
    if (typeof window !== 'undefined' && window.location.hash && window.location.hash.includes('access_token=')) {
      try {
        const hashParams = new URLSearchParams(window.location.hash.substring(1));
        const accessToken = hashParams.get('access_token');
        const isSupabaseCallback =
          hashParams.has('refresh_token') ||
          hashParams.has('provider_token') ||
          hashParams.has('expires_at') ||
          hashParams.has('type');
        const isLegacyGoogleToken = Boolean(accessToken && accessToken.startsWith('ya29.'));

        if (accessToken && !isSupabaseCallback && isLegacyGoogleToken) {
          // Immediately remove token from URL bar for security
          window.history.replaceState(null, '', window.location.pathname + window.location.search);
          Promise.all([
            fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
              headers: { Authorization: `Bearer ${accessToken}` },
            }).then(res => res.json()),
            fetchGooglePhoneNumber(accessToken),
          ])
            .then(([userInfo, googlePhone]) => {
              if (userInfo && userInfo.email) {
                const payload: GoogleJwtPayload = {
                  sub: userInfo.sub,
                  email: userInfo.email,
                  name: userInfo.name,
                  picture: userInfo.picture,
                  given_name: userInfo.given_name,
                  family_name: userInfo.family_name,
                  email_verified: userInfo.email_verified,
                  phoneNumber: googlePhone || formatGooglePhoneNumber(userInfo.phone_number),
                };
                loginWithGoogleCredential(payload);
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
      unsubscribeSupabase();
    };
  }, [syncSupabaseUser]);

  const switchAccount = (account: UserAccount) => {
    setIsSyncing(true);
    setCurrentUser(account);
    performCloudHydration(account);
    setTimeout(() => {
      setIsSyncing(false);
    }, 500);
  };

  /**
   * 1-Click Google Sign-in Handler
   */
  const loginWithGoogleCredential = async (
    payload: GoogleJwtPayload,
    idToken?: string
  ): Promise<UserAccount> => {
    setIsLoading(true);
    setAuthError(null);
    try {
      const email = payload.email.trim().toLowerCase();
      const deterministicId = getDeterministicUserId(email);
      const displayName = payload.name?.trim() || email.split('@')[0];
      const photoUrl =
        payload.picture ||
        `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=1a73e8&color=fff`;
      const cleanHandle = email.split('@')[0].replace(/[^a-zA-Z0-9]/g, '');

      // Optional backend server verification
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

        try {
          await supabase.auth.signInWithIdToken({
            provider: 'google',
            token: idToken,
          });
        } catch (supaErr) {
          console.warn('Supabase token exchange notice (proceeding with verified session):', supaErr);
        }
      }

      // 1. Create safety snapshot of all local data before login/migration
      db.createLocalSnapshotBackup();

      const existingUsers = db.getUsers();
      const existing = existingUsers.find(a => a.email.toLowerCase() === email || a.id === deterministicId);

      // 2. Auto-migrate local data from old ID or active guest account to deterministic ID
      if (existing && existing.id !== deterministicId) {
        db.migrateUserData(existing.id, deterministicId);
      }
      if (currentUser && currentUser.id !== deterministicId) {
        db.migrateUserData(currentUser.id, deterministicId);
      }
      // Migrate any records created under demo/guest sessions
      db.migrateDemoOrGuestData(deterministicId);

      const targetAccount: UserAccount = {
        id: deterministicId,
        email,
        phoneNumber: formatGooglePhoneNumber(payload.phoneNumber) || existing?.phoneNumber,
        displayName,
        photoUrl,
        authProvider: 'GOOGLE',
        businessName: existing?.businessName || `${displayName}'s Textiles`,
        upiId: existing?.upiId || `${cleanHandle}@okhdfcbank`,
        isPro: existing?.isPro || false,
        planTier: existing?.planTier || (existing?.isPro ? 'PRO' : 'STARTER'),
        proCode: existing?.proCode,
        proActivatedAt: existing?.proActivatedAt,
      };

      const updated = existingUsers.some(a => a.email.toLowerCase() === email || a.id === deterministicId)
        ? existingUsers.map(a => (a.email.toLowerCase() === email || a.id === deterministicId ? targetAccount : a))
        : [...existingUsers, targetAccount];

      setAccounts(updated);
      db.saveUsers(updated);
      setCurrentUser(targetAccount);
      await performCloudHydration(targetAccount);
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
   * Initiates Google OAuth login via Supabase Auth first so every user
   * receives a real authenticated JWT session required by strict RLS policies.
   */
  const signInWithGoogleOAuth = async () => {
    setIsLoading(true);
    setAuthError(null);
    try {
      if (isSupabaseConfigured) {
        const { data, error } = await supabase.auth.signInWithOAuth({
          provider: 'google',
          options: {
            redirectTo: window.location.origin,
            scopes: GOOGLE_PHONE_SCOPE || undefined,
            queryParams: {
              access_type: 'offline',
              prompt: 'consent',
            },
          },
        });
        if (error) {
          throw error;
        }
        return data;
      }

      const { payload } = await requestGoogleOAuthDirect();
      if (payload && payload.email) {
        return await loginWithGoogleCredential(payload);
      }
    } catch (err: any) {
      const msg = String(err?.message || 'Google સાઇન-ઇન નિષ્ફળ ગયું.');
      setAuthError(msg);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Quick Merchant login with deterministic ID
   */
  const loginWithGoogle = (
    email: string,
    displayName: string,
    businessName?: string,
    upiId?: string
  ) => {
    // 1. Create safety snapshot of all local data before login/migration
    db.createLocalSnapshotBackup();

    const cleanEmail = email.trim().toLowerCase();
    const deterministicId = getDeterministicUserId(cleanEmail);
    const existing = accounts.find(a => a.email.toLowerCase() === cleanEmail || a.id === deterministicId);

    // 2. Auto-migrate local data from old ID or active guest account to deterministic ID
    if (existing && existing.id !== deterministicId) {
      db.migrateUserData(existing.id, deterministicId);
    }
    if (currentUser && currentUser.id !== deterministicId) {
      db.migrateUserData(currentUser.id, deterministicId);
    }
    db.migrateDemoOrGuestData(deterministicId);

    if (existing) {
      switchAccount(existing);
      return existing;
    }
    const cleanHandle = cleanEmail.split('@')[0].replace(/[^a-zA-Z0-9]/g, '');
    const newAccount: UserAccount = {
      id: deterministicId,
      email: cleanEmail,
      displayName: displayName.trim() || cleanEmail.split('@')[0],
      photoUrl: `https://ui-avatars.com/api/?name=${encodeURIComponent(
        displayName || cleanEmail
      )}&background=1a73e8&color=fff`,
      authProvider: 'GOOGLE',
      businessName: businessName?.trim() || `${displayName || cleanEmail}'s Textiles`,
      upiId: upiId?.trim() || `${cleanHandle}@okhdfcbank`,
      isPro: false,
      planTier: 'STARTER',
    };
    const updated = [...accounts, newAccount];
    setAccounts(updated);
    db.saveUsers(updated);
    setCurrentUser(newAccount);
    performCloudHydration(newAccount);
    return newAccount;
  };

  /**
   * Phone-only account creation has been permanently removed to prevent data leaks.
   */

  /**
   * Live update for current user profile (phone number, name, business name, UPI ID) without page reload
   */
  const updateCurrentUserProfile = (updatedFields: Partial<UserAccount>): UserAccount | null => {
    if (!currentUser) return null;

    let normalizedPhone = updatedFields.phoneNumber;
    if (typeof normalizedPhone === 'string') {
      const digits = normalizedPhone.replace(/\D/g, '');
      if (digits.length >= 10) {
        const d10 = digits.slice(-10);
        normalizedPhone = `+91 ${d10.slice(0, 5)} ${d10.slice(5)}`;
      } else {
        normalizedPhone = normalizedPhone.trim();
      }
    }

    const updatedAccount: UserAccount = {
      ...currentUser,
      ...updatedFields,
      ...(normalizedPhone !== undefined ? { phoneNumber: normalizedPhone } : {}),
    };

    const existingUsers = db.getUsers();
    const updatedList = existingUsers.some(u => u.id === updatedAccount.id)
      ? existingUsers.map(u => (u.id === updatedAccount.id ? updatedAccount : u))
      : [...existingUsers, updatedAccount];

    setAccounts(updatedList);
    db.saveUsers(updatedList);
    setCurrentUser(updatedAccount);
    db.setCurrentUser(updatedAccount);

    if (isSupabaseConfigured) {
      syncService.syncProfile(updatedAccount).catch(() => {});
    }

    return updatedAccount;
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
      if (currentUser?.id) {
        db.clearUserCache(currentUser.id);
      }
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

  /**
   * Manually trigger full cloud pull and push
   */
  const triggerCloudSync = async () => {
    if (!currentUser) return;
    setIsSyncing(true);
    try {
      await performCloudHydration(currentUser);
      setSyncTick(t => t + 1);
    } catch (e) {
      console.warn('Manual cloud sync notice:', e);
    } finally {
      setIsSyncing(false);
    }
  };

  /**
   * Activate Pro Plan using Redemption / Activation Code
   */
  const activateProPlan = async (code: string): Promise<{ success: boolean; message: string }> => {
    if (!currentUser) {
      return { success: false, message: 'મહેરબાની કરીને પહેલા લૉગિન કરો (Please sign in first).' };
    }
    const cleanCode = code.trim().toUpperCase();
    if (!isValidProCode(cleanCode)) {
      return { 
        success: false, 
        message: 'અમાન્ય પ્રો કોડ! કૃપા કરીને સાચો કોડ દાખલ કરો (Invalid Activation Code).' 
      };
    }

    const updated: UserAccount = {
      ...currentUser,
      isPro: true,
      planTier: 'PRO',
      proCode: cleanCode,
      proActivatedAt: new Date().toISOString(),
    };

    setCurrentUser(updated);
    const updatedAccounts = accounts.map(a => (a.id === updated.id ? updated : a));
    setAccounts(updatedAccounts);
    db.saveUsers(updatedAccounts);
    db.setCurrentUser(updated);

    // Enable Cloud Sync when valid Pro code is redeemed
    syncService.setSyncEnabled(true);
    setIsCloudSyncEnabled(true);

    await syncService.syncProfile(updated);
    await triggerCloudSync();

    return { 
      success: true, 
      message: 'અભિનંદન! બિઝનેસ પ્રો પ્લાન સફળતાપૂર્વક સક્રિય થયો છે (Pro Plan Activated Successfully!).' 
    };
  };

  /**
   * Explicit toggle for Cloud Auto-Sync
   * Always stays ON in the background for Gmail-authenticated users.
   */
  const toggleCloudSync = async (forceVal?: boolean) => {
    if (currentUser?.authProvider === 'GOOGLE' && isSupabaseConfigured) {
      syncService.setSyncEnabled(true);
      setIsCloudSyncEnabled(true);
      await performCloudHydration(currentUser);
      return true;
    }
    const newVal = forceVal !== undefined ? forceVal : !syncService.isSyncEnabled();
    syncService.setSyncEnabled(newVal);
    setIsCloudSyncEnabled(newVal);
    if (newVal && currentUser) {
      await performCloudHydration(currentUser);
    }
    return true;
  };

  /**
   * Deactivate Pro Plan (Cloud Sync remains FREE and untouched)
   * Note: Turning ON Pro REQUIRES entering the valid Pro code via activateProPlan
   */
  const toggleProPlan = async () => {
    if (!currentUser) return;
    if (!currentUser.isPro) {
      return;
    }
    const updated: UserAccount = {
      ...currentUser,
      isPro: false,
      planTier: 'STARTER',
      proActivatedAt: undefined,
      proCode: undefined,
    };
    setCurrentUser(updated);
    const updatedAccounts = accounts.map(a => (a.id === updated.id ? updated : a));
    setAccounts(updatedAccounts);
    db.saveUsers(updatedAccounts);
    db.setCurrentUser(updated);

    await syncService.syncProfile(updated).catch(() => {});
  };

  const clearAuthError = () => {
    setAuthError(null);
  };

  /**
   * Email & Password Sign-In (supports iPhone / Safari / all devices)
   */
  const signInWithEmail = async (email: string, password: string) => {
    setIsLoading(true);
    setAuthError(null);
    try {
      const cleanEmail = email.trim().toLowerCase();
      if (!cleanEmail || !password) {
        throw new Error('Please enter both email and password.');
      }
      if (!isSupabaseConfigured) {
        throw new Error('Cloud authentication is not configured.');
      }
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });
      if (error) throw error;
      if (data.user) {
        await syncSupabaseUser(data.user);
      }
      return data;
    } catch (err: any) {
      const msg = err?.message || 'Sign in failed. Please check your credentials.';
      setAuthError(msg);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Email & Password Sign-Up (supports iPhone / Safari / all devices)
   */
  const signUpWithEmail = async (email: string, password: string, fullName?: string) => {
    setIsLoading(true);
    setAuthError(null);
    try {
      const cleanEmail = email.trim().toLowerCase();
      const cleanName = fullName?.trim() || cleanEmail.split('@')[0];
      if (!cleanEmail || !password) {
        throw new Error('Please enter both email and password.');
      }
      if (password.length < 6) {
        throw new Error('Password must be at least 6 characters.');
      }
      if (!isSupabaseConfigured) {
        throw new Error('Cloud authentication is not configured.');
      }
      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          data: {
            full_name: cleanName,
            name: cleanName,
          },
        },
      });
      if (error) throw error;
      if (data.session && data.user) {
        await syncSupabaseUser(data.user);
      }
      return {
        ...data,
        needsEmailConfirmation: Boolean(data.user && !data.session),
      };
    } catch (err: any) {
      const msg = err?.message || 'Sign up failed. Please try again.';
      setAuthError(msg);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    currentUser,
    accounts,
    isSyncing,
    syncState,
    syncTick,
    lastRemoteMutation,
    isLoading,
    authError,
    securityPin,
    isAppLocked,
    isCloudSyncEnabled,
    toggleCloudSync,
    updateSecurityPin,
    lockApp,
    unlockApp,
    switchAccount,
    removeAccount,
    signInWithGoogleOAuth,
    signInWithEmail,
    signUpWithEmail,
    loginWithGoogleCredential,
    loginWithGoogle,
    updateCurrentUserProfile,
    signOut,
    triggerCloudSync,
    activateProPlan,
    toggleProPlan,
    clearAuthError,
  };
}
