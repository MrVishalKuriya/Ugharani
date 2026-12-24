import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { Routes, Route, useNavigate, useLocation, Navigate } from 'react-router-dom';
import { useAuth, AccountSwitcherModal, GoogleSignInCard } from './features/auth';
import { useCustomers, CustomerCard, CustomerDetailModal, AddCustomerDialog, ContactImportModal } from './features/customers';
import { useDues, DuesLedger, AddDueModal } from './features/dues';
import { usePayments, CheckPaymentHub, PaymentVerificationModal } from './features/payments';
import { QrScannerModal } from './features/qr-scanner';
import { KhatabookSummaryCards, BillingReport } from './features/billing';
import { AdvancedAnalyticsCard } from './features/billing/components/AdvancedAnalyticsCard';
import { InvoiceList, CreateInvoiceModal } from './features/invoices';
import { SettingsScreen } from './features/settings';
import { BusinessCardModal } from './features/settings/components/BusinessCardModal';
import { CashbookScreen } from './features/cashbook';
import { useCashbook } from './features/cashbook/hooks/useCashbook';
import { BusinessToolsScreen } from './features/tools';
import {
  TopNavbar,
  MainTabType,
  QrCodeModal,
  SecurityLockScreen,
  FeatureTourModal,
  ShaderBackdrop,
  DesktopSidebar,
  MobileDock,
  CommandPalette,
  AnimatedTabs,
  NotificationCenterModal,
  NotificationToast,
} from './shared/components';
import { CustomerEntity, DueEntity, UpiValidationResult, UserAccount } from './shared/types';
import { UserPlus, Search, Users, Contact, BellRing, BookOpen, Receipt } from 'lucide-react';
import { db } from './shared/lib/db/indexedDb';
import { formatPartyName, formatNotes, loc } from './shared/utils/localeStrings';
import {
  hasSeenLandingPage,
  markLandingPageSeen,
  getSavedLanguageCookie,
  saveLanguageCookie,
  getSavedSidebarCookie,
  saveSidebarCookie,
} from './shared/utils/cookies';
import {
  MatchedUserProfile,
  RemoteUserNotification,
  fetchProfilesByPhones,
  fetchUserNotifications,
  markAllRemoteNotificationsRead,
  normalizePhoneLast10,
  sendUserNotification,
  subscribeUserNotifications,
} from './shared/lib/userNotificationService';
import {
  getPhoneCompareKey,
  isNativeContactPickerSupported,
  loadCachedPhonebook,
  mergeIntoCachedPhonebook,
  pickNativePhoneContacts,
  setContactsPermissionFlag,
} from './shared/utils/contactImporter';
import {
  KhataNotificationItem,
  KhataNotificationType,
  NotificationSettings,
  broadcastCrossUserKhataEvent,
  getLocalTodayDateStr,
  installAudioUnlockListener,
  loadNotificationSettings,
  loadNotifications,
  markCollectionDueNotifiedToday,
  playNotificationChime,
  requestBrowserNotificationPermission,
  saveNotificationSettings,
  saveNotifications,
  shouldAllowNotification,
  subscribeCrossUserKhataEvents,
  triggerOsNotification,
} from './shared/utils/notifications';
import { LandingPage } from './features/landing';
import { AboutPage } from './features/landing/components/AboutPage';
import { ContactPage } from './features/landing/components/ContactPage';
import { PrivacyPolicyPage } from './features/landing/components/PrivacyPolicyPage';
import { TermsOfServicePage } from './features/landing/components/TermsOfServicePage';
import { ProPlanModal } from './features/subscription/components/ProPlanModal';

