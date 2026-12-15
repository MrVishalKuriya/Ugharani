import React, { useState, useEffect } from 'react';
import { Routes, Route, useNavigate, useLocation, Navigate, useParams } from 'react-router-dom';
import { useAuth, AccountSwitcherModal, GoogleSignInCard } from './features/auth';
import { useCustomers, CustomerCard, CustomerDetailModal, AddCustomerDialog } from './features/customers';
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
} from './shared/components';
import { CustomerEntity, DueEntity, UpiValidationResult, UserAccount } from './shared/types';
import { UserPlus, Search, Users } from 'lucide-react';
import { db } from './shared/lib/db/indexedDb';
import { formatPartyName, formatNotes } from './shared/utils/localeStrings';
import {
  hasSeenLandingPage,
  markLandingPageSeen,
  getSavedLanguageCookie,
  saveLanguageCookie,
  getSavedSidebarCookie,
  saveSidebarCookie,
} from './shared/utils/cookies';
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

  // Customer search state for customers tab
  const [customerSearch, setCustomerSearch] = useState('');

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

  // Filtered customers (supports searching in original name as well as translated Gujarati/Hindi name)
  const filteredCustomers = customersHook.customers.filter(c => {
    if (!c) return false;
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
                <div className="space-y-5">
                  <KhatabookSummaryCards
                    youWillGet={duesHook.totals.youWillGet}
                    youWillGive={duesHook.totals.youWillGive}
                    language={language}
                    onViewDues={type => duesHook.setFilter(type)}
                  />

                  <div id="tour-dues-ledger">
                    <DuesLedger
                      userId={currentUser.id}
                      customers={customersHook.customers}
                      onShowQr={due => setSelectedDueForQr(due)}
                      language={language}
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

            {/* Tab 3: Customers (ગ્રાહકો / પાર્ટી) */}
            <Route
              path="/customers"
              element={
                <div id="tour-customers-section" className="space-y-4">
                  <KhatabookSummaryCards
                    youWillGet={duesHook.totals.youWillGet}
                    youWillGive={duesHook.totals.youWillGive}
                    language={language}
                    onViewDues={() => navigate('/dues')}
                  />

                  {/* Customers header & search */}
                  <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
                    <div className="relative flex-1">
                      <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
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
                        className="w-full pl-10 pr-4 py-2.5 bg-white/90 backdrop-blur-sm border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-xs"
                      />
                    </div>

                    <button
                      onClick={() => setIsAddCustomerOpen(true)}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl text-sm font-semibold shadow-md hover:shadow-lg transition-all"
                    >
                      <UserPlus className="w-4 h-4" />
                      <span>{language === 'gu' ? 'નવા ગ્રાહક ઉમેરો' : language === 'hi' ? 'नई पार्टी जोड़ें' : 'Add Party'}</span>
                    </button>
                  </div>

                  {/* Customers list */}
                  {filteredCustomers.length === 0 ? (
                    <div className="bg-white/85 backdrop-blur-md rounded-3xl border border-slate-200 p-12 text-center shadow-xs">
                      <Users className="w-12 h-12 text-slate-300 mx-auto mb-2" />
                      <h4 className="font-bold text-slate-800 text-sm">
                        {language === 'gu' ? 'કોઈ ગ્રાહક મળ્યા નથી' : language === 'hi' ? 'कोई पार्टी नहीं मिली' : 'No parties found'}
                      </h4>
                      <p className="text-xs text-slate-500 mt-1 mb-4">
                        {language === 'gu'
                          ? 'ખાતાવહીમાં ગ્રાહક ઉમેરવા ઉપરના બટન પર ક્લિક કરો.'
                          : language === 'hi'
                          ? 'बहीखाते में ग्राहक जोड़ने के लिए ऊपर दिए गए बटन पर क्लिक करें।'
                          : 'Click the button below to add your first customer.'}
                      </p>
                      <button
                        onClick={() => setIsAddCustomerOpen(true)}
                        className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-semibold shadow-xs"
                      >
                        + {language === 'gu' ? 'નવો ગ્રાહક ઉમેરો' : language === 'hi' ? 'नई पार्टी जोड़ें' : 'Add Party'}
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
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
            onAddCustomer={() => setIsAddCustomerOpen(true)}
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

      {/* 6. Add Customer Dialog */}
      {isAddCustomerOpen && (
        <AddCustomerDialog
          language={language}
          onAdd={(name, phone, notes) => {
            customersHook.addCustomer(name, phone, notes);
            setIsAddCustomerOpen(false);
            customersHook.refreshCustomers();
          }}
          onClose={() => setIsAddCustomerOpen(false)}
        />
      )}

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
        onOpenAddCustomer={() => setIsAddCustomerOpen(true)}
        onSelectCustomer={customer => setSelectedCustomerForDetail(customer)}
        onToggleCloudSync={auth.toggleCloudSync}
        onLockApp={auth.lockApp}
      />
    </div>
  );
}

export default App;
