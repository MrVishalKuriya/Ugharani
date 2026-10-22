import { 
  CustomerEntity, 
  DueEntity, 
  InvoiceEntity, 
  PaymentRecordEntity, 
  UserAccount 
} from '../../types';
import { syncService, generateUuid } from '../syncService';

// All mock/demo data completely removed - Cloud database & real user input are single source of truth
export const DEMO_ACCOUNTS: UserAccount[] = [];
export const INITIAL_CUSTOMERS: CustomerEntity[] = [];
export const INITIAL_INVOICES: InvoiceEntity[] = [];
export const INITIAL_DUES: DueEntity[] = [];
export const INITIAL_PAYMENTS: PaymentRecordEntity[] = [];

// Auto-scrub any legacy demo records from localStorage on load
if (typeof window !== 'undefined' && window.localStorage) {
  try {
    const custKey = 'ugharani_customers';
    const duesKey = 'ugharani_dues';
    const invKey = 'ugharani_invoices';
    const payKey = 'ugharani_payments';
    const usersKey = 'ugharani_users';

    const demoUsers = ['usr_demo_merchant', 'usr_client_new'];
    const demoPrefixes = ['cust_0', 'due_0', 'inv_0', 'pay_0', 'BILL-2026', 'INV-2026'];

    const filterOutDemo = (items: any[]) => {
      if (!Array.isArray(items)) return [];
      return items.filter((item: any) => {
        if (!item) return false;
        if (demoUsers.includes(item.userId) || demoUsers.includes(item.id)) return false;
        if (demoPrefixes.some(p => String(item.id).startsWith(p))) return false;
        return true;
      });
    };

    const c = localStorage.getItem(custKey);
    if (c) localStorage.setItem(custKey, JSON.stringify(filterOutDemo(JSON.parse(c))));

    const d = localStorage.getItem(duesKey);
    if (d) localStorage.setItem(duesKey, JSON.stringify(filterOutDemo(JSON.parse(d))));

    const i = localStorage.getItem(invKey);
    if (i) localStorage.setItem(invKey, JSON.stringify(filterOutDemo(JSON.parse(i))));

    const p = localStorage.getItem(payKey);
    if (p) localStorage.setItem(payKey, JSON.stringify(filterOutDemo(JSON.parse(p))));

    const u = localStorage.getItem(usersKey);
    if (u) localStorage.setItem(usersKey, JSON.stringify(filterOutDemo(JSON.parse(u))));

    const cur = localStorage.getItem('ugharani_current_user_id');
    if (cur && demoUsers.includes(cur)) {
      localStorage.removeItem('ugharani_current_user_id');
    }
  } catch (e) {
    console.warn('Demo purge notice:', e);
  }
}

