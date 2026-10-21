import React, { useState } from 'react';
import { useAuth, AccountSwitcherModal } from './features/auth';
import { useCustomers, CustomerCard, CustomerDetailModal, AddCustomerDialog } from './features/customers';
import { useDues, DuesLedger, DueItemCard } from './features/dues';
import { usePayments, CheckPaymentHub, PaymentVerificationModal } from './features/payments';
import { QrScannerModal, ScanPaymentFab } from './features/qr-scanner';
import { KhatabookSummaryCards, BillingReport } from './features/billing';
import { SettingsScreen } from './features/settings';
import { TopNavbar, BottomTabBar, MainTabType, QrCodeModal } from './shared/components';
import { CustomerEntity, DueEntity, UpiValidationResult, UserAccount } from './shared/types';
import { UserPlus, Search, Users, AlertCircle } from 'lucide-react';
import { db } from './shared/lib/db/indexedDb';

export function App() {
  const auth = useAuth();
  const [language, setLanguage] = useState<'gu' | 'hi' | 'en'>('gu');
  const [activeTab, setActiveTab] = useState<MainTabType>('dues');

  // Customer search state for customers tab
  const [customerSearch, setCustomerSearch] = useState('');

  // Modals state
  const [isAccountSwitcherOpen, setIsAccountSwitcherOpen] = useState(false);
  const [isQrScannerOpen, setIsQrScannerOpen] = useState(false);
  const [scannedValidationResult, setScannedValidationResult] = useState<UpiValidationResult | null>(null);
  const [selectedDueForQr, setSelectedDueForQr] = useState<DueEntity | null>(null);
  const [selectedCustomerForDetail, setSelectedCustomerForDetail] = useState<CustomerEntity | null>(null);
  const [isAddCustomerOpen, setIsAddCustomerOpen] = useState(false);

  // Fallback currentUser if none
  const currentUser: UserAccount = auth.currentUser || {
    id: 'usr_guest',
    email: 'merchant@google.com',
    displayName: 'વિશાલ પટેલ (Vishal Patel)',
    photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
    authProvider: 'GOOGLE',
    businessName: 'પટેલ ટેક્સટાઇલ & કલેક્શન સુરત',
    upiId: 'vishal.patel@okaxis',
    upiVpa: 'vishal.patel@okaxis',
  };

  // Feature hooks
  const duesHook = useDues(currentUser.id);
  const customersHook = useCustomers(currentUser.id, duesHook.allDues);
  const paymentsHook = usePayments(currentUser.id);

  // Filtered customers
  const filteredCustomers = customersHook.customers.filter(c =>
    c.name.toLowerCase().includes(customerSearch.toLowerCase()) ||
    c.whatsappNumber.includes(customerSearch) ||
    c.notes.toLowerCase().includes(customerSearch.toLowerCase())
  );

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
    // 1. If dueId provided, mark that due as paid
    if (data.dueId) {
      duesHook.markDueAsPaid(data.dueId, data.utr);
    } else {
      // Record payment receipt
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
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans pb-24 select-none">
      {/* Top Google Header */}
      <TopNavbar
        currentUser={currentUser}
        language={language}
        onLanguageChange={setLanguage}
        onOpenAccountSwitcher={() => setIsAccountSwitcherOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-4 sm:py-6">
        {/* Tab 1: Dues (હિસાબ) */}
        {activeTab === 'dues' && (
          <div className="space-y-5">
            {/* Google Keep Minimalist Summary Cards */}
            <KhatabookSummaryCards
              youWillGet={duesHook.totals.youWillGet}
              youWillGive={duesHook.totals.youWillGive}
              language={language}
              onViewDues={type => duesHook.setFilter(type)}
            />

            {/* Dues Ledger */}
            <DuesLedger
              userId={currentUser.id}
              customers={customersHook.customers}
              onShowQr={due => setSelectedDueForQr(due)}
              language={language}
            />
          </div>
        )}

        {/* Tab 2: Customers (ગ્રાહકો / પાર્ટી) */}
        {activeTab === 'customers' && (
          <div className="space-y-4">
            <KhatabookSummaryCards
              youWillGet={duesHook.totals.youWillGet}
              youWillGive={duesHook.totals.youWillGive}
              language={language}
              onViewDues={() => setActiveTab('dues')}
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
                      : 'Search party name or mobile number...'
                  }
                  value={customerSearch}
                  onChange={e => setCustomerSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
                />
              </div>

              <button
                onClick={() => setIsAddCustomerOpen(true)}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl text-sm font-semibold shadow-md hover:shadow-lg transition-all"
              >
                <UserPlus className="w-4 h-4" />
                <span>{language === 'gu' ? 'નવા ગ્રાહક ઉમેરો' : 'Add Party'}</span>
              </button>
            </div>

            {/* Customers list */}
            {filteredCustomers.length === 0 ? (
              <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center shadow-sm">
                <Users className="w-12 h-12 text-slate-300 mx-auto mb-2" />
                <h4 className="font-bold text-slate-800 text-sm">કોઈ ગ્રાહક મળ્યા નથી</h4>
                <p className="text-xs text-slate-500 mt-1 mb-4">
                  ખાતાવહીમાં ગ્રાહક ઉમેરવા ઉપરના બટન પર ક્લિક કરો.
                </p>
                <button
                  onClick={() => setIsAddCustomerOpen(true)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-semibold"
                >
                  + નવો ગ્રાહક ઉમેરો
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {filteredCustomers.map(cust => (
                  <CustomerCard
                    key={cust.id}
                    customer={cust}
                    balance={customersHook.customerBalances.get(cust.id) || 0}
                    onClick={() => setSelectedCustomerForDetail(cust)}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Check Payment Hub (ચકાસણી કેન્દ્ર) */}
        {activeTab === 'check_payment' && (
          <CheckPaymentHub
            userId={currentUser.id}
            customers={customersHook.customers}
            onOpenScanner={() => setIsQrScannerOpen(true)}
            language={language}
          />
        )}

        {/* Tab 4: Billing & Reports (અહેવાલ) */}
        {activeTab === 'billing' && (
          <BillingReport
            dues={duesHook.allDues}
            payments={paymentsHook.payments}
            customers={customersHook.customers}
            language={language}
          />
        )}

        {/* Tab 5: Settings (સેટિંગ્સ) */}
        {activeTab === 'settings' && (
          <SettingsScreen
            currentUser={currentUser}
            language={language}
            onLanguageChange={setLanguage}
            onOpenAccountSwitcher={() => setIsAccountSwitcherOpen(true)}
            onUpdateMerchantProfile={handleUpdateMerchantProfile}
          />
        )}
      </main>

      {/* Extended Google Material 3 Floating Action Button (FAB) */}
      <ScanPaymentFab
        onClick={() => setIsQrScannerOpen(true)}
        language={language}
      />

      {/* Bottom Material 3 Navigation Bar */}
      <BottomTabBar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        language={language}
      />

      {/* --- Modals & Overlays --- */}

      {/* 1. Live Web QR Scanner Modal */}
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
        currentUser={currentUser}
        accounts={auth.accounts}
        onSwitch={acc => {
          auth.switchAccount(acc);
          setIsAccountSwitcherOpen(false);
        }}
        onAddAccount={(email, name, business) => {
          auth.loginWithGoogle(email, name, business);
          setIsAccountSwitcherOpen(false);
        }}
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
          onAddDue={type => {
            // Open quick add due for this customer
            duesHook.addDue({
              customerId: selectedCustomerForDetail.id,
              customerName: selectedCustomerForDetail.name,
              customerPhone: selectedCustomerForDetail.whatsappNumber,
              amountInRupees: 1000,
              transactionType: type,
              description: 'નવી એન્ટ્રી',
              dueDate: new Date().toISOString().split('T')[0],
            });
          }}
          onOpenQr={due => setSelectedDueForQr(due)}
        />
      )}

      {/* 6. Add Customer Dialog */}
      {isAddCustomerOpen && (
        <AddCustomerDialog
          onAdd={(name, phone, notes) => {
            customersHook.addCustomer(name, phone, notes);
            setIsAddCustomerOpen(false);
          }}
          onClose={() => setIsAddCustomerOpen(false)}
        />
      )}
    </div>
  );
}

export default App;