export function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const auth = useAuth();
  const [language, setLanguage] = useState<'gu' | 'hi' | 'en'>(() => getSavedLanguageCookie());

  const handleLanguageChange = (newLang: 'gu' | 'hi' | 'en') => {
    setLanguage(newLang);
    saveLanguageCookie(newLang);
  };

  // Windows Desktop Sidebar Collapsed State (persisted in cookie + localStorage)
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(() => getSavedSidebarCookie());

  // One-time Landing Page display state persisted in browser cookies
  const [hasVisitedLanding, setHasVisitedLanding] = useState<boolean>(() => hasSeenLandingPage());

  // Modals state
  const [isAccountSwitcherOpen, setIsAccountSwitcherOpen] = useState(false);
  const [isQrScannerOpen, setIsQrScannerOpen] = useState(false);
  const [scannedValidationResult, setScannedValidationResult] = useState<UpiValidationResult | null>(null);
  const [selectedDueForQr, setSelectedDueForQr] = useState<DueEntity | null>(null);
  const [selectedCustomerForDetail, setSelectedCustomerForDetail] = useState<CustomerEntity | null>(null);
  const [isAddCustomerOpen, setIsAddCustomerOpen] = useState(false);
  const [manualAddPrefill, setManualAddPrefill] = useState<{ name?: string; phone?: string }>({});
  const [isContactImportOpen, setIsContactImportOpen] = useState(false);
  const [contactModalIframeBlocked, setContactModalIframeBlocked] = useState(false);
  const [contactToast, setContactToast] = useState<string | null>(null);
  const [isAddDueOpen, setIsAddDueOpen] = useState(false);
  const [isCreateInvoiceOpen, setIsCreateInvoiceOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isProModalOpen, setIsProModalOpen] = useState(false);
  const [isTourOpen, setIsTourOpen] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [isBusinessCardOpen, setIsBusinessCardOpen] = useState(false);

  // Global Ctrl+K / Cmd+K listener & Android Web Audio unlock
  useEffect(() => {
    installAudioUnlockListener();
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Customer search, Customers/Suppliers dual-book switcher & balance filter state
  const [customerSearch, setCustomerSearch] = useState('');
  const [partyBookType, setPartyBookType] = useState<'ALL' | 'CUSTOMER' | 'SUPPLIER'>('ALL');
  const [partyFilter, setPartyFilter] = useState<'all' | 'get' | 'give' | 'settled'>('all');

  // Feature hooks keyed by active user (must be unconditional to satisfy React Rules of Hooks)
  const currentUserId = auth.currentUser?.id || '';
  const duesHook = useDues(currentUserId);
  const customersHook = useCustomers(currentUserId, duesHook.allDues);
  const paymentsHook = usePayments(currentUserId);
  const cashbookHook = useCashbook(currentUserId);

  // Khatabook Notifications & Cross-User Real-Time Alerts State
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<KhataNotificationItem[]>(() =>
    loadNotifications(currentUserId)
  );
  const [notifSettings, setNotifSettings] = useState<NotificationSettings>(() =>
    loadNotificationSettings(currentUserId)
  );
  const [activeNotifToast, setActiveNotifToast] = useState<KhataNotificationItem | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastLocalMutationTsRef = useRef<number>(0);
  const lastRemoteMutationKeyRef = useRef<string>('');
  const notifSettingsRef = useRef<NotificationSettings>(notifSettings);
  notifSettingsRef.current = notifSettings;

  useEffect(() => {
    setNotifications(loadNotifications(currentUserId));
    setNotifSettings(loadNotificationSettings(currentUserId));
  }, [currentUserId]);

  const showFloatingToast = useCallback((item: KhataNotificationItem) => {
    setActiveNotifToast(item);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setActiveNotifToast(null);
    }, 4500);
  }, []);

  const pushKhataNotification = useCallback(
    (
      payload: {
        type: KhataNotificationType;
        title: string;
        message: string;
        amount?: number;
        customerName?: string;
        customerPhone?: string;
        entryDirection?: 'GIVE' | 'GET' | 'PAYMENT';
        broadcastToOthers?: boolean;
      }
    ) => {
      const fingerprint = `${payload.type}|${payload.title}|${payload.message}|${payload.amount ?? ''}`;
      const notifId = `notif_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

      // Deduplicate identical notifications fired within 4.5s
      if (!shouldAllowNotification(fingerprint, notifId, 4500)) {
        return;
      }

      if (payload.broadcastToOthers !== false) {
        lastLocalMutationTsRef.current = Date.now();
      }

      const nowIso = new Date().toISOString();
      const item: KhataNotificationItem = {
        id: notifId,
        type: payload.type,
        title: payload.title,
        message: payload.message,
        amount: payload.amount,
        customerName: payload.customerName,
        customerPhone: payload.customerPhone,
        createdAt: nowIso,
        read: false,
      };

      setNotifications(prev => {
        if (prev.some(n => n.id === item.id)) return prev;
        const next = [item, ...prev].slice(0, 60);
        saveNotifications(currentUserId, next);
        return next;
      });

      const activeSettings = notifSettingsRef.current;
      if (activeSettings.soundEnabled) {
        playNotificationChime();
      }
      if (activeSettings.browserEnabled) {
        triggerOsNotification(item.title, item.message, `${payload.type}_${payload.customerName || 'all'}`);
      }
      showFloatingToast(item);

      // Broadcast live to any other user/tab using this app
      if (payload.broadcastToOthers !== false && auth.currentUser) {
        broadcastCrossUserKhataEvent({
          eventId: item.id,
          senderUserId: auth.currentUser.id,
          senderName: auth.currentUser.businessName || auth.currentUser.displayName,
          senderEmail: auth.currentUser.email,
          targetPhoneKey: payload.customerPhone
            ? getPhoneCompareKey(payload.customerPhone)
            : undefined,
          type: payload.type,
          title: payload.title,
          message: payload.message,
          amount: payload.amount,
          customerName: payload.customerName,
          createdAt: nowIso,
        });

        // Also persist & push via Supabase Realtime for cross-device / cross-user delivery
        if (payload.customerPhone && (payload.type === 'entry_added' || payload.type === 'payment_received')) {
          const entryType: 'GIVE' | 'GET' | 'PAYMENT' =
            payload.entryDirection ||
            (payload.type === 'payment_received'
              ? 'PAYMENT'
              : payload.title.includes('લીધા') ||
                payload.title.includes('મળ્યા') ||
                payload.title.includes('मिले') ||
                payload.title.includes('Got')
              ? 'GET'
              : 'GIVE');
          sendUserNotification({
            id: item.id,
            sender: auth.currentUser,
            recipientPhone: payload.customerPhone,
            entryType,
            amount: payload.amount || 0,
            description: payload.message,
          }).catch(() => {});
        }
      }
    },
    [currentUserId, showFloatingToast, auth.currentUser]
  );

  // Listen for live notifications whenever ANOTHER user/tab uses the app
  useEffect(() => {
    if (!currentUserId) return;
    return subscribeCrossUserKhataEvents(evt => {
      const isSameAccount = evt.senderUserId === currentUserId;
      const incomingTitle = isSameAccount
        ? evt.title
        : `${evt.senderName}: ${evt.title}`;
      const fingerprint = `${evt.type}|${incomingTitle}|${evt.message}|${evt.amount ?? ''}`;

      // Deduplicate before state update & side effects (prevents React StrictMode double-fire)
      if (!shouldAllowNotification(fingerprint, undefined, 4500)) {
        return;
      }

      const incomingItem: KhataNotificationItem = {
        id: evt.eventId,
        type: evt.type,
        title: incomingTitle,
        message: evt.message,
        amount: evt.amount,
        customerName: evt.customerName,
        createdAt: evt.createdAt,
        read: false,
      };

      setNotifications(prev => {
        if (prev.some(n => n.id === evt.eventId)) return prev;
        const next = [incomingItem, ...prev].slice(0, 60);
        saveNotifications(currentUserId, next);
        return next;
      });

      const activeSettings = notifSettingsRef.current;
      if (activeSettings.soundEnabled) playNotificationChime();
      if (activeSettings.browserEnabled) {
        triggerOsNotification(incomingItem.title, incomingItem.message, `${evt.type}_${evt.customerName || 'all'}`);
      }
      showFloatingToast(incomingItem);

      duesHook.refreshDues();
      customersHook.refreshCustomers();
      paymentsHook.refreshPayments();
      cashbookHook.refreshCashbook();
    });
  }, [currentUserId, showFloatingToast]);

  // Listen to Supabase Realtime cross-user notifications addressed to my phone number
  useEffect(() => {
    const myPhone = auth.currentUser?.phoneNumber;
    if (!currentUserId || !myPhone) return;

    const mapRemoteRow = (row: RemoteUserNotification): KhataNotificationItem => {
      const senderLabel = row.sender_business_name || row.sender_name;
      const amtStr = `₹${Number(row.amount || 0).toLocaleString('en-IN')}`;
      const typeLabel =
        row.entry_type === 'PAYMENT'
          ? loc(language, `${amtStr} જમા`, `${amtStr} जमा`, `${amtStr} payment`)
          : row.entry_type === 'GET'
          ? loc(language, `${amtStr} લીધા`, `${amtStr} लिए`, `${amtStr} received`)
          : loc(language, `${amtStr} આપ્યા`, `${amtStr} दिए`, `${amtStr} gave`);
      return {
        id: row.id,
        type: row.entry_type === 'PAYMENT' ? 'payment_received' : 'entry_added',
        title: `${senderLabel} · ${typeLabel}`,
        message: row.description || loc(language, 'નવી ખાતાવહી એન્ટ્રી', 'नई खाताबही एंट्री', 'New ledger entry'),
        amount: Number(row.amount || 0),
        customerName: senderLabel,
        customerPhone: row.sender_phone || undefined,
        senderPhotoUrl: row.sender_photo_url || undefined,
        senderBusinessName: senderLabel,
        senderPhone: row.sender_phone || undefined,
        createdAt: row.created_at,
        read: Boolean(row.is_read),
      };
    };

    // Mirror a cross-user entry into my own local party ledger with the opposite
    // accounting direction (Sender GIVE / લેવાના <-> Receiver GET / આપવાના in RED).
    const applyMirroredLedgerEntry = (row: RemoteUserNotification) => {
      if (!row || !row.amount || row.amount <= 0) return;
      const sharedDueId = `shared_${row.id}`;
      const existingDues = db.getDues(currentUserId);
      if (existingDues.some(d => d.id === sharedDueId)) return;

      const senderPhoneKey = normalizePhoneLast10(row.sender_phone);
      const senderDisplayName = row.sender_business_name || row.sender_name || 'Ugharani User';
      const senderPhoneFormatted =
        row.sender_phone || (senderPhoneKey ? `+91 ${senderPhoneKey.slice(0, 5)} ${senderPhoneKey.slice(5)}` : '');

      const myCustomers = db.getCustomers(currentUserId);
      let matchedCustomer = senderPhoneKey
        ? myCustomers.find(c => normalizePhoneLast10(c.whatsappNumber) === senderPhoneKey)
        : myCustomers.find(c => c.id === `shared_cust_${row.sender_user_id}`);

      if (!matchedCustomer) {
        const newCustomer = {
          id: `shared_cust_${row.sender_user_id}`,
          userId: currentUserId,
          name: senderDisplayName,
          partyType: 'CUSTOMER' as const,
          whatsappNumber: senderPhoneFormatted || '0000000000',
          notes:
            row.sender_business_name && row.sender_name && row.sender_business_name !== row.sender_name
              ? row.sender_name
              : '',
          createdAt: row.created_at || new Date().toISOString(),
        };
        db.saveCustomer(newCustomer, false);
        matchedCustomer = newCustomer;
      }

      // Mirror opposite side of the double-entry ledger:
      // Sender GIVE (તમે આપ્યા -> લેવાના)  => Receiver GET (તમે લીધા -> આપવાના RED!)
      // Sender PAYMENT (ચૂકવ્યું) => Remove matching pending "આપવાની" row & add settled "આપી દીધા" row
      const mirroredType: 'GIVE' | 'GET' = row.entry_type === 'GIVE' ? 'GET' : 'GIVE';
      const dateIso = (row.created_at || new Date().toISOString()).slice(0, 10);

      if (row.entry_type === 'PAYMENT') {
        const paymentAmount = Number(row.amount);
        const pendingMatches = existingDues.filter(d => {
          if (d.status === 'paid') return false;
          const sameCustomer =
            d.customerId === matchedCustomer!.id ||
            (Boolean(senderPhoneKey) && normalizePhoneLast10(d.customerPhone) === senderPhoneKey);
          return sameCustomer && Math.abs(Number(d.amountInRupees) - paymentAmount) < 0.01;
        });

        // Prefer removing the pending 'GET' (આપવાના) row first
        const targetToRemove =
          pendingMatches.find(d => d.transactionType === 'GET') || pendingMatches[0];
        if (targetToRemove) {
          db.deleteDue(targetToRemove.id);
        }
      }

      db.saveDue(
        {
          id: sharedDueId,
          userId: currentUserId,
          customerId: matchedCustomer.id,
          customerName: matchedCustomer.name,
          customerPhone: matchedCustomer.whatsappNumber,
          amountInRupees: Number(row.amount),
          transactionType: mirroredType,
          description:
            row.entry_type === 'PAYMENT'
              ? loc(
                  language,
                  `${senderDisplayName} ને આપી દીધા (ચુકતે)`,
                  `${senderDisplayName} को दे दिए (पूर्ण)`,
                  `Paid to ${senderDisplayName} (Settled)`
                )
              : row.description ||
                (mirroredType === 'GET'
                  ? loc(
                      language,
                      `${senderDisplayName} તરફથી લીધા`,
                      `${senderDisplayName} से लिए`,
                      `Received from ${senderDisplayName}`
                    )
                  : loc(
                      language,
                      `${senderDisplayName} ને આપ્યા`,
                      `${senderDisplayName} को दिए`,
                      `Paid to ${senderDisplayName}`
                    )),
          dueDate: dateIso,
          status: row.entry_type === 'PAYMENT' ? 'paid' : 'pending',
          transactionRef: `SYNC_${row.id.slice(-8)}`,
          createdAt: row.created_at || new Date().toISOString(),
        },
        false
      );

      duesHook.refreshDues();
      customersHook.refreshCustomers();
    };

    // Load recent missed notifications + mirror any unsynced entries into my ledger
    fetchUserNotifications(myPhone).then(rows => {
      if (!rows.length) return;
      rows.forEach(applyMirroredLedgerEntry);
      const mapped = rows.map(mapRemoteRow);
      setNotifications(prev => {
        const existingIds = new Set(prev.map(n => n.id));
        const fresh = mapped.filter(m => !existingIds.has(m.id));
        if (!fresh.length) return prev;
        const next = [...fresh, ...prev]
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
          .slice(0, 60);
        saveNotifications(currentUserId, next);
        return next;
      });
    });

    // Real-time subscription for instant notifications + live ledger mirror
    return subscribeUserNotifications(myPhone, currentUserId, row => {
      applyMirroredLedgerEntry(row);
      const incoming = mapRemoteRow(row);
      setNotifications(prev => {
        if (prev.some(n => n.id === incoming.id)) return prev;
        const next = [incoming, ...prev].slice(0, 60);
        saveNotifications(currentUserId, next);
        return next;
      });
      const activeSettings = notifSettingsRef.current;
      if (activeSettings.soundEnabled) playNotificationChime();
      if (activeSettings.browserEnabled) {
        triggerOsNotification(incoming.title, incoming.message, `remote_${row.id}`);
      }
      showFloatingToast(incoming);
    });
  }, [auth.currentUser?.phoneNumber, currentUserId, language, showFloatingToast]);

  // Cache matched Ugharani Gmail profile photos by customer phone number
  const [matchedProfilesMap, setMatchedProfilesMap] = useState<Map<string, MatchedUserProfile>>(
    () => new Map()
  );
  const customerPhonesSignature = useMemo(() => {
    const keys = customersHook.customers
      .map(c => normalizePhoneLast10(c.whatsappNumber))
      .filter(Boolean);
    return Array.from(new Set(keys)).sort().join(',');
  }, [customersHook.customers]);

  useEffect(() => {
    if (!customerPhonesSignature) return;
    let cancelled = false;
    const phones = customerPhonesSignature.split(',');
    fetchProfilesByPhones(phones).then(map => {
      if (!cancelled) {
        setMatchedProfilesMap(map);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [customerPhonesSignature]);

  // Keep database updates from other devices synced silently in the background (no popup/banner)
  useEffect(() => {
    const mutation = auth.lastRemoteMutation;
    if (!mutation || !currentUserId) return;
    duesHook.refreshDues();
    customersHook.refreshCustomers();
    paymentsHook.refreshPayments();
  }, [auth.lastRemoteMutation, currentUserId]);

  // STRICTLY Collection Date ONLY (today's date) — NEVER show notifications for past/last days
  const todayIso = getLocalTodayDateStr();
  const todayDues = useMemo(() => {
    const byId = new Map<string, DueEntity>();

    // 1. Unpaid receivable dues scheduled specifically for TODAY's collection date
    duesHook.allDues.forEach(d => {
      if (d && d.status !== 'paid' && d.transactionType === 'GIVE' && d.dueDate === todayIso) {
        byId.set(d.id, d);
      }
    });

    // 2. Customers with nextReminderDate === TODAY and positive receivable balance
    customersHook.customers.forEach(c => {
      if (c && c.nextReminderDate === todayIso) {
        const bal = customersHook.customerBalances.get(c.id) || 0;
        const alreadyListed = Array.from(byId.values()).some(d => d.customerId === c.id);
        if (bal > 0 && !alreadyListed) {
          byId.set(`cust_rem_${c.id}`, {
            id: `cust_rem_${c.id}`,
            userId: currentUserId,
            customerId: c.id,
            customerName: c.name,
            customerPhone: c.whatsappNumber || '',
            amountInRupees: bal,
            transactionType: 'GIVE',
            description: loc(language, 'આજની ઉઘરાણી તારીખ', 'आज की वसूली तारीख', 'Collection Date Today'),
            dueDate: todayIso,
            status: 'pending',
            transactionRef: 'REMINDER',
            createdAt: todayIso,
          });
        }
      }
    });

    return Array.from(byId.values());
  }, [duesHook.allDues, customersHook.customers, customersHook.customerBalances, todayIso, currentUserId, language]);

  const unreadNotificationCount = useMemo(() => {
    const unreadAct = notifications.filter(n => !n.read).length;
    return unreadAct + todayDues.length;
  }, [notifications, todayDues.length]);

  // Trigger collection-date notification once per day ONLY on the exact collection date
  useEffect(() => {
    if (!currentUserId || todayDues.length === 0) return;
    const key = `ugharani_collection_notified_${currentUserId}_${todayIso}`;
    let seenIds: string[] = [];
    try {
      const raw = localStorage.getItem(key);
      if (raw) seenIds = JSON.parse(raw);
    } catch {
      seenIds = [];
    }

    const freshTodayDues = todayDues.filter(d => !seenIds.includes(d.id));
    if (freshTodayDues.length === 0) return;

    try {
      localStorage.setItem(key, JSON.stringify([...seenIds, ...freshTodayDues.map(d => d.id)]));
    } catch {
      // Ignore storage quota errors
    }

    const first = freshTodayDues[0];
    const partyLabel = formatPartyName(first.customerName, language);
    pushKhataNotification({
      type: 'due_today',
      title: loc(
        language,
        `આજની ઉઘરાણી તારીખ (${freshTodayDues.length})`,
        `आज की वसूली तारीख (${freshTodayDues.length})`,
        `Collection Due Today (${freshTodayDues.length})`
      ),
      message:
        freshTodayDues.length === 1
          ? `${partyLabel} · ₹${first.amountInRupees.toLocaleString('en-IN')}`
          : `${partyLabel} (+${freshTodayDues.length - 1} ${loc(language, 'અન્ય', 'अन्य', 'more')})`,
      amount: first.amountInRupees,
      customerName: first.customerName,
      customerPhone: first.customerPhone,
      broadcastToOthers: false,
    });
  }, [currentUserId, todayDues, todayIso, language, pushKhataNotification]);

  // Save browser cookie the first time the landing page is shown so future visits skip it
  useEffect(() => {
    if (!hasVisitedLanding) {
      markLandingPageSeen();
    }
  }, [hasVisitedLanding]);

  // Auto-launch interactive tour on first-time app entry and mark landing seen
  useEffect(() => {
    if (auth.currentUser) {
      markLandingPageSeen();
      setHasVisitedLanding(true);
      try {
        const completed = localStorage.getItem('ugharani_tour_completed');
        if (!completed) {
          setIsTourOpen(true);
        }
      } catch {
        // Ignore
      }
    }
  }, [auth.currentUser]);

  // Auto-refresh data on screen when background auto-sync pulls changes from other devices
  useEffect(() => {
    if (auth.syncTick > 0) {
      duesHook.refreshDues();
      customersHook.refreshCustomers();
      paymentsHook.refreshPayments();
      cashbookHook.refreshCashbook();
    }
  }, [auth.syncTick]);

  // Check if user explicitly navigated to /landing, /privacy, /terms, or /pricing
  const isExplicitLandingRoute =
    location.pathname === '/landing' ||
    location.pathname === '/privacy' ||
    location.pathname === '/terms' ||
    location.pathname === '/pricing';

  const dismissLandingAndOpenLogin = () => {
    markLandingPageSeen();
    setHasVisitedLanding(true);
    setIsLoginModalOpen(true);
  };

  // Public informational pages (always accessible without login for SEO & AdSense)
  if (location.pathname === '/about') return <AboutPage language={language} />;
  if (location.pathname === '/contact') return <ContactPage language={language} />;
  if (location.pathname === '/privacy') return <PrivacyPolicyPage language={language} />;
  if (location.pathname === '/terms') return <TermsOfServicePage language={language} />;

  // 1. If not authenticated: show LandingPage ONLY ONCE on first visit (cookie saved), then show Sign-In directly
  if (!auth.currentUser) {
    const shouldShowLandingOnce = !hasVisitedLanding || isExplicitLandingRoute;

    if (!shouldShowLandingOnce) {
      return (
        <div className="relative min-h-screen text-slate-900 font-sans select-none">
          <ShaderBackdrop interactive={true} />
          <div className="relative z-10">
            <GoogleSignInCard
              onLoginWithOAuth={auth.signInWithGoogleOAuth}
              onSignInWithEmail={auth.signInWithEmail}
              onSignUpWithEmail={auth.signUpWithEmail}
              language={language}
              isLoading={auth.isLoading}
              error={auth.authError}
              onClearError={auth.clearAuthError}
            />
          </div>
        </div>
      );
    }

    return (
      <div className="relative min-h-screen text-slate-900 font-sans select-none">
        <ShaderBackdrop interactive={true} />
        <div className="relative z-10">
          <LandingPage
            language={language}
            onLanguageChange={handleLanguageChange}
            isLoggedIn={false}
            onOpenApp={dismissLandingAndOpenLogin}
            onLoginWithOAuth={() => {
              markLandingPageSeen();
              setHasVisitedLanding(true);
              return auth.signInWithGoogleOAuth();
            }}
            onOpenLoginModal={dismissLandingAndOpenLogin}
          />
        </div>

        {/* Google Sign-In / Sign-Up Full-Screen View */}
        {(isLoginModalOpen || Boolean(auth.authError)) && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-white">
            <GoogleSignInCard
              onLoginWithOAuth={auth.signInWithGoogleOAuth}
              onSignInWithEmail={auth.signInWithEmail}
              onSignUpWithEmail={auth.signUpWithEmail}
              language={language}
              isLoading={auth.isLoading}
              error={auth.authError}
              onClearError={auth.clearAuthError}
              onClose={() => setIsLoginModalOpen(false)}
            />
          </div>
        )}
      </div>
    );
  }

  // 2. If authenticated and explicitly visiting /landing or policy routes
  if (isExplicitLandingRoute) {
    return (
      <div className="relative min-h-screen text-slate-900 font-sans select-none">
        <ShaderBackdrop interactive={true} />
        <div className="relative z-10">
          <LandingPage
            language={language}
            onLanguageChange={handleLanguageChange}
            isLoggedIn={true}
            onOpenApp={() => navigate('/dues')}
            onLoginWithOAuth={auth.signInWithGoogleOAuth}
          />
        </div>
      </div>
    );
  }

  const currentUser: UserAccount = auth.currentUser;

  // Derive active tab from URL path
  const getActiveTabFromPath = (path: string): MainTabType => {
    if (path.startsWith('/cashbook')) return 'cashbook';
    if (path.startsWith('/customers')) return 'customers';
    if (path.startsWith('/invoices')) return 'invoices';
    if (path.startsWith('/check-payment') || path.startsWith('/verify')) return 'check_payment';
    if (path.startsWith('/billing') || path.startsWith('/reports')) return 'billing';
    if (path.startsWith('/tools')) return 'tools';
    if (path.startsWith('/settings')) return 'settings';
    return 'dues';
  };

  const activeTab = getActiveTabFromPath(location.pathname);

  const handleTabChange = (tab: MainTabType) => {
    if (tab === 'dues') navigate('/dues');
    else if (tab === 'cashbook') navigate('/cashbook');
    else if (tab === 'customers') navigate('/customers');
    else if (tab === 'invoices') navigate('/invoices');
    else if (tab === 'check_payment') navigate('/check-payment');
    else if (tab === 'billing') navigate('/billing');
    else if (tab === 'tools') navigate('/tools');
    else if (tab === 'settings') navigate('/settings');
  };

  const customerBookCounts = {
    all: customersHook.customers.length,
    customers: customersHook.customers.filter(c => (c.partyType || 'CUSTOMER') !== 'SUPPLIER').length,
    suppliers: customersHook.customers.filter(c => c.partyType === 'SUPPLIER').length,
  };

  // Filtered & Khatabook-sorted customers (supports Customers/Suppliers book + translated Gujarati/Hindi names + balance filter)
  const filteredCustomers = customersHook.customers
    .filter(c => {
      if (!c) return false;
      const effectiveType = c.partyType || 'CUSTOMER';
      if (partyBookType === 'CUSTOMER' && effectiveType === 'SUPPLIER') return false;
      if (partyBookType === 'SUPPLIER' && effectiveType !== 'SUPPLIER') return false;

      const bal = customersHook.customerBalances.get(c.id) || 0;
      if (partyFilter === 'get' && bal <= 0) return false;
      if (partyFilter === 'give' && bal >= 0) return false;
      if (partyFilter === 'settled' && bal !== 0) return false;

      const q = (customerSearch || '').toLowerCase().trim();
      if (!q) return true;
      const name = (c.name || '').toLowerCase();
      const phone = c.whatsappNumber || '';
      const notes = (c.notes || '').toLowerCase();
      const formattedName = (formatPartyName(c.name || '', language) || '').toLowerCase();
      const formattedNotes = (formatNotes(c.notes || '', language) || '').toLowerCase();
      return (
        name.includes(q) ||
        formattedName.includes(q) ||
        phone.includes(q) ||
        notes.includes(q) ||
        formattedNotes.includes(q)
      );
    })
    .sort((a, b) => {
      const balA = Math.abs(customersHook.customerBalances.get(a.id) || 0);
      const balB = Math.abs(customersHook.customerBalances.get(b.id) || 0);
      return balB - balA;
    });

  // Handle scanned payment verification confirm
  const handleConfirmSettlement = (data: {
    customerId: string;
    customerName: string;
    customerPhone: string;
    amount: number;
    dueId?: string;
    utr: string;
    notes: string;
  }) => {
    if (data.dueId) {
      duesHook.markDueAsPaid(data.dueId, data.utr);
    } else {
      paymentsHook.addPayment({
        customerId: data.customerId,
        customerName: data.customerName,
        customerPhone: data.customerPhone,
        amountRupees: data.amount,
        paymentMethod: 'UPI',
        verificationStatus: 'VERIFIED_RECEIVED',
        bankReferenceNumber: data.utr,
        date: new Date().toISOString().split('T')[0],
        notes: data.notes,
      });
    }

    duesHook.refreshDues();
    paymentsHook.refreshPayments();
  };

  // Opens default Android Phone Contacts directly on click (preserving browser user gesture)
  // or opens the Khatabook in-app A-Z Contact Add directory when already cached / on desktop.
  const handleOpenPhoneContactsFlow = async (forceNativePicker = false) => {
    setContactModalIframeBlocked(false);

    const hasCachedDirectory = loadCachedPhonebook(currentUser.id).length > 0;
    const shouldTryDefaultPhonebookNow =
      isNativeContactPickerSupported() && (forceNativePicker || !hasCachedDirectory);

    if (shouldTryDefaultPhonebookNow) {
      const result = await pickNativePhoneContacts(true);

      if (result.contacts.length > 0) {
        setContactsPermissionFlag(currentUser.id, true);
        mergeIntoCachedPhonebook(currentUser.id, result.contacts);

        const existingByPhone = new Map<string, CustomerEntity>();
        const existingByName = new Map<string, CustomerEntity>();
        customersHook.customers.forEach((c) => {
          const pk = getPhoneCompareKey(c.whatsappNumber);
          if (pk) existingByPhone.set(pk, c);
          if (c.name) existingByName.set(c.name.trim().toLowerCase(), c);
        });

        let addedCount = 0;
        let lastTarget: CustomerEntity | null = null;
        result.contacts.forEach((contact) => {
          const existing =
            (contact.normalizedPhone && existingByPhone.get(contact.normalizedPhone)) ||
            existingByName.get(contact.name.trim().toLowerCase());
          if (!existing) {
            lastTarget = customersHook.addCustomer(contact.name, contact.phone, contact.notes || '');
            addedCount++;
          } else if (result.contacts.length === 1) {
            lastTarget = existing;
          }
        });

        customersHook.refreshCustomers();

        if (result.contacts.length === 1 && lastTarget) {
          setSelectedCustomerForDetail(lastTarget);
          return;
        }

        setContactToast(
          loc(
            language,
            `ફોન કોન્ટેક્ટમાંથી ${addedCount} નવા ગ્રાહકો ઉમેરાયા!`,
            `फ़ोन कॉन्टैक्ट से ${addedCount} नई पार्टियां जोड़ी गईं!`,
            `Added ${addedCount} ${addedCount === 1 ? 'party' : 'parties'} from Default Phone Contacts!`
          )
        );
        setTimeout(() => setContactToast(null), 4000);
        return;
      }

      if (result.errorCode === 'CANCELLED') {
        return;
      }

      if (result.errorCode === 'IFRAME_BLOCKED') {
        setContactModalIframeBlocked(true);
        setIsContactImportOpen(true);
        return;
      }
    }

    setIsContactImportOpen(true);
  };

  const handleUpdateMerchantProfile = (updated: Partial<UserAccount>) => {
    auth.updateCurrentUserProfile(updated);
  };

  return (
    <div className="relative min-h-screen text-slate-900 flex font-sans select-none overflow-x-hidden">
      {/* 1. Ambient WebGL Shader Canvas from Shaders.com */}
      <ShaderBackdrop interactive={true} />

      {/* 2. Windows / Desktop Collapsible Sidebar (>= 1024px) */}
      <DesktopSidebar
        activeTab={activeTab}
        onTabChange={handleTabChange}
        language={language}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => {
          setIsSidebarCollapsed(prev => {
            const next = !prev;
            saveSidebarCookie(next);
            return next;
          });
        }}
        currentUser={currentUser}
        onOpenAccountSwitcher={() => setIsAccountSwitcherOpen(true)}
        onOpenProModal={() => setIsProModalOpen(true)}
        onTriggerSync={auth.triggerCloudSync}
        isSyncing={auth.isSyncing}
        syncState={auth.syncState}
        isCloudSyncEnabled={auth.isCloudSyncEnabled}
        onOpenQrScanner={() => setIsQrScannerOpen(true)}
        onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
        unreadNotificationCount={unreadNotificationCount}
        onOpenNotifications={() => setIsNotificationsOpen(true)}
      />

      {/* 3. Main Viewport Area — Full-Page Khatabook Crisp Ledger Shell */}
      <div className={`relative flex-1 flex flex-col min-w-0 min-h-screen bg-[#F3F5F9]/85 transition-all duration-200 ${isSidebarCollapsed ? 'lg:pl-20' : 'lg:pl-64'}`}>
        {/* Authentic Khatabook Deep Blue Top Business Bar */}
        <TopNavbar
          currentUser={currentUser}
          language={language}
          onLanguageChange={handleLanguageChange}
          onOpenAccountSwitcher={() => setIsAccountSwitcherOpen(true)}
          onOpenProModal={() => setIsProModalOpen(true)}
          onTriggerSync={auth.triggerCloudSync}
          isSyncing={auth.isSyncing}
          syncState={auth.syncState}
          isCloudSyncEnabled={auth.isCloudSyncEnabled}
          onToggleCloudSync={auth.toggleCloudSync}
          onSignOut={() => {
            auth.signOut();
          }}
          activeTab={activeTab}
          onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
          unreadNotificationCount={unreadNotificationCount}
          onOpenNotifications={() => setIsNotificationsOpen(true)}
        />

        {/* Content Area connected to Real Routes */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-3 sm:py-5 pb-32 lg:pb-8">
          <Routes>
            {/* Default Route redirects directly to Dues once authenticated */}
            <Route path="/" element={<Navigate to="/dues" replace />} />

            {/* Tab 1: Dues / Khata Ledger (હિસાબ) */}
            <Route
              path="/dues"
              element={
                <div className="space-y-4">
                  <KhatabookSummaryCards
                    youWillGet={customersHook.summary.totalYouWillGet}
                    youWillGive={customersHook.summary.totalYouWillGive}
                    language={language}
                    onViewDues={type => duesHook.setFilter(type)}
                    onOpenReports={() => navigate('/billing')}
                    cashbookSummary={cashbookHook.summary}
                    onOpenCashbook={() => navigate('/cashbook')}
                  />

                  <AdvancedAnalyticsCard
                    isPro={Boolean(currentUser.isPro)}
                    youWillGet={customersHook.summary.totalYouWillGet}
                    youWillGive={customersHook.summary.totalYouWillGive}
                    cashbookEntries={cashbookHook.allEntries}
                    language={language}
                    onUnlockPro={() => setIsProModalOpen(true)}
                  />

                  {/* Authentic Khatabook Compact 4-Action Quick Strip */}
                  <div className="bg-white border border-slate-200 rounded-lg grid grid-cols-4 divide-x divide-slate-100 shadow-2xs overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setIsNotificationsOpen(true)}
                      className="min-h-[60px] py-2.5 px-1.5 hover:bg-blue-50/40 active:bg-blue-50 flex flex-col items-center justify-center gap-1 transition-colors"
                    >
                      <div className="relative">
                        <BellRing className="w-[18px] h-[18px] text-rose-600" />
                        {todayDues.length > 0 && (
                          <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-rose-600 text-white text-[9px] font-extrabold flex items-center justify-center tabular-nums">
                            {todayDues.length}
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] font-bold text-slate-700 truncate max-w-full">
                        {loc(language, 'રીમાઇન્ડર', 'रिमाइंडर', 'Reminders')}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => navigate('/cashbook')}
                      className="min-h-[60px] py-2.5 px-1.5 hover:bg-blue-50/40 active:bg-blue-50 flex flex-col items-center justify-center gap-1 transition-colors"
                    >
                      <BookOpen className="w-[18px] h-[18px] text-emerald-700" />
                      <span className="text-[11px] font-bold text-slate-700 truncate max-w-full">
                        {loc(language, 'રોજમેળ', 'कैशबुक', 'Cashbook')}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOpenPhoneContactsFlow(true)}
                      className="min-h-[60px] py-2.5 px-1.5 hover:bg-blue-50/40 active:bg-blue-50 flex flex-col items-center justify-center gap-1 transition-colors"
                    >
                      <Contact className="w-[18px] h-[18px] text-[#1155CC]" />
                      <span className="text-[11px] font-bold text-slate-700 truncate max-w-full">
                        {loc(language, 'કોન્ટેક્ટ', 'कॉन्टैक्ट', 'Contacts')}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsCreateInvoiceOpen(true)}
                      className="min-h-[60px] py-2.5 px-1.5 hover:bg-blue-50/40 active:bg-blue-50 flex flex-col items-center justify-center gap-1 transition-colors"
                    >
                      <Receipt className="w-[18px] h-[18px] text-indigo-600" />
                      <span className="text-[11px] font-bold text-slate-700 truncate max-w-full">
                        {loc(language, 'બિલ બનાવો', 'नया बिल', 'Bills')}
                      </span>
                    </button>
                  </div>

                  <div id="tour-dues-ledger">
                    <DuesLedger
                      userId={currentUser.id}
                      customers={customersHook.customers}
                      isPro={Boolean(currentUser.isPro)}
                      onShowQr={due => setSelectedDueForQr(due)}
                      onOpenCustomer={customer => setSelectedCustomerForDetail(customer)}
                      language={language}
                      externalFilter={duesHook.filter}
                      onFilterChange={nextFilter => duesHook.setFilter(nextFilter)}
                      onDueEvent={evt => {
                        if (evt.dueId) {
                          markCollectionDueNotifiedToday(currentUserId, evt.dueId, todayIso);
                        }
                        const amtText = `₹${evt.amount.toLocaleString('en-IN')}`;
                        if (evt.kind === 'payment_received') {
                          pushKhataNotification({
                            type: 'payment_received',
                            entryDirection: 'PAYMENT',
                            title: loc(
                              language,
                              `ચુકવણી મળી: ${amtText}`,
                              `भुगतान प्राप्त: ${amtText}`,
                              `Payment Settled: ${amtText}`
                            ),
                            message: loc(
                              language,
                              `${formatPartyName(evt.customerName, language)} નો ${amtText} હિસાબ ચુકવાઈ ગયો.`,
                              `${formatPartyName(evt.customerName, language)} का ${amtText} हिसाब पूर्ण हुआ।`,
                              `${formatPartyName(evt.customerName, language)} settled ${amtText}.`
                            ),
                            amount: evt.amount,
                            customerName: evt.customerName,
                            customerPhone: evt.customerPhone,
                          });
                        } else {
                          const dir =
                            evt.transactionType === 'GIVE'
                              ? loc(language, 'આપ્યા (લેવાના)', 'दिए (लेना है)', 'You Gave')
                              : loc(language, 'મળ્યા (આપવાના)', 'मिले (देना है)', 'You Got');
                          pushKhataNotification({
                            type: 'entry_added',
                            entryDirection: evt.transactionType,
                            title: `${dir}: ${amtText}`,
                            message: `${formatPartyName(evt.customerName, language)} · ${amtText}`,
                            amount: evt.amount,
                            customerName: evt.customerName,
                            customerPhone: evt.customerPhone,
                          });
                        }
                      }}
                    />
                  </div>
                </div>
              }
            />

            {/* Tab 2: Daily Business Cashbook — Aavak & Javak (રોજમેળ) */}
            <Route
              path="/cashbook"
              element={
                <CashbookScreen
                  userId={currentUser.id}
                  customers={customersHook.customers}
                  language={language}
                  isPro={currentUser.isPro}
                />
              }
            />

            {/* Tab 3: Customers (ગ્રાહકો / પાર્ટી — Khatabook Party Ledger) */}
            <Route
              path="/customers"
              element={
                <div id="tour-customers-section" className="space-y-3.5">
                  <KhatabookSummaryCards
                    youWillGet={customersHook.summary.totalYouWillGet}
                    youWillGive={customersHook.summary.totalYouWillGive}
                    language={language}
                    onViewDues={type => setPartyFilter(type === 'give' ? 'get' : 'give')}
                    onOpenReports={() => navigate('/billing')}
                  />

                  {/* Authentic Khatabook Customers / Suppliers Dual-Book Switcher */}
                  <div className="bg-white rounded-lg border border-slate-200 p-1 grid grid-cols-3 gap-1 shadow-2xs">
                    {(
                      [
                        {
                          id: 'ALL',
                          label: loc(language, 'બધી પાર્ટી', 'सभी पार्टी', 'All Parties'),
                          count: customerBookCounts.all,
                        },
                        {
                          id: 'CUSTOMER',
                          label: loc(language, 'ગ્રાહકો', 'ग्राहक', 'Customers'),
                          count: customerBookCounts.customers,
                        },
                        {
                          id: 'SUPPLIER',
                          label: loc(language, 'વેપારીઓ', 'सप्लायर', 'Suppliers'),
                          count: customerBookCounts.suppliers,
                        },
                      ] as const
                    ).map(tab => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setPartyBookType(tab.id)}
                        className={`min-h-[38px] px-2 rounded-md text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
                          partyBookType === tab.id
                            ? 'bg-[#1155CC] text-white shadow-2xs'
                            : 'text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <span className="truncate">{tab.label}</span>
                        <span
                          className={`text-[10px] font-extrabold tabular-nums ${
                            partyBookType === tab.id ? 'text-blue-100' : 'text-slate-400'
                          }`}
                        >
                          ({tab.count})
                        </span>
                      </button>
                    ))}
                  </div>

                  {/* Khatabook Search + Default Phone Contacts + Manual Add Toolbar */}
                  {contactToast && (
                    <div className="px-3.5 py-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-md text-xs font-bold flex items-center justify-between gap-2">
                      <span>{contactToast}</span>
                      <button
                        type="button"
                        onClick={() => setContactToast(null)}
                        className="text-emerald-700 hover:text-emerald-900 font-bold px-1"
                      >
                        ✕
                      </button>
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center justify-between">
                    <div className="relative flex-1">
                      <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        placeholder={
                          language === 'gu'
                            ? 'ગ્રાહકનું નામ અથવા મોબાઈલ નંબર શોધો...'
                            : language === 'hi'
                            ? 'पार्टी का नाम या मोबाइल नंबर खोजें...'
                            : 'Search party name or mobile number...'
                        }
                        value={customerSearch}
                        onChange={e => setCustomerSearch(e.target.value)}
                        className="w-full pl-9 pr-3.5 py-2.5 bg-white border border-slate-200 rounded-md text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-2xs"
                      />
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleOpenPhoneContactsFlow(true)}
                        className="flex-1 sm:flex-initial min-h-[42px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[#1155CC] hover:bg-blue-700 text-white rounded-md text-xs sm:text-sm font-bold shadow-xs whitespace-nowrap transition-colors"
                      >
                        <Contact className="w-4 h-4 shrink-0" />
                        <span>
                          {loc(
                            language,
                            '+ ફોન કોન્ટેક્ટમાંથી ઉમેરો',
                            '+ फ़ोन कॉन्टैक्ट से जोड़ें',
                            '+ Phone Contacts'
                          )}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setManualAddPrefill({});
                          setIsAddCustomerOpen(true);
                        }}
                        className="flex-1 sm:flex-initial min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 bg-white hover:bg-blue-50 text-[#1155CC] border border-blue-200 hover:border-blue-300 rounded-md text-xs sm:text-sm font-bold shadow-2xs whitespace-nowrap transition-colors"
                      >
                        <UserPlus className="w-4 h-4 shrink-0" />
                        <span>
                          {language === 'gu'
                            ? 'મેન્યુઅલ'
                            : language === 'hi'
                            ? 'मैन्युअल'
                            : 'Manual'}
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Khatabook Party Filter Tabs */}
                  <div className="w-full overflow-x-auto pb-1 scrollbar-none">
                    <AnimatedTabs<'all' | 'get' | 'give' | 'settled'>
                      activeTab={partyFilter}
                      onChange={next => setPartyFilter(next)}
                      tabs={[
                        {
                          id: 'all',
                          label: loc(language, 'બધા ગ્રાહકો', 'सभी पार्टियां', 'All Parties'),
                          badge: customersHook.customers.length,
                        },
                        {
                          id: 'get',
                          label: loc(language, 'લેવાના', 'लेना है', "You'll Get"),
                          badge: customersHook.summary.getCustomersCount,
                        },
                        {
                          id: 'give',
                          label: loc(language, 'આપવાના', 'देना है', "You'll Give"),
                          badge: customersHook.summary.giveCustomersCount,
                        },
                        {
                          id: 'settled',
                          label: loc(language, 'ક્લીયર', 'क्लियर', 'Settled'),
                          badge: customersHook.summary.settledCustomersCount,
                        },
                      ]}
                    />
                  </div>

                  {/* Khatabook Party Ledger List */}
                  {filteredCustomers.length === 0 ? (
                    <div className="bg-white rounded-lg border border-slate-200 p-10 text-center shadow-2xs">
                      <Users className="w-10 h-10 text-slate-300 mx-auto mb-2.5" />
                      <h4 className="font-bold text-slate-800 text-sm">
                        {language === 'gu' ? 'કોઈ ગ્રાહક મળ્યા નથી' : language === 'hi' ? 'कोई पार्टी नहीं मिली' : 'No parties found'}
                      </h4>
                      <p className="text-xs text-slate-500 mt-1 mb-4">
                        {language === 'gu'
                          ? 'ફોન કોન્ટેક્ટમાંથી 1-Click ઉમેરો અથવા નવો ગ્રાહક દાખલ કરો.'
                          : language === 'hi'
                          ? 'फ़ोन कॉन्टैक्ट से 1-Click जोड़ें या नई पार्टी दर्ज करें।'
                          : 'Import directly from Phone Contacts in 1 click or add a party manually.'}
                      </p>
                      <div className="flex flex-wrap items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleOpenPhoneContactsFlow(true)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-50 hover:bg-blue-100 text-[#1155CC] border border-blue-200 rounded-md text-xs font-bold transition-colors"
                        >
                          <Contact className="w-3.5 h-3.5" />
                          <span>
                            {loc(language, 'ફોન કોન્ટેક્ટ (1-Click)', 'फ़ोन कॉन्टैक्ट (1-Click)', '1-Click Phone Contacts')}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setIsAddCustomerOpen(true)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#1155CC] hover:bg-blue-700 text-white rounded-md text-xs font-bold shadow-2xs transition-colors"
                        >
                          <UserPlus className="w-3.5 h-3.5" />
                          <span>{language === 'gu' ? 'નવો ગ્રાહક ઉમેરો' : language === 'hi' ? 'नई पार्टी जोड़ें' : 'Add Party'}</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      {/* Mobile & Tablet: Continuous Khatabook Party Ledger List */}
                      <div className="lg:hidden bg-white rounded-lg border border-slate-200 overflow-hidden shadow-2xs">
                        <div className="bg-[#EEF2F6] border-b border-slate-200 px-3.5 py-2 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-500">
                          <span>
                            {loc(language, 'પાર્ટી / ગ્રાહક', 'पार्टी / ग्राहक', 'CUSTOMERS')} ({filteredCustomers.length})
                          </span>
                          <span>
                            {loc(language, 'બાકી હિસાબ', 'बकाया बैलेंस', 'BALANCE')}
                          </span>
                        </div>
                        <div className="divide-y divide-slate-100">
                          {filteredCustomers.map(customer => {
                            const balance = customersHook.customerBalances.get(customer.id) || 0;
                            return (
                              <CustomerCard
                                key={customer.id}
                                customer={customer}
                                balance={balance}
                                language={language}
                                variant="row"
                                matchedProfile={matchedProfilesMap.get(normalizePhoneLast10(customer.whatsappNumber))}
                                onClick={() => setSelectedCustomerForDetail(customer)}
                              />
                            );
                          })}
                        </div>
                      </div>

                      {/* Desktop: Crisp 2-Column Khatabook Party Grid */}
                      <div className="hidden lg:grid lg:grid-cols-2 gap-2.5">
                        {filteredCustomers.map(customer => {
                          const balance = customersHook.customerBalances.get(customer.id) || 0;
                          return (
                            <CustomerCard
                              key={customer.id}
                              customer={customer}
                              balance={balance}
                              language={language}
                              variant="card"
                              matchedProfile={matchedProfilesMap.get(normalizePhoneLast10(customer.whatsappNumber))}
                              onClick={() => setSelectedCustomerForDetail(customer)}
                            />
                          );
                        })}
                      </div>
                    </>
                  )}
                </div>
              }
            />

            {/* Tab 3: ERP Invoices (ઇન્વૉઇસ / બિલિંગ) */}
            <Route
              path="/invoices"
              element={
                <InvoiceList
                  userId={currentUser.id}
                  customers={customersHook.customers}
                  merchant={currentUser}
                  language={language}
                />
              }
            />

            {/* Tab 4: Verify Payment Hub (ચકાસણી કેન્દ્ર) */}
            <Route
              path="/check-payment"
              element={
                <CheckPaymentHub
                  userId={currentUser.id}
                  customers={customersHook.customers}
                  onOpenScanner={() => setIsQrScannerOpen(true)}
                  language={language}
                />
              }
            />

            {/* Tab 5: Khatabook Billing Report (રિપોર્ટ) */}
            <Route
              path="/billing"
              element={
                <BillingReport
                  dues={duesHook.allDues}
                  customers={customersHook.customers}
                  payments={paymentsHook.payments}
                  language={language}
                  isPro={Boolean(currentUser.isPro)}
                  merchantName={currentUser.businessName || currentUser.displayName}
                  merchantPhone={currentUser.phoneNumber}
                  onOpenProModal={() => setIsProModalOpen(true)}
                />
              }
            />

            {/* Business Tools Suite (Stock Book · Staff Book · Bulk Reminders · Recycle Bin) */}
            <Route
              path="/tools"
              element={
                <BusinessToolsScreen
                  userId={currentUser.id}
                  merchantName={currentUser.businessName || currentUser.displayName}
                  customers={customersHook.customers}
                  customerBalances={customersHook.customerBalances}
                  dues={duesHook.dues}
                  language={language}
                  onDataRestored={() => {
                    duesHook.refreshDues();
                    customersHook.refreshCustomers();
                    paymentsHook.refreshPayments();
                  }}
                />
              }
            />

            {/* Tab 6: Settings (સેટિંગ્સ) */}
            <Route
              path="/settings"
              element={
                <SettingsScreen
                  currentUser={currentUser}
                  language={language}
                  onLanguageChange={handleLanguageChange}
                  onOpenAccountSwitcher={() => setIsAccountSwitcherOpen(true)}
                  onOpenBusinessCard={() => setIsBusinessCardOpen(true)}
                  onOpenTools={() => navigate('/tools')}
                  onOpenProModal={() => setIsProModalOpen(true)}
                  onTriggerSync={auth.triggerCloudSync}
                  isSyncing={auth.isSyncing}
                  isCloudSyncEnabled={auth.isCloudSyncEnabled}
                  onToggleCloudSync={auth.toggleCloudSync}
                  onUpdateMerchantProfile={handleUpdateMerchantProfile}
                  securityPin={auth.securityPin}
                  onUpdateSecurityPin={auth.updateSecurityPin}
                  onLockApp={auth.lockApp}
                  onSignOut={() => {
                    auth.signOut();
                  }}
                />
              }
            />

            {/* Landing, Privacy & Policies Pages */}
            <Route
              path="/landing"
              element={
                <LandingPage
                  language={language}
                  onLanguageChange={handleLanguageChange}
                  isLoggedIn={true}
                  onOpenApp={() => navigate('/dues')}
                  onLoginWithOAuth={auth.signInWithGoogleOAuth}
                />
              }
            />
            <Route
              path="/privacy"
              element={
                <LandingPage
                  language={language}
                  onLanguageChange={handleLanguageChange}
                  isLoggedIn={true}
                  onOpenApp={() => navigate('/dues')}
                  onLoginWithOAuth={auth.signInWithGoogleOAuth}
                />
              }
            />
            <Route
              path="/pricing"
              element={
                <LandingPage
                  language={language}
                  onLanguageChange={handleLanguageChange}
                  isLoggedIn={true}
                  onOpenApp={() => navigate('/dues')}
                  onLoginWithOAuth={auth.signInWithGoogleOAuth}
                />
              }
            />

            {/* Full-Page Routes (No Popups) */}
            <Route
              path="/customers/new"
              element={
                <AddCustomerDialog
                  language={language}
                  onAdd={(name, phone, notes) => {
                    customersHook.addCustomer(name, phone, notes);
                    customersHook.refreshCustomers();
                    navigate('/customers');
                  }}
                  onClose={() => navigate('/customers')}
                />
              }
            />
            <Route
              path="/dues/new"
              element={
                <AddDueModal
                  isOpen={true}
                  onClose={() => navigate('/dues')}
                  customers={customersHook.customers}
                  language={language}
                  onSubmit={formData => {
                    const createdDue = duesHook.addDue(formData);
                    markCollectionDueNotifiedToday(currentUserId, createdDue.id, todayIso);
                    const party = customersHook.customers.find(c => c.id === formData.customerId);
                    const resolvedName = party?.name || formData.customerName || createdDue.customerName || 'Party';
                    const resolvedPhone = party?.whatsappNumber || formData.customerPhone;
                    const amt = `₹${formData.amountInRupees.toLocaleString('en-IN')}`;
                    pushKhataNotification({
                      type: 'entry_added',
                      entryDirection: formData.transactionType,
                      title:
                        formData.transactionType === 'GIVE'
                          ? `${loc(language, 'આપ્યા (લેવાના)', 'दिए (लेना है)', 'You Gave')}: ${amt}`
                          : `${loc(language, 'મળ્યા (આપવાના)', 'मिले (देना है)', 'You Got')}: ${amt}`,
                      message: `${resolvedName} · ${amt}`,
                      amount: formData.amountInRupees,
                      customerName: resolvedName,
                      customerPhone: resolvedPhone,
                    });
                    duesHook.refreshDues();
                    customersHook.refreshCustomers();
                    navigate('/dues');
                  }}
                />
              }
            />
            <Route
              path="/invoices/new"
              element={
                <CreateInvoiceModal
                  isOpen={true}
                  onClose={() => navigate('/invoices')}
                  parties={customersHook.customers}
                  userId={currentUser.id}
                  language={language}
                  invoicePrefix={currentUser.isPro ? currentUser.invoicePrefix : undefined}
                  onSubmit={invData => {
                    const today = new Date().toISOString().split('T')[0];
                    db.saveInvoice({
                      ...invData,
                      id: `inv_${Date.now()}`,
                      createdAt: today,
                    });
                    duesHook.refreshDues();
                    customersHook.refreshCustomers();
                    navigate('/invoices');
                  }}
                />
              }
            />
            <Route
              path="/scan"
              element={
                <QrScannerModal
                  isOpen={true}
                  onClose={() => navigate(-1)}
                  onScanSuccess={result => {
                    setScannedValidationResult(result);
                    navigate('/check-payment');
                  }}
                  language={language}
                />
              }
            />
            <Route
              path="/accounts"
              element={
                <AccountSwitcherModal
                  isOpen={true}
                  currentUser={currentUser}
                  accounts={auth.accounts}
                  language={language}
                  onSwitch={acc => {
                    auth.switchAccount(acc);
                    duesHook.refreshDues();
                    customersHook.refreshCustomers();
                    navigate('/dues');
                  }}
                  onAddAccount={(email, name, business) => {
                    auth.loginWithGoogle(email, name, business);
                    navigate('/dues');
                  }}
                  onLoginWithOAuth={auth.signInWithGoogleOAuth}
                  onRemoveAccount={auth.removeAccount}
                  onSignOut={() => {
                    auth.signOut();
                    navigate('/');
                  }}
                  onClose={() => navigate(-1)}
                />
              }
            />
            <Route
              path="/pro"
              element={
                <ProPlanModal
                  isOpen={true}
                  onClose={() => navigate(-1)}
                  currentUser={currentUser}
                  language={language}
                  isSyncing={auth.isSyncing}
                  syncState={auth.syncState}
                  isCloudSyncEnabled={auth.isCloudSyncEnabled}
                  onToggleCloudSync={auth.toggleCloudSync}
                  onActivatePro={async code => {
                    const res = await auth.activateProPlan(code);
                    if (res.success) {
                      duesHook.refreshDues();
                      customersHook.refreshCustomers();
                      paymentsHook.refreshPayments();
                    }
                    return res;
                  }}
                  onTogglePro={async () => {
                    await auth.toggleProPlan();
                    duesHook.refreshDues();
                    customersHook.refreshCustomers();
                    paymentsHook.refreshPayments();
                  }}
                  onTriggerSync={async () => {
                    await auth.triggerCloudSync();
                    duesHook.refreshDues();
                    customersHook.refreshCustomers();
                    paymentsHook.refreshPayments();
                  }}
                />
              }
            />

            {/* Fallback unknown route */}
            <Route path="*" element={<Navigate to="/dues" replace />} />
          </Routes>
        </main>
      </div>

      {/* Authentic Khatabook Android 5-Slot Bottom Footer (< 1024px) */}
      <MobileDock
        activeTab={activeTab}
        onTabChange={handleTabChange}
        language={language}
        onOpenQrScanner={() => setIsQrScannerOpen(true)}
        unreadNotificationCount={unreadNotificationCount}
        onOpenNotifications={() => setIsNotificationsOpen(true)}
        onOpenBusinessCard={() => setIsBusinessCardOpen(true)}
      />

      {/* --- Modals & Overlays --- */}

      {/* 1. Live Web QR Scanner Modal with instant test fallback */}
      <QrScannerModal
        isOpen={isQrScannerOpen}
        onClose={() => setIsQrScannerOpen(false)}
        onScanSuccess={result => {
          setIsQrScannerOpen(false);
          setScannedValidationResult(result);
        }}
        language={language}
      />

      {/* 2. Scanned UPI Payment Verification Modal */}
      <PaymentVerificationModal
        isOpen={Boolean(scannedValidationResult)}
        onClose={() => setScannedValidationResult(null)}
        validationResult={scannedValidationResult}
        customers={customersHook.customers}
        dues={duesHook.allDues}
        onConfirmSettlement={handleConfirmSettlement}
        language={language}
      />

      {/* 3. Generated UPI QR Display Modal */}
      <QrCodeModal
        isOpen={Boolean(selectedDueForQr)}
        onClose={() => setSelectedDueForQr(null)}
        due={selectedDueForQr}
        merchant={currentUser}
        language={language}
      />

      {/* 4. Google Account Switcher Modal */}
      <AccountSwitcherModal
        isOpen={isAccountSwitcherOpen}
        currentUser={currentUser}
        accounts={auth.accounts}
        language={language}
        onSwitch={acc => {
          auth.switchAccount(acc);
          setIsAccountSwitcherOpen(false);
          duesHook.refreshDues();
          customersHook.refreshCustomers();
        }}
        onAddAccount={(email, name, business) => {
          auth.loginWithGoogle(email, name, business);
          setIsAccountSwitcherOpen(false);
        }}
        onUpdateProfile={updated => {
          auth.updateCurrentUserProfile(updated);
        }}
        onLoginWithOAuth={auth.signInWithGoogleOAuth}
        onRemoveAccount={auth.removeAccount}
        onSignOut={() => {
          auth.signOut();
          setIsAccountSwitcherOpen(false);
        }}
        onClose={() => setIsAccountSwitcherOpen(false)}
      />

      {/* 5. Customer Detail Modal */}
      {selectedCustomerForDetail && (
        <CustomerDetailModal
          customer={selectedCustomerForDetail}
          dues={duesHook.allDues.filter(d => d.customerId === selectedCustomerForDetail.id)}
          balance={customersHook.customerBalances.get(selectedCustomerForDetail.id) || 0}
          merchant={currentUser}
          matchedProfile={matchedProfilesMap.get(
            normalizePhoneLast10(selectedCustomerForDetail.whatsappNumber)
          )}
          language={language}
          onClose={() => setSelectedCustomerForDetail(null)}
          onAddDue={formData => {
            const createdDue = duesHook.addDue(formData);
            markCollectionDueNotifiedToday(currentUserId, createdDue.id, todayIso);
            duesHook.refreshDues();
            customersHook.refreshCustomers();
            const amt = `₹${formData.amountInRupees.toLocaleString('en-IN')}`;
            const dir =
              formData.transactionType === 'GIVE'
                ? loc(language, 'આપ્યા (લેવાના)', 'दिए (लेना है)', 'You Gave')
                : loc(language, 'મળ્યા (આપવાના)', 'मिले (देना है)', 'You Got');
            pushKhataNotification({
              type: 'entry_added',
              entryDirection: formData.transactionType,
              title: `${dir}: ${amt}`,
              message: `${formatPartyName(selectedCustomerForDetail.name, language)} · ${amt}`,
              amount: formData.amountInRupees,
              customerName: selectedCustomerForDetail.name,
              customerPhone: selectedCustomerForDetail.whatsappNumber,
            });
          }}
          onUpdateDue={updated => {
            duesHook.updateDue(updated);
            duesHook.refreshDues();
            customersHook.refreshCustomers();
          }}
          onMarkPaid={dueId => {
            const target = duesHook.allDues.find(d => d.id === dueId);
            duesHook.markDueAsPaid(dueId);
            if (target) {
              const amt = `₹${target.amountInRupees.toLocaleString('en-IN')}`;
              pushKhataNotification({
                type: 'payment_received',
                title: loc(language, `ચુકવણી મળી: ${amt}`, `भुगतान प्राप्त: ${amt}`, `Payment Received: ${amt}`),
                message: `${formatPartyName(selectedCustomerForDetail.name, language)} · ${amt}`,
                amount: target.amountInRupees,
                customerName: selectedCustomerForDetail.name,
                customerPhone: selectedCustomerForDetail.whatsappNumber,
              });
            }
          }}
          onSettleBalance={(party, amount) => {
            const settled = duesHook.settleCustomerBalance(
              party.id,
              party.name,
              party.whatsappNumber,
              amount
            );
            if (settled > 0) {
              const amt = `₹${settled.toLocaleString('en-IN')}`;
              pushKhataNotification({
                type: 'payment_received',
                title: loc(language, `સંપૂર્ણ હિસાબ ચુકતે: ${amt}`, `पूरा हिसाब चुकता: ${amt}`, `Full Balance Settled: ${amt}`),
                message: `${formatPartyName(party.name, language)} · ${amt}`,
                amount: settled,
                customerName: party.name,
                customerPhone: party.whatsappNumber,
              });
            }
          }}
          onOpenQr={due => setSelectedDueForQr(due)}
          onUpdateCustomer={updated => {
            customersHook.updateCustomer(updated);
            setSelectedCustomerForDetail(updated);
          }}
          onDeleteCustomer={id => {
            customersHook.deleteCustomer(id);
            setSelectedCustomerForDetail(null);
          }}
          onDeleteDue={dueId => {
            duesHook.deleteDue(dueId);
          }}
        />
      )}

      {/* 6. Add Customer Dialog (Manual Entry / Prefilled from Khatabook Contact Search) */}
      {isAddCustomerOpen && (
        <AddCustomerDialog
          language={language}
          initialName={manualAddPrefill.name}
          initialPhone={manualAddPrefill.phone}
          initialPartyType={partyBookType === 'SUPPLIER' ? 'SUPPLIER' : 'CUSTOMER'}
          onAdd={(name, phone, notes, partyType) => {
            const created = customersHook.addCustomer(
              name,
              phone,
              notes,
              partyType || (partyBookType === 'SUPPLIER' ? 'SUPPLIER' : 'CUSTOMER')
            );
            setIsAddCustomerOpen(false);
            setManualAddPrefill({});
            setSelectedCustomerForDetail(created);
            pushKhataNotification({
              type: 'party_added',
              title:
                created.partyType === 'SUPPLIER'
                  ? loc(language, 'નવા વેપારી ઉમેરાયા', 'नए सप्लायर जोड़े गए', 'New Supplier Added')
                  : loc(language, 'નવા ગ્રાહક ઉમેરાયા', 'नई पार्टी जोड़ी गई', 'New Party Added'),
              message: `${created.name} (${created.whatsappNumber})`,
              customerName: created.name,
              customerPhone: created.whatsappNumber,
            });
          }}
          onOpenContactImport={() => setIsContactImportOpen(true)}
          onClose={() => {
            setIsAddCustomerOpen(false);
            setManualAddPrefill({});
          }}
        />
      )}

      {/* 6a. Khatabook Full-Screen Default Phone Contacts & 1-Tap Add Directory */}
      <ContactImportModal
        isOpen={isContactImportOpen}
        onClose={() => {
          setIsContactImportOpen(false);
          setContactModalIframeBlocked(false);
        }}
        userId={currentUser.id}
        existingCustomers={customersHook.customers}
        initialIframeBlocked={contactModalIframeBlocked}
        language={language}
        onAddCustomer={(name, phone, notes) => {
          const created = customersHook.addCustomer(name, phone, notes || '');
          customersHook.refreshCustomers();
          pushKhataNotification({
            type: 'party_added',
            title: loc(language, 'ફોન કોન્ટેક્ટ ઉમેરાયું', 'फ़ोन कॉन्टैक्ट जोड़ा गया', 'Contact Added to Khata'),
            message: `${created.name} (${created.whatsappNumber})`,
            customerName: created.name,
            customerPhone: created.whatsappNumber,
          });
          return created;
        }}
        onOpenCustomerDetail={customer => setSelectedCustomerForDetail(customer)}
        onOpenManualAdd={prefill => {
          setManualAddPrefill(prefill || {});
          setIsAddCustomerOpen(true);
        }}
      />

      {/* 6b. Add Due / Transaction Modal (triggered from Contextual FAB) */}
      {isAddDueOpen && (
        <AddDueModal
          isOpen={isAddDueOpen}
          onClose={() => setIsAddDueOpen(false)}
          customers={customersHook.customers}
          language={language}
          onSubmit={formData => {
            const createdDue = duesHook.addDue(formData);
            markCollectionDueNotifiedToday(currentUserId, createdDue.id, todayIso);
            setIsAddDueOpen(false);
            duesHook.refreshDues();
            customersHook.refreshCustomers();
            const party = customersHook.customers.find(c => c.id === formData.customerId);
            const resolvedName = party?.name || formData.customerName || createdDue.customerName || 'Party';
            const resolvedPhone = party?.whatsappNumber || formData.customerPhone;
            const amt = `₹${formData.amountInRupees.toLocaleString('en-IN')}`;
            pushKhataNotification({
              type: 'entry_added',
              entryDirection: formData.transactionType,
              title:
                formData.transactionType === 'GIVE'
                  ? `${loc(language, 'આપ્યા (લેવાના)', 'दिए (लेना है)', 'You Gave')}: ${amt}`
                  : `${loc(language, 'મળ્યા (આપવાના)', 'मिले (देना है)', 'You Got')}: ${amt}`,
              message: `${resolvedName} · ${amt}`,
              amount: formData.amountInRupees,
              customerName: resolvedName,
              customerPhone: resolvedPhone,
            });
          }}
        />
      )}

      {/* 6c. Create ERP Invoice Modal (triggered from Contextual FAB) */}
      {isCreateInvoiceOpen && (
        <CreateInvoiceModal
          isOpen={isCreateInvoiceOpen}
          onClose={() => setIsCreateInvoiceOpen(false)}
          parties={customersHook.customers}
          userId={currentUser.id}
          language={language}
          invoicePrefix={currentUser.isPro ? currentUser.invoicePrefix : undefined}
          onSubmit={invData => {
            const today = new Date().toISOString().split('T')[0];
            const newInvoice = {
              ...invData,
              id: `inv_${Date.now()}`,
              createdAt: today,
            };
            db.saveInvoice(newInvoice);
            setIsCreateInvoiceOpen(false);
            duesHook.refreshDues();
            customersHook.refreshCustomers();
          }}
        />
      )}

      {/* 7. Security App PIN Lock Overlay */}
      {auth.isAppLocked && auth.securityPin && (
        <SecurityLockScreen
          currentUser={currentUser}
          savedPin={auth.securityPin}
          language={language}
          onUnlock={auth.unlockApp}
          onBypassWithGoogle={auth.signInWithGoogleOAuth}
        />
      )}

      {/* 8. Business Pro Plan & Activation Code Modal */}
      <ProPlanModal
        isOpen={isProModalOpen}
        onClose={() => setIsProModalOpen(false)}
        currentUser={currentUser}
        language={language}
        isSyncing={auth.isSyncing}
        syncState={auth.syncState}
        isCloudSyncEnabled={auth.isCloudSyncEnabled}
        onToggleCloudSync={auth.toggleCloudSync}
        onActivatePro={async (code) => {
          const res = await auth.activateProPlan(code);
          if (res.success) {
            duesHook.refreshDues();
            customersHook.refreshCustomers();
            paymentsHook.refreshPayments();
          }
          return res;
        }}
        onTogglePro={async () => {
          await auth.toggleProPlan();
          duesHook.refreshDues();
          customersHook.refreshCustomers();
          paymentsHook.refreshPayments();
        }}
        onTriggerSync={async () => {
          await auth.triggerCloudSync();
          duesHook.refreshDues();
          customersHook.refreshCustomers();
          paymentsHook.refreshPayments();
        }}
      />

      {/* 9. Interactive First-Time App Tour & Feature Walkthrough */}
      <FeatureTourModal
        isOpen={isTourOpen}
        language={language}
        onClose={() => setIsTourOpen(false)}
        onNavigateTab={(route) => navigate(route)}
      />

      {/* 10. Command Palette Quick Launcher (Ctrl+K) */}
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        language={language}
        customers={customersHook.customers}
        onNavigateTab={handleTabChange}
        onOpenQrScanner={() => setIsQrScannerOpen(true)}
        onOpenAddCustomer={() => handleOpenPhoneContactsFlow(false)}
        onSelectCustomer={customer => setSelectedCustomerForDetail(customer)}
        onToggleCloudSync={auth.toggleCloudSync}
        onLockApp={auth.lockApp}
      />

      {/* 11. Khatabook Notification & Payment Reminder Center */}
      <NotificationCenterModal
        isOpen={isNotificationsOpen}
        onClose={() => setIsNotificationsOpen(false)}
        language={language}
        notifications={notifications}
        todayDues={todayDues}
        settings={notifSettings}
        onRequestBrowserPermission={async () => {
          const perm = await requestBrowserNotificationPermission();
          const next = { ...notifSettings, browserEnabled: perm === 'granted' };
          setNotifSettings(next);
          saveNotificationSettings(currentUser.id, next);
          if (perm === 'granted') {
            pushKhataNotification({
              type: 'system',
              title: loc(
                language,
                'નોટિફિકેશન ચાલુ થઈ ગયા!',
                'नोटिफिकेशन चालू हो गए!',
                'Notifications Enabled!'
              ),
              message: loc(
                language,
                'હવે તમને કલેક્શન તારીખ અને ચુકવણીના લાઇવ એલર્ટ મળશે.',
                'अब आपको कलेक्शन तारीख और भुगतान के लाइव अलर्ट मिलेंगे।',
                'You will now receive live Khatabook alerts on scheduled collection dates.'
              ),
              broadcastToOthers: false,
            });
          }
        }}
        onToggleSound={() => {
          const next = { ...notifSettings, soundEnabled: !notifSettings.soundEnabled };
          setNotifSettings(next);
          saveNotificationSettings(currentUser.id, next);
          if (next.soundEnabled) playNotificationChime();
        }}
        onMarkAllRead={() => {
          setNotifications(prev => {
            const next = prev.map(n => ({ ...n, read: true }));
            saveNotifications(currentUser.id, next);
            return next;
          });
          markAllRemoteNotificationsRead(auth.currentUser?.phoneNumber).catch(() => {});
        }}
        onClearAll={() => {
          setNotifications([]);
          saveNotifications(currentUser.id, []);
        }}
        onSendTestNotification={() => {
          pushKhataNotification({
            type: todayDues.length > 0 ? 'due_today' : 'system',
            title: loc(
              language,
              'ઉઘરાણી ખાતાબુક એલર્ટ',
              'उघराणी खाताबुक अलर्ट',
              'Ughrani Khatabook Alert'
            ),
            message: loc(
              language,
              `આજની કલેક્શન તારીખના ${todayDues.length} રિમાઇન્ડર છે. અવાજ અને નોટિફિકેશન ચાલુ છે.`,
              `आज की कलेक्शन तारीख के ${todayDues.length} रिमाइंडर हैं। आवाज़ और नोटिफिकेशन चालू हैं।`,
              `${todayDues.length} collection reminder(s) scheduled for today. Alert sound is active.`
            ),
            broadcastToOthers: false,
          });
        }}
        onRemindDueWhatsApp={due => {
          const cleanPhone = due.customerPhone.replace(/[^0-9]/g, '');
          const partyName = formatPartyName(due.customerName, language);
          const msg =
            language === 'gu'
              ? `નમસ્તે ${partyName}, ઉઘરાણી ખાતાબુક યાદી: આપના ₹${due.amountInRupees.toLocaleString('en-IN')} બાકી છે. કૃપા કરીને સમયસર ચુકવણી કરશોજી.`
              : language === 'hi'
              ? `नमस्ते ${partyName}, उघराणी खाताबुक रिमाइंडर: आपका ₹${due.amountInRupees.toLocaleString('en-IN')} बकाया है। कृपया समय पर भुगतान करें।`
              : `Hello ${partyName}, reminder from Ughrani Khata: ₹${due.amountInRupees.toLocaleString('en-IN')} is pending. Please settle soon.`;
          window.open(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`, '_blank');
          pushKhataNotification({
            type: 'reminder_sent',
            title: loc(language, 'WhatsApp રિમાઇન્ડર મોકલાયું', 'WhatsApp रिमाइंडर भेजा गया', 'WhatsApp Reminder Sent'),
            message: `${partyName} · ₹${due.amountInRupees.toLocaleString('en-IN')}`,
            customerName: due.customerName,
            customerPhone: due.customerPhone,
            amount: due.amountInRupees,
          });
        }}
        onMarkDuePaid={dueId => {
          const target = duesHook.allDues.find(d => d.id === dueId);
          duesHook.markDueAsPaid(dueId);
          duesHook.refreshDues();
          customersHook.refreshCustomers();
          if (target) {
            pushKhataNotification({
              type: 'payment_received',
              title: loc(
                language,
                `ચુકવણી મળી: ₹${target.amountInRupees.toLocaleString('en-IN')}`,
                `भुगतान प्राप्त: ₹${target.amountInRupees.toLocaleString('en-IN')}`,
                `Payment Received: ₹${target.amountInRupees.toLocaleString('en-IN')}`
              ),
              message: `${formatPartyName(target.customerName, language)}`,
              customerName: target.customerName,
              customerPhone: target.customerPhone,
              amount: target.amountInRupees,
            });
          }
        }}
      />

      {/* 12. Live Heads-Up Khatabook Notification Toast Banner */}
      <NotificationToast
        toast={activeNotifToast}
        onDismiss={() => setActiveNotifToast(null)}
        onClick={() => setIsNotificationsOpen(true)}
      />

      {/* 13. Khatabook Digital Business Visiting Card Modal */}
      <BusinessCardModal
        isOpen={isBusinessCardOpen}
        merchant={currentUser}
        language={language}
        onClose={() => setIsBusinessCardOpen(false)}
      />
    </div>
  );
}

export default App;