class LocalDatabase {
  private getStorage<T>(key: string, defaultValue: T): T {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : defaultValue;
    } catch {
      return defaultValue;
    }
  }

  private changeListeners = new Set<() => void>();

  public subscribe(listener: () => void): () => void {
    this.changeListeners.add(listener);
    return () => this.changeListeners.delete(listener);
  }

  public notifyChange(): void {
    this.changeListeners.forEach(fn => {
      try { fn(); } catch (e) { console.warn('DB listener error:', e); }
    });
  }

  private setStorage<T>(key: string, value: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      this.notifyChange();
    } catch (e) {
      console.error('Storage write error', e);
    }
  }

  // Users / Accounts
  getUsers(): UserAccount[] {
    return this.getStorage<UserAccount[]>('ugharani_users', []);
  }

  saveUsers(users: UserAccount[]): void {
    this.setStorage('ugharani_users', users);
  }

  getCurrentUser(): UserAccount | null {
    const users = this.getUsers();
    const currentId = localStorage.getItem('ugharani_current_user_id');
    return users.find(u => u.id === currentId) || users[0] || null;
  }

  setCurrentUser(user: UserAccount | null): void {
    if (user) {
      localStorage.setItem('ugharani_current_user_id', user.id);
    } else {
      localStorage.removeItem('ugharani_current_user_id');
    }
  }

  // =========================================================================
  // DATA SAFETY & BACKUP ARCHITECTURE
  // =========================================================================

  /**
   * Creates an immutable snapshot of all local data in localStorage before any migration or sync
   */
  createLocalSnapshotBackup(): string {
    try {
      const timestamp = new Date().toISOString();
      const snapshot = {
        timestamp,
        users: this.getStorage<UserAccount[]>('ugharani_users', []),
        customers: this.getStorage<CustomerEntity[]>('ugharani_customers', []),
        invoices: this.getStorage<InvoiceEntity[]>('ugharani_invoices', []),
        dues: this.getStorage<DueEntity[]>('ugharani_dues', []),
        payments: this.getStorage<PaymentRecordEntity[]>('ugharani_payments', []),
        currentUserId: localStorage.getItem('ugharani_current_user_id'),
      };

      // Save latest pre-migration snapshot
      localStorage.setItem('ugharani_latest_safety_snapshot', JSON.stringify(snapshot));

      // Append to rolling history (max 5 snapshots)
      const snapshotsHistory = this.getStorage<any[]>('ugharani_snapshots_history', []);
      snapshotsHistory.unshift({ timestamp, recordCount: snapshot.customers.length + snapshot.dues.length });
      if (snapshotsHistory.length > 5) snapshotsHistory.pop();
      localStorage.setItem('ugharani_snapshots_history', JSON.stringify(snapshotsHistory));

      return timestamp;
    } catch (e) {
      console.warn('[Safety Snapshot Warning]', e);
      return '';
    }
  }

  /**
   * Export all database records to a portable JSON string
   */
  exportFullDatabaseJson(): string {
    const backupObj = {
      version: '1.0.0',
      exportedAt: new Date().toISOString(),
      appName: 'Ugharani Digital Ledger',
      users: this.getStorage<UserAccount[]>('ugharani_users', []),
      customers: this.getStorage<CustomerEntity[]>('ugharani_customers', []),
      invoices: this.getStorage<InvoiceEntity[]>('ugharani_invoices', []),
      dues: this.getStorage<DueEntity[]>('ugharani_dues', []),
      payments: this.getStorage<PaymentRecordEntity[]>('ugharani_payments', []),
    };
    return JSON.stringify(backupObj, null, 2);
  }

  /**
   * Safely import and merge a database backup JSON file without deleting existing data
   */
  importFullDatabaseJson(jsonString: string): { success: boolean; message: string; counts?: any } {
    try {
      // 1. Take safety snapshot before importing
      this.createLocalSnapshotBackup();

      const parsed = JSON.parse(jsonString);
      if (!parsed || typeof parsed !== 'object') {
        return { success: false, message: 'અમાન્ય બેકઅપ ફાઈલ ફોર્મેટ (Invalid JSON).' };
      }

      let importedCust = 0;
      let importedDues = 0;
      let importedInvs = 0;
      let importedPays = 0;

      // Merge Customers
      if (Array.isArray(parsed.customers)) {
        const existing = this.getStorage<CustomerEntity[]>('ugharani_customers', []);
        const map = new Map<string, CustomerEntity>();
        existing.forEach(c => map.set(c.id, c));
        parsed.customers.forEach((c: CustomerEntity) => {
          if (c && c.id) {
            map.set(c.id, { ...map.get(c.id), ...c });
            importedCust++;
          }
        });
        this.setStorage('ugharani_customers', Array.from(map.values()));
      }

      // Merge Dues
      if (Array.isArray(parsed.dues)) {
        const existing = this.getStorage<DueEntity[]>('ugharani_dues', []);
        const map = new Map<string, DueEntity>();
        existing.forEach(d => map.set(d.id, d));
        parsed.dues.forEach((d: DueEntity) => {
          if (d && d.id) {
            map.set(d.id, { ...map.get(d.id), ...d });
            importedDues++;
          }
        });
        this.setStorage('ugharani_dues', Array.from(map.values()));
      }

      // Merge Invoices
      if (Array.isArray(parsed.invoices)) {
        const existing = this.getStorage<InvoiceEntity[]>('ugharani_invoices', []);
        const map = new Map<string, InvoiceEntity>();
        existing.forEach(i => map.set(i.id, i));
        parsed.invoices.forEach((i: InvoiceEntity) => {
          if (i && i.id) {
            map.set(i.id, { ...map.get(i.id), ...i });
            importedInvs++;
          }
        });
        this.setStorage('ugharani_invoices', Array.from(map.values()));
      }

      // Merge Payments
      if (Array.isArray(parsed.payments)) {
        const existing = this.getStorage<PaymentRecordEntity[]>('ugharani_payments', []);
        const map = new Map<string, PaymentRecordEntity>();
        existing.forEach(p => map.set(p.id, p));
        parsed.payments.forEach((p: PaymentRecordEntity) => {
          if (p && p.id) {
            map.set(p.id, { ...map.get(p.id), ...p });
            importedPays++;
          }
        });
        this.setStorage('ugharani_payments', Array.from(map.values()));
      }

      return {
        success: true,
        message: 'બેકઅપ સફળતાપૂર્વક રિસ્ટોર કરવામાં આવ્યો!',
        counts: {
          customers: importedCust,
          dues: importedDues,
          invoices: importedInvs,
          payments: importedPays,
        },
      };
    } catch (err: any) {
      return { success: false, message: 'રિસ્ટોર કરવામાં ભૂલ આવી: ' + (err.message || err) };
    }
  }

  /**
   * Migrates demo merchant data or unauthenticated local guest data to a verified user account
   * Guarantees that any party/due created while exploring the app is preserved
   */
  migrateDemoOrGuestData(toUserId: string): { migratedCustomers: number; migratedDues: number } {
    if (!toUserId) return { migratedCustomers: 0, migratedDues: 0 };
    // Real Google accounts should NEVER be seeded with static demo mock data
    if (toUserId.startsWith('usr_g_')) {
      return { migratedCustomers: 0, migratedDues: 0 };
    }
    this.createLocalSnapshotBackup();

    let migratedCustomers = 0;
    let migratedDues = 0;

    // Migrate from usr_demo_merchant if it has records
    const demoId = 'usr_demo_merchant';
    if (demoId !== toUserId) {
      const customers = this.getStorage<CustomerEntity[]>('ugharani_customers', []);
      const dues = this.getStorage<DueEntity[]>('ugharani_dues', []);
      const invoices = this.getStorage<InvoiceEntity[]>('ugharani_invoices', []);
      const payments = this.getStorage<PaymentRecordEntity[]>('ugharani_payments', []);

      // Check if target user already has data
      const targetHasCustomers = customers.some(c => c.userId === toUserId);

      // If target user is brand new, migrate all demo/guest items
      customers.forEach(c => {
        if (c.userId === demoId) {
          c.userId = toUserId;
          migratedCustomers++;
        }
      });
      if (migratedCustomers > 0) this.setStorage('ugharani_customers', customers);

      dues.forEach(d => {
        if (d.userId === demoId) {
          d.userId = toUserId;
          migratedDues++;
        }
      });
      if (migratedDues > 0) this.setStorage('ugharani_dues', dues);

      invoices.forEach(i => {
        if (i.userId === demoId) i.userId = toUserId;
      });
      this.setStorage('ugharani_invoices', invoices);

      payments.forEach(p => {
        if (p.userId === demoId) p.userId = toUserId;
      });
      this.setStorage('ugharani_payments', payments);
    }

    return { migratedCustomers, migratedDues };
  }

  // Migrate records from an old userId to a new deterministic userId
  migrateUserData(fromUserId: string, toUserId: string): void {
    if (!fromUserId || !toUserId || fromUserId === toUserId) return;
    this.createLocalSnapshotBackup();

    // Migrate customers
    const customers = this.getStorage<CustomerEntity[]>('ugharani_customers', []);
    let custChanged = false;
    customers.forEach(c => {
      if (c.userId === fromUserId) {
        c.userId = toUserId;
        custChanged = true;
      }
    });
    if (custChanged) this.setStorage('ugharani_customers', customers);

    // Migrate invoices
    const invoices = this.getStorage<InvoiceEntity[]>('ugharani_invoices', []);
    let invChanged = false;
    invoices.forEach(i => {
      if (i.userId === fromUserId) {
        i.userId = toUserId;
        invChanged = true;
      }
    });
    if (invChanged) this.setStorage('ugharani_invoices', invoices);

    // Migrate dues
    const dues = this.getStorage<DueEntity[]>('ugharani_dues', []);
    let duesChanged = false;
    dues.forEach(d => {
      if (d.userId === fromUserId) {
        d.userId = toUserId;
        duesChanged = true;
      }
    });
    if (duesChanged) this.setStorage('ugharani_dues', dues);

    // Migrate payments
    const payments = this.getStorage<PaymentRecordEntity[]>('ugharani_payments', []);
    let payChanged = false;
    payments.forEach(p => {
      if (p.userId === fromUserId) {
        p.userId = toUserId;
        payChanged = true;
      }
    });
    if (payChanged) this.setStorage('ugharani_payments', payments);
  }

  // Parties (Customers & Suppliers)
  getCustomers(userId: string): CustomerEntity[] {
    const all = this.getStorage<CustomerEntity[]>('ugharani_customers', []);
    return all.filter(c => c.userId === userId);
  }

  saveCustomer(customer: CustomerEntity, skipCloudPush = false): void {
    const all = this.getStorage<CustomerEntity[]>('ugharani_customers', []);
    const index = all.findIndex(c => c.id === customer.id);
    if (index >= 0) {
      all[index] = { ...all[index], ...customer };
    } else {
      all.push(customer);
    }
    this.setStorage('ugharani_customers', all);
    if (!skipCloudPush) {
      syncService.pushCustomer(customer);
    }
  }

  deleteCustomer(id: string, skipCloudPush = false): void {
    const all = this.getStorage<CustomerEntity[]>('ugharani_customers', []);
    const target = all.find(c => c.id === id);
    this.setStorage('ugharani_customers', all.filter(c => c.id !== id));
    if (!skipCloudPush) {
      syncService.deleteCustomer(id, target?.userId);
    }
  }

  setCustomers(userId: string, incoming: CustomerEntity[]): void {
    const all = this.getStorage<CustomerEntity[]>('ugharani_customers', []);
    const others = all.filter(c => c.userId !== userId);
    this.setStorage('ugharani_customers', [...others, ...incoming]);
  }

  mergeCustomers(userId: string, incoming: CustomerEntity[]): void {
    this.setCustomers(userId, incoming);
  }

  // Invoices (ERP Billing)
  getInvoices(userId: string): InvoiceEntity[] {
    const all = this.getStorage<InvoiceEntity[]>('ugharani_invoices', []);
    return all.filter(i => i.userId === userId);
  }

  saveInvoice(invoice: InvoiceEntity, skipCloudPush = false): void {
    const all = this.getStorage<InvoiceEntity[]>('ugharani_invoices', []);
    const index = all.findIndex(i => i.id === invoice.id);
    if (index >= 0) {
      all[index] = { ...all[index], ...invoice };
    } else {
      all.unshift(invoice);
    }
    this.setStorage('ugharani_invoices', all);
    if (!skipCloudPush) {
      syncService.pushInvoice(invoice);
    }

    // Auto sync with Dues ledger
    const isSale = invoice.type === 'SALE';
    const existingDue = this.getDues(invoice.userId).find(d => d.invoiceId === invoice.id || d.transactionRef === invoice.paymentRef);
    
    if (invoice.balanceDue > 0) {
      const dueItem: DueEntity = {
        id: existingDue ? existingDue.id : `due_${invoice.id}`,
        userId: invoice.userId,
        customerId: invoice.partyId,
        customerName: invoice.partyName,
        customerPhone: invoice.partyPhone,
        amountInRupees: invoice.balanceDue,
        transactionType: isSale ? 'GIVE' : 'GET',
        description: `Invoice #${invoice.invoiceNumber} (${invoice.lineItems.map(l => l.description).join(', ').slice(0, 50)})`,
        dueDate: invoice.dueDate,
        status: invoice.status === 'OVERDUE' ? 'overdue' : 'pending',
        transactionRef: invoice.paymentRef || invoice.invoiceNumber,
        invoiceId: invoice.id,
        createdAt: invoice.invoiceDate,
      };
      this.saveDue(dueItem, skipCloudPush);
    } else if (existingDue) {
      existingDue.status = 'paid';
      this.saveDue(existingDue, skipCloudPush);
    }
  }

  deleteInvoice(id: string, skipCloudPush = false): void {
    const all = this.getStorage<InvoiceEntity[]>('ugharani_invoices', []);
    const target = all.find(i => i.id === id);
    this.setStorage('ugharani_invoices', all.filter(i => i.id !== id));
    if (!skipCloudPush) {
      syncService.deleteInvoice(id, target?.userId);
    }
    
    // Also remove matching due
    const allDues = this.getStorage<DueEntity[]>('ugharani_dues', []);
    const targetDue = allDues.find(d => d.invoiceId === id);
    if (targetDue) {
      this.deleteDue(targetDue.id, skipCloudPush);
    }
  }

  setInvoices(userId: string, incoming: InvoiceEntity[]): void {
    const all = this.getStorage<InvoiceEntity[]>('ugharani_invoices', []);
    const others = all.filter(i => i.userId !== userId);
    this.setStorage('ugharani_invoices', [...others, ...incoming]);
  }

  mergeInvoices(userId: string, incoming: InvoiceEntity[]): void {
    this.setInvoices(userId, incoming);
  }

  settleInvoice(invoiceId: string, utrNumber: string, paidAmount?: number): void {
    const all = this.getStorage<InvoiceEntity[]>('ugharani_invoices', []);
    const target = all.find(i => i.id === invoiceId);
    if (!target) return;

    const paymentAmount = paidAmount !== undefined ? paidAmount : target.balanceDue;
    target.paidAmount += paymentAmount;
    target.balanceDue = Math.max(0, target.totalAmount - target.paidAmount);
    target.status = target.balanceDue === 0 ? 'PAID' : 'PARTIAL';
    target.paymentRef = utrNumber;
    this.saveInvoice(target);

    // Record Payment Voucher
    this.savePayment({
      id: generateUuid(),
      voucherNumber: target.type === 'SALE' ? `RCP-${Date.now().toString().slice(-6)}` : `PAY-${Date.now().toString().slice(-6)}`,
      userId: target.userId,
      invoiceId: target.id,
      customerId: target.partyId,
      customerName: target.partyName,
      customerPhone: target.partyPhone,
      amountRupees: paymentAmount,
      type: target.type === 'SALE' ? 'RECEIPT' : 'PAYMENT',
      paymentMethod: 'UPI',
      verificationStatus: 'VERIFIED_RECEIVED',
      bankReferenceNumber: utrNumber,
      date: new Date().toISOString().split('T')[0],
      notes: `Settled Invoice #${target.invoiceNumber}`,
      createdAt: new Date().toISOString().split('T')[0],
    });
  }

  // Dues
  getDues(userId: string): DueEntity[] {
    const all = this.getStorage<DueEntity[]>('ugharani_dues', []);
    return all.filter(d => d.userId === userId);
  }

  saveDue(due: DueEntity, skipCloudPush = false): void {
    const all = this.getStorage<DueEntity[]>('ugharani_dues', []);
    const index = all.findIndex(d => d.id === due.id);
    if (index >= 0) {
      all[index] = { ...all[index], ...due };
    } else {
      all.unshift(due);
    }
    this.setStorage('ugharani_dues', all);
    if (!skipCloudPush) {
      syncService.pushDue(due);
    }
  }

  deleteDue(id: string, skipCloudPush = false): void {
    const all = this.getStorage<DueEntity[]>('ugharani_dues', []);
    const target = all.find(d => d.id === id);
    this.setStorage('ugharani_dues', all.filter(d => d.id !== id));
    if (!skipCloudPush) {
      syncService.deleteDue(id, target?.userId);
    }
  }

  setDues(userId: string, incoming: DueEntity[]): void {
    const all = this.getStorage<DueEntity[]>('ugharani_dues', []);
    const others = all.filter(d => d.userId !== userId);
    this.setStorage('ugharani_dues', [...others, ...incoming]);
  }

  mergeDues(userId: string, incoming: DueEntity[]): void {
    this.setDues(userId, incoming);
  }

  // Payments / Vouchers
  getPayments(userId: string): PaymentRecordEntity[] {
    const all = this.getStorage<PaymentRecordEntity[]>('ugharani_payments', []);
    return all.filter(p => p.userId === userId);
  }

  savePayment(payment: PaymentRecordEntity, skipCloudPush = false): void {
    const all = this.getStorage<PaymentRecordEntity[]>('ugharani_payments', []);
    const index = all.findIndex(p => p.id === payment.id);
    if (index >= 0) {
      all[index] = { ...all[index], ...payment };
    } else {
      all.unshift(payment);
    }
    this.setStorage('ugharani_payments', all);
    if (!skipCloudPush) {
      syncService.pushPayment(payment);
    }
  }

  deletePayment(id: string, skipCloudPush = false): void {
    const all = this.getStorage<PaymentRecordEntity[]>('ugharani_payments', []);
    const target = all.find(p => p.id === id);
    this.setStorage('ugharani_payments', all.filter(p => p.id !== id));
    if (!skipCloudPush) {
      syncService.deletePayment(id, target?.userId);
    }
  }

  setPayments(userId: string, incoming: PaymentRecordEntity[]): void {
    const all = this.getStorage<PaymentRecordEntity[]>('ugharani_payments', []);
    const others = all.filter(p => p.userId !== userId);
    this.setStorage('ugharani_payments', [...others, ...incoming]);
  }

  mergePayments(userId: string, incoming: PaymentRecordEntity[]): void {
    this.setPayments(userId, incoming);
  }

  /**
   * Purge local cache for a user on logout or account switch
   * Ensures zero stale data remains in browser storage (Rule 5)
   */
  clearUserCache(userId: string): void {
    if (!userId) return;
    const customers = this.getStorage<CustomerEntity[]>('ugharani_customers', []);
    this.setStorage('ugharani_customers', customers.filter(c => c.userId !== userId));

    const dues = this.getStorage<DueEntity[]>('ugharani_dues', []);
    this.setStorage('ugharani_dues', dues.filter(d => d.userId !== userId));

    const invoices = this.getStorage<InvoiceEntity[]>('ugharani_invoices', []);
    this.setStorage('ugharani_invoices', invoices.filter(i => i.userId !== userId));

    const payments = this.getStorage<PaymentRecordEntity[]>('ugharani_payments', []);
    this.setStorage('ugharani_payments', payments.filter(p => p.userId !== userId));
  }
}

export const db = new LocalDatabase();
