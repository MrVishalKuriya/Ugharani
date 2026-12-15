import React, { useState, useEffect } from 'react';
import { Routes, Route, useNavigate, useLocation, Navigate, useParams } from 'react-router-dom';
import { useAuth, AccountSwitcherModal, GoogleSignInCard } from './features/auth';
import { useCustomers, CustomerCard, CustomerDetailModal, AddCustomerDialog, ContactImportModal } from './features/customers';
import { useDues, DuesLedger, AddDueModal } from './features/dues';
import { usePayments, CheckPaymentHub, PaymentVerificationModal } from './features/payments';
import { QrScannerModal, ScanPaymentFab } from './features/qr-scanner';
import { KhatabookSummaryCards, BillingReport } from './features/billing';
import { InvoiceList, CreateInvoiceModal } from './features/invoices';
import { SettingsScreen } from './features/settings';
import { CashbookScreen } from './features/cashbook';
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
  ContextualActionFab,
  AnimatedTabs,
} from './shared/components';
import { CustomerEntity, DueEntity, UpiValidationResult, UserAccount } from './shared/types';
import { UserPlus, Search, Users, Contact } from 'lucide-react';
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
  getPhoneCompareKey,
  isNativeContactPickerSupported,
  loadCachedPhonebook,
  mergeIntoCachedPhonebook,
  pickNativePhoneContacts,
  setContactsPermissionFlag,
} from './shared/utils/contactImporter';
import { LandingPage } from './features/landing';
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

  // Global Ctrl+K / Cmd+K listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Customer search & Khatabook balance filter state for Parties tab
  const [customerSearch, setCustomerSearch] = useState('');
  const [partyFilter, setPartyFilter] = useState<'all' | 'get' | 'give' | 'settled'>('all');

  // Feature hooks keyed by active user (must be unconditional to satisfy React Rules of Hooks)
  const currentUserId = auth.currentUser?.id || '';
  const duesHook = useDues(currentUserId);
  const customersHook = useCustomers(currentUserId, duesHook.allDues);
  const paymentsHook = usePayments(currentUserId);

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

  // 1. If not authenticated: show LandingPage ONLY ONCE on first visit (cookie saved), then show Sign-In directly
  if (!auth.currentUser) {
    const shouldShowLandingOnce = !hasVisitedLanding || isExplicitLandingRoute;

    if (!shouldShowLandingOnce) {
      return (
        <div className="relative min-h-screen text-slate-900 font-sans select-none">
          <ShaderBackdrop interactive={true} />
          <div className="relative z-10">
            <GoogleSignInCard
              onLoginWithCredential={auth.loginWithGoogleCredential}
              onLoginWithOAuth={auth.signInWithGoogleOAuth}
              onLogin={(email, name) => auth.loginWithGoogle(email, name)}
              savedAccounts={auth.accounts}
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

        {/* Google Sign-In Modal Overlay */}
        {(isLoginModalOpen || Boolean(auth.authError)) && (
          <div className="fixed inset-0 z-50 overflow-y-auto">
            <GoogleSignInCard
              onLoginWithCredential={auth.loginWithGoogleCredential}
              onLoginWithOAuth={auth.signInWithGoogleOAuth}
              onLogin={(email, name) => auth.loginWithGoogle(email, name)}
              savedAccounts={auth.accounts}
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
    else if (tab === 'settings') navigate('/settings');
  };

  // Filtered & Khatabook-sorted customers (supports original & translated Gujarati/Hindi names + balance filter)
  const filteredCustomers = customersHook.customers
    .filter(c => {
      if (!c) return false;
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
    const newProfile: UserAccount = { ...currentUser, ...updated };
    const allUsers = db.getUsers().map(u => (u.id === currentUser.id ? newProfile : u));
    db.saveUsers(allUsers);
    db.setCurrentUser(newProfile);
    window.location.reload();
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
      />

      {/* 3. Main Viewport Area (relative z-10 above ShaderBackdrop; offset for fixed DesktopSidebar on lg displays) */}
      <div className={`relative z-10 flex-1 flex flex-col min-w-0 min-h-screen transition-all duration-300 ${isSidebarCollapsed ? 'lg:pl-20' : 'lg:pl-64'}`}>
        {/* Top Navbar Header */}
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
        />

        {/* Content Area connected to Real Routes */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-3 sm:py-6 pb-24 lg:pb-8">
          <Routes>
            {/* Default Route redirects directly to Dues once authenticated */}
            <Route path="/" element={<Navigate to="/dues" replace />} />

            {/* Tab 1: Dues (હિસાબ) */}
            <Route
              path="/dues"
              element={
                <div className="space-y-4">
                  <KhatabookSummaryCards
                    youWillGet={duesHook.totals.youWillGet}
                    youWillGive={duesHook.totals.youWillGive}
                    language={language}
                    onViewDues={type => duesHook.setFilter(type)}
                    onOpenReports={() => navigate('/billing')}
                  />

                  <div id="tour-dues-ledger">
                    <DuesLedger
                      userId={currentUser.id}
                      customers={customersHook.customers}
                      onShowQr={due => setSelectedDueForQr(due)}
                      language={language}
                      externalFilter={duesHook.filter}
                      onFilterChange={nextFilter => duesHook.setFilter(nextFilter)}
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
                />
              }
            />

            {/* Tab 3: Customers (ગ્રાહકો / પાર્ટી — Khatabook Party Ledger) */}
            <Route
              path="/customers"
              element={
                <div id="tour-customers-section" className="space-y-3.5">
                  <KhatabookSummaryCards
                    youWillGet={duesHook.totals.youWillGet}
                    youWillGive={duesHook.totals.youWillGive}
                    language={language}
                    onViewDues={type => setPartyFilter(type === 'give' ? 'get' : 'give')}
                    onOpenReports={() => navigate('/billing')}
                  />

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
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5">
                      {filteredCustomers.map(customer => {
                        const balance = customersHook.customerBalances.get(customer.id) || 0;
                        return (
                          <CustomerCard
                            key={customer.id}
                            customer={customer}
                            balance={balance}
                            language={language}
                            onClick={() => setSelectedCustomerForDetail(customer)}
                          />
                        );
                      })}
                    </div>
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

            {/* Fallback unknown route */}
            <Route path="*" element={<Navigate to="/dues" replace />} />
          </Routes>
        </main>
      </div>

      {/* Floating Contextual Add Action Button on Mobile/Android screens (above the thumb dock) */}
      {!isExplicitLandingRoute && (
        <div className="lg:hidden">
          <ContextualActionFab
            activeTab={activeTab}
            language={language}
            onAddCustomer={() => handleOpenPhoneContactsFlow(false)}
            onAddDue={() => setIsAddDueOpen(true)}
            onAddInvoice={() => setIsCreateInvoiceOpen(true)}
            onVerifyPayment={() => setIsQrScannerOpen(true)}
          />
        </div>
      )}

      {/* ReactBits MobileDock Navigation on Mobile/Android screens (< 1024px) with Center Scan QR Hero */}
      <MobileDock
        activeTab={activeTab}
        onTabChange={handleTabChange}
        language={language}
        onOpenQrScanner={() => setIsQrScannerOpen(true)}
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
          language={language}
          onClose={() => setSelectedCustomerForDetail(null)}
          onAddDue={formData => {
            duesHook.addDue(formData);
            duesHook.refreshDues();
            customersHook.refreshCustomers();
          }}
          onUpdateDue={updated => {
            duesHook.updateDue(updated);
            duesHook.refreshDues();
            customersHook.refreshCustomers();
          }}
          onMarkPaid={dueId => {
            duesHook.markDueAsPaid(dueId);
            duesHook.refreshDues();
            customersHook.refreshCustomers();
          }}
          onOpenQr={due => setSelectedDueForQr(due)}
          onUpdateCustomer={updated => {
            customersHook.updateCustomer(updated);
            setSelectedCustomerForDetail(updated);
            duesHook.refreshDues();
          }}
          onDeleteCustomer={id => {
            customersHook.deleteCustomer(id);
            setSelectedCustomerForDetail(null);
            duesHook.refreshDues();
          }}
          onDeleteDue={dueId => {
            duesHook.deleteDue(dueId);
            duesHook.refreshDues();
            customersHook.refreshCustomers();
          }}
        />
      )}

      {/* 6. Add Customer Dialog (Manual Entry / Prefilled from Khatabook Contact Search) */}
      {isAddCustomerOpen && (
        <AddCustomerDialog
          language={language}
          initialName={manualAddPrefill.name}
          initialPhone={manualAddPrefill.phone}
          onAdd={(name, phone, notes) => {
            const created = customersHook.addCustomer(name, phone, notes);
            setIsAddCustomerOpen(false);
            setManualAddPrefill({});
            customersHook.refreshCustomers();
            setSelectedCustomerForDetail(created);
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
            duesHook.addDue(formData);
            setIsAddDueOpen(false);
            duesHook.refreshDues();
            customersHook.refreshCustomers();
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
        onOpenAddCustomer={() => setIsContactImportOpen(true)}
        onSelectCustomer={customer => setSelectedCustomerForDetail(customer)}
        onToggleCloudSync={auth.toggleCloudSync}
        onLockApp={auth.lockApp}
      />
    </div>
  );
}

export default App;
