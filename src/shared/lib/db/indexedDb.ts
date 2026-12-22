import {
  CashbookEntry,
  CustomerEntity,
  DueEntity,
  InvoiceEntity,
  PaymentRecordEntity,
  RecycleBinItem,
  UserAccount,
} from '../../types';
import {
  syncService,
  generateUuid,
  isDemoOrPhoneUserId,
  isDemoOrPhoneEmail,
  isDemoRecordId,
  isDemoOrPhoneAccount,
} from '../syncService';

// All mock/demo data completely removed - Cloud database & real user input are single source of truth
export const DEMO_ACCOUNTS: UserAccount[] = [];
export const INITIAL_CUSTOMERS: CustomerEntity[] = [];
export const INITIAL_INVOICES: InvoiceEntity[] = [];
export const INITIAL_DUES: DueEntity[] = [];
export const INITIAL_PAYMENTS: PaymentRecordEntity[] = [];

export type DbCollectionScope =
  | '*'
  | 'users'
  | 'customers'
  | 'dues'
  | 'invoices'
  | 'payments'
  | 'cashbook';

const STORAGE_KEYS: Record<Exclude<DbCollectionScope, '*'>, string> = {
  users: 'ugharani_users',
  customers: 'ugharani_customers',
  dues: 'ugharani_dues',
  invoices: 'ugharani_invoices',
  payments: 'ugharani_payments',
  cashbook: 'ugharani_cashbook',
};

const KEY_TO_SCOPE: Record<string, DbCollectionScope> = {
  ugharani_users: 'users',
  ugharani_customers: 'customers',
  ugharani_dues: 'dues',
  ugharani_invoices: 'invoices',
  ugharani_payments: 'payments',
  ugharani_cashbook: 'cashbook',
};

const IDB_NAME = 'ugharani_idb_v2';
const IDB_STORE = 'kv_store';
const BROADCAST_CHANNEL_NAME = 'ugharani_db_sync_v1';

// Auto-scrub any legacy demo or phone-only records from localStorage on load
if (typeof window !== 'undefined' && window.localStorage) {
  try {
    const filterOutDemoAndPhone = (items: any[]) => {
      if (!Array.isArray(items)) return [];
      return items.filter((item: any) => {
        if (!item) return false;
        if (isDemoOrPhoneAccount(item)) return false;
        if (isDemoOrPhoneUserId(item.userId) || isDemoOrPhoneUserId(item.id)) return false;
        if (isDemoOrPhoneEmail(item.email)) return false;
        if (isDemoRecordId(item.id)) return false;
        return true;
      });
    };

    const keysToScrub = [
      STORAGE_KEYS.customers,
      STORAGE_KEYS.dues,
      STORAGE_KEYS.invoices,
      STORAGE_KEYS.payments,
      STORAGE_KEYS.cashbook,
      STORAGE_KEYS.users,
    ];

    keysToScrub.forEach(key => {
      const raw = localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw);
        const cleaned = filterOutDemoAndPhone(parsed);
        if (Array.isArray(parsed) && cleaned.length !== parsed.length) {
          localStorage.setItem(key, JSON.stringify(cleaned));
        }
      }
    });

    const cur = localStorage.getItem('ugharani_current_user_id');
    if (cur && isDemoOrPhoneUserId(cur)) {
      localStorage.removeItem('ugharani_current_user_id');
    }
  } catch (e) {
    console.warn('Demo/phone purge notice:', e);
  }
}

/**
 * Dual-Layer Reactive Storage Engine:
 * 1. In-memory write-through cache for O(1) synchronous reads with zero JSON.parse overhead.
 * 2. localStorage primary persistence for instant startup hydration.
 * 3. Real Browser IndexedDB async durability mirror (ugharani_idb_v2) that auto-recovers data
 *    if localStorage is cleared or evicted.
 * 4. Real-time Cross-Tab Synchronization via BroadcastChannel + storage event listener.
 * 5. Scoped pub/sub listeners so hooks only re-render when their own collection changes.
 */
class LocalDatabase {
  private memoryCache = new Map<string, unknown>();
  private scopedListeners = new Map<DbCollectionScope, Set<() => void>>();
  private idbPromise: Promise<IDBDatabase | null> | null = null;
  private broadcastChannel: BroadcastChannel | null = null;
  private readonly tabId = `tab_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

  constructor() {
    if (typeof window !== 'undefined') {
      this.initCrossTabSync();
      this.hydrateFromIndexedDb();
    }
  }

  private openIndexedDb(): Promise<IDBDatabase | null> {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      return Promise.resolve(null);
    }
    if (this.idbPromise) return this.idbPromise;

    this.idbPromise = new Promise(resolve => {
      try {
        const request = window.indexedDB.open(IDB_NAME, 1);
        request.onupgradeneeded = () => {
          const idb = request.result;
          if (!idb.objectStoreNames.contains(IDB_STORE)) {
            idb.createObjectStore(IDB_STORE);
          }
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });

    return this.idbPromise;
  }

  private mirrorToIndexedDb(key: string, value: unknown): void {
    this.openIndexedDb().then(idb => {
      if (!idb) return;
      try {
        const tx = idb.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).put(value, key);
      } catch {
        // Ignore IndexedDB quota/private mode errors silently
      }
    });
  }

  private hydrateFromIndexedDb(): void {
    this.openIndexedDb().then(idb => {
      if (!idb) return;
      try {
        const tx = idb.transaction(IDB_STORE, 'readonly');
        const store = tx.objectStore(IDB_STORE);
        const allKeys = Object.values(STORAGE_KEYS);

        allKeys.forEach(key => {
          const localRaw = localStorage.getItem(key);
          const localEmpty = !localRaw || localRaw === '[]';

          const req = store.get(key);
          req.onsuccess = () => {
            const idbVal = req.result;
            if (localEmpty && Array.isArray(idbVal) && idbVal.length > 0) {
              // Recover durable IndexedDB records into localStorage + memory cache
              try {
                localStorage.setItem(key, JSON.stringify(idbVal));
                this.memoryCache.set(key, idbVal);
                this.notifyChange(KEY_TO_SCOPE[key] || '*');
              } catch {
                // Ignore recovery write error
              }
            } else if (!localEmpty && idbVal === undefined) {
              // Seed IndexedDB mirror from existing localStorage records
              try {
                this.mirrorToIndexedDb(key, JSON.parse(localRaw!));
              } catch {
                // Ignore
              }
            }
          };
        });
      } catch {
        // Ignore IndexedDB read error
      }
    });
  }

  private initCrossTabSync(): void {
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        this.broadcastChannel = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
        this.broadcastChannel.onmessage = event => {
          const msg = event.data;
          if (!msg || msg.tabId === this.tabId) return;
          if (msg.key) {
            this.memoryCache.delete(msg.key);
          } else {
            this.memoryCache.clear();
          }
          this.notifyChange(msg.scope || '*');
        };
      }
    } catch {
      this.broadcastChannel = null;
    }

    window.addEventListener('storage', event => {
      if (!event.key || !event.key.startsWith('ugharani_')) return;
      this.memoryCache.delete(event.key);
      const scope = KEY_TO_SCOPE[event.key] || '*';
      this.notifyChange(scope);
    });
  }

  private broadcastUpdate(key: string, scope: DbCollectionScope): void {
    try {
      this.broadcastChannel?.postMessage({ tabId: this.tabId, key, scope });
    } catch {
      // Ignore broadcast channel errors
    }
  }

  private getStorage<T>(key: string, defaultValue: T): T {
    if (this.memoryCache.has(key)) {
      const cached = this.memoryCache.get(key) as T;
      return Array.isArray(cached) ? ([...cached] as unknown as T) : cached;
    }
    try {
      const data = localStorage.getItem(key);
      const parsed = data ? (JSON.parse(data) as T) : defaultValue;
      this.memoryCache.set(key, parsed);
      return Array.isArray(parsed) ? ([...parsed] as unknown as T) : parsed;
    } catch {
      return defaultValue;
    }
  }

  public subscribe(
    scopeOrListener: DbCollectionScope | (() => void),
    maybeListener?: () => void
  ): () => void {
    const scope: DbCollectionScope =
      typeof scopeOrListener === 'function' ? '*' : scopeOrListener;
    const listener =
      typeof scopeOrListener === 'function' ? scopeOrListener : maybeListener;

    if (!listener) return () => {};

    if (!this.scopedListeners.has(scope)) {
      this.scopedListeners.set(scope, new Set());
    }
    const set = this.scopedListeners.get(scope)!;
    set.add(listener);
    return () => {
      set.delete(listener);
    };
  }

  public notifyChange(scope: DbCollectionScope = '*'): void {
    const runSet = (targetScope: DbCollectionScope) => {
      const listeners = this.scopedListeners.get(targetScope);
      if (!listeners) return;
      listeners.forEach(fn => {
        try {
          fn();
        } catch (e) {
          console.warn('DB listener error:', e);
        }
      });
    };

    if (scope === '*') {
      this.scopedListeners.forEach((_, s) => runSet(s));
    } else {
      runSet(scope);
      runSet('*');
    }
  }

  private setStorage<T>(key: string, value: T, silent = false): void {
    const scope = KEY_TO_SCOPE[key] || '*';
    const cloned = Array.isArray(value) ? ([...value] as unknown as T) : value;
    this.memoryCache.set(key, cloned);
    try {
      localStorage.setItem(key, JSON.stringify(cloned));
    } catch (e) {
      console.error('Storage write error', e);
    }
    this.mirrorToIndexedDb(key, cloned);
    if (!silent) {
      this.broadcastUpdate(key, scope);
      this.notifyChange(scope);
    }
  }

  // =========================================================================
  // USERS / ACCOUNTS
  // =========================================================================

  getUsers(): UserAccount[] {
    return this.getStorage<UserAccount[]>(STORAGE_KEYS.users, []);
  }

  saveUsers(users: UserAccount[]): void {
    this.setStorage(STORAGE_KEYS.users, users);
  }

  getCurrentUser(): UserAccount | null {
    const currentId = localStorage.getItem('ugharani_current_user_id');
    if (!currentId) return null;
    const users = this.getUsers();
    return users.find(u => u.id === currentId) || null;
  }

  setCurrentUser(user: UserAccount | null): void {
    if (user) {
      localStorage.setItem('ugharani_current_user_id', user.id);
    } else {
      localStorage.removeItem('ugharani_current_user_id');
    }
    this.broadcastUpdate('ugharani_current_user_id', 'users');
    this.notifyChange('users');
  }

  // =========================================================================
  // DATA SAFETY & BACKUP ARCHITECTURE
  // =========================================================================

  createLocalSnapshotBackup(): string {
    try {
      const timestamp = new Date().toISOString();
      const snapshot = {
        timestamp,
        users: this.getStorage<UserAccount[]>(STORAGE_KEYS.users, []),
        customers: this.getStorage<CustomerEntity[]>(STORAGE_KEYS.customers, []),
        invoices: this.getStorage<InvoiceEntity[]>(STORAGE_KEYS.invoices, []),
        dues: this.getStorage<DueEntity[]>(STORAGE_KEYS.dues, []),
        payments: this.getStorage<PaymentRecordEntity[]>(STORAGE_KEYS.payments, []),
        cashbook: this.getStorage<CashbookEntry[]>(STORAGE_KEYS.cashbook, []),
        currentUserId: localStorage.getItem('ugharani_current_user_id'),
      };

      localStorage.setItem('ugharani_latest_safety_snapshot', JSON.stringify(snapshot));
      this.mirrorToIndexedDb('ugharani_latest_safety_snapshot', snapshot);

      const snapshotsHistory = this.getStorage<any[]>('ugharani_snapshots_history', []);
      snapshotsHistory.unshift({
        timestamp,
        recordCount:
          snapshot.customers.length +
          snapshot.dues.length +
          snapshot.cashbook.length,
      });
      if (snapshotsHistory.length > 5) snapshotsHistory.pop();
      localStorage.setItem('ugharani_snapshots_history', JSON.stringify(snapshotsHistory));

      return timestamp;
    } catch (e) {
      console.warn('[Safety Snapshot Warning]', e);
      return '';
    }
  }

  exportFullDatabaseJson(): string {
    const backupObj = {
      version: '2.0.0',
      exportedAt: new Date().toISOString(),
      appName: 'Ugharani Digital Ledger',
      users: this.getStorage<UserAccount[]>(STORAGE_KEYS.users, []),
      customers: this.getStorage<CustomerEntity[]>(STORAGE_KEYS.customers, []),
      invoices: this.getStorage<InvoiceEntity[]>(STORAGE_KEYS.invoices, []),
      dues: this.getStorage<DueEntity[]>(STORAGE_KEYS.dues, []),
      payments: this.getStorage<PaymentRecordEntity[]>(STORAGE_KEYS.payments, []),
      cashbook: this.getStorage<CashbookEntry[]>(STORAGE_KEYS.cashbook, []),
    };
    return JSON.stringify(backupObj, null, 2);
  }

  importFullDatabaseJson(jsonString: string): { success: boolean; message: string; counts?: any } {
    try {
      this.createLocalSnapshotBackup();

      const parsed = JSON.parse(jsonString);
      if (!parsed || typeof parsed !== 'object') {
        return { success: false, message: 'અમાન્ય બેકઅપ ફાઈલ ફોર્મેટ (Invalid JSON).' };
      }

      let importedCust = 0;
      let importedDues = 0;
      let importedInvs = 0;
      let importedPays = 0;
      let importedCashbook = 0;

      if (Array.isArray(parsed.customers)) {
        const existing = this.getStorage<CustomerEntity[]>(STORAGE_KEYS.customers, []);
        const map = new Map<string, CustomerEntity>();
        existing.forEach(c => map.set(c.id, c));
        parsed.customers.forEach((c: CustomerEntity) => {
          if (c && c.id) {
            map.set(c.id, { ...map.get(c.id), ...c });
            importedCust++;
          }
        });
        this.setStorage(STORAGE_KEYS.customers, Array.from(map.values()), true);
      }

      if (Array.isArray(parsed.dues)) {
        const existing = this.getStorage<DueEntity[]>(STORAGE_KEYS.dues, []);
        const map = new Map<string, DueEntity>();
        existing.forEach(d => map.set(d.id, d));
        parsed.dues.forEach((d: DueEntity) => {
          if (d && d.id) {
            map.set(d.id, { ...map.get(d.id), ...d });
            importedDues++;
          }
        });
        this.setStorage(STORAGE_KEYS.dues, Array.from(map.values()), true);
      }

      if (Array.isArray(parsed.invoices)) {
        const existing = this.getStorage<InvoiceEntity[]>(STORAGE_KEYS.invoices, []);
        const map = new Map<string, InvoiceEntity>();
        existing.forEach(i => map.set(i.id, i));
        parsed.invoices.forEach((i: InvoiceEntity) => {
          if (i && i.id) {
            map.set(i.id, { ...map.get(i.id), ...i });
            importedInvs++;
          }
        });
        this.setStorage(STORAGE_KEYS.invoices, Array.from(map.values()), true);
      }

      if (Array.isArray(parsed.payments)) {
        const existing = this.getStorage<PaymentRecordEntity[]>(STORAGE_KEYS.payments, []);
        const map = new Map<string, PaymentRecordEntity>();
        existing.forEach(p => map.set(p.id, p));
        parsed.payments.forEach((p: PaymentRecordEntity) => {
          if (p && p.id) {
            map.set(p.id, { ...map.get(p.id), ...p });
            importedPays++;
          }
        });
        this.setStorage(STORAGE_KEYS.payments, Array.from(map.values()), true);
      }

      if (Array.isArray(parsed.cashbook)) {
        const existing = this.getStorage<CashbookEntry[]>(STORAGE_KEYS.cashbook, []);
        const map = new Map<string, CashbookEntry>();
        existing.forEach(e => map.set(e.id, e));
        parsed.cashbook.forEach((e: CashbookEntry) => {
          if (e && e.id) {
            map.set(e.id, { ...map.get(e.id), ...e });
            importedCashbook++;
          }
        });
        this.setStorage(STORAGE_KEYS.cashbook, Array.from(map.values()), true);
      }

      this.broadcastUpdate('', '*');
      this.notifyChange('*');

      return {
        success: true,
        message: 'બેકઅપ સફળતાપૂર્વક રિસ્ટોર કરવામાં આવ્યો!',
        counts: {
          customers: importedCust,
          dues: importedDues,
          invoices: importedInvs,
          payments: importedPays,
          cashbook: importedCashbook,
        },
      };
    } catch (err: any) {
      return { success: false, message: 'રિસ્ટોર કરવામાં ભૂલ આવી: ' + (err.message || err) };
    }
  }

  migrateDemoOrGuestData(_toUserId: string): { migratedCustomers: number; migratedDues: number } {
    // Strictly keep demo and phone-only data isolated — never merge into real user accounts
    return { migratedCustomers: 0, migratedDues: 0 };
  }

  _legacyMigrateDisabled(toUserId: string): { migratedCustomers: number; migratedDues: number } {
    if (!toUserId) return { migratedCustomers: 0, migratedDues: 0 };
    if (toUserId.startsWith('usr_g_')) {
      return { migratedCustomers: 0, migratedDues: 0 };
    }
    this.createLocalSnapshotBackup();

    let migratedCustomers = 0;
    let migratedDues = 0;
    const demoId = 'usr_demo_merchant';

    if (demoId !== toUserId) {
      const customers = this.getStorage<CustomerEntity[]>(STORAGE_KEYS.customers, []);
      customers.forEach(c => {
        if (c.userId === demoId) {
          c.userId = toUserId;
          migratedCustomers++;
        }
      });
      if (migratedCustomers > 0) this.setStorage(STORAGE_KEYS.customers, customers);

      const dues = this.getStorage<DueEntity[]>(STORAGE_KEYS.dues, []);
      dues.forEach(d => {
        if (d.userId === demoId) {
          d.userId = toUserId;
          migratedDues++;
        }
      });
      if (migratedDues > 0) this.setStorage(STORAGE_KEYS.dues, dues);

      const invoices = this.getStorage<InvoiceEntity[]>(STORAGE_KEYS.invoices, []);
      let invChanged = false;
      invoices.forEach(i => {
        if (i.userId === demoId) {
          i.userId = toUserId;
          invChanged = true;
        }
      });
      if (invChanged) this.setStorage(STORAGE_KEYS.invoices, invoices);

      const payments = this.getStorage<PaymentRecordEntity[]>(STORAGE_KEYS.payments, []);
      let payChanged = false;
      payments.forEach(p => {
        if (p.userId === demoId) {
          p.userId = toUserId;
          payChanged = true;
        }
      });
      if (payChanged) this.setStorage(STORAGE_KEYS.payments, payments);

      const cashbook = this.getStorage<CashbookEntry[]>(STORAGE_KEYS.cashbook, []);
      let cbChanged = false;
      cashbook.forEach(e => {
        if (e.userId === demoId) {
          e.userId = toUserId;
          cbChanged = true;
        }
      });
      if (cbChanged) this.setStorage(STORAGE_KEYS.cashbook, cashbook);
    }

    return { migratedCustomers, migratedDues };
  }

  migrateUserData(fromUserId: string, toUserId: string): void {
    if (!fromUserId || !toUserId || fromUserId === toUserId) return;
    this.createLocalSnapshotBackup();

    const migrateCollection = <T extends { userId: string }>(key: string) => {
      const items = this.getStorage<T[]>(key, []);
      let changed = false;
      const updated = items.map(item => {
        if (item.userId === fromUserId) {
          changed = true;
          return { ...item, userId: toUserId };
        }
        return item;
      });
      if (changed) this.setStorage(key, updated);
    };

    migrateCollection<CustomerEntity>(STORAGE_KEYS.customers);
    migrateCollection<InvoiceEntity>(STORAGE_KEYS.invoices);
    migrateCollection<DueEntity>(STORAGE_KEYS.dues);
    migrateCollection<PaymentRecordEntity>(STORAGE_KEYS.payments);
    migrateCollection<CashbookEntry>(STORAGE_KEYS.cashbook);
  }

  // =========================================================================
  // PARTIES (CUSTOMERS & SUPPLIERS)
  // =========================================================================

  getCustomers(userId: string): CustomerEntity[] {
    const all = this.getStorage<CustomerEntity[]>(STORAGE_KEYS.customers, []);
    return all.filter(c => c.userId === userId);
  }

  saveCustomer(customer: CustomerEntity, skipCloudPush = false): void {
    const all = this.getStorage<CustomerEntity[]>(STORAGE_KEYS.customers, []);
    const index = all.findIndex(c => c.id === customer.id);
    if (index >= 0) {
      all[index] = { ...all[index], ...customer };
    } else {
      all.push(customer);
    }
    this.setStorage(STORAGE_KEYS.customers, all);
    if (!skipCloudPush) {
      syncService.pushCustomer(customer);
    }
  }

  deleteCustomer(id: string, skipCloudPush = false): void {
    const all = this.getStorage<CustomerEntity[]>(STORAGE_KEYS.customers, []);
    const target = all.find(c => c.id === id);
    if (target && !skipCloudPush) {
      this.pushToRecycleBin({
        id: `bin_cust_${id}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        userId: target.userId,
        kind: 'customer',
        deletedAt: new Date().toISOString(),
        label: target.name || 'Party',
        payload: target,
      });
    }
    this.setStorage(STORAGE_KEYS.customers, all.filter(c => c.id !== id));
    if (!skipCloudPush) {
      syncService.deleteCustomer(id, target?.userId);
    }
  }

  setCustomers(userId: string, incoming: CustomerEntity[]): void {
    const all = this.getStorage<CustomerEntity[]>(STORAGE_KEYS.customers, []);
    const others = all.filter(c => c.userId !== userId);
    this.setStorage(STORAGE_KEYS.customers, [...others, ...incoming]);
  }

  mergeCustomers(userId: string, incoming: CustomerEntity[]): void {
    this.setCustomers(userId, incoming);
  }

  // =========================================================================
  // INVOICES (ERP BILLING)
  // =========================================================================

  getInvoices(userId: string): InvoiceEntity[] {
    const all = this.getStorage<InvoiceEntity[]>(STORAGE_KEYS.invoices, []);
    return all.filter(i => i.userId === userId);
  }

  saveInvoice(invoice: InvoiceEntity, skipCloudPush = false): void {
    const all = this.getStorage<InvoiceEntity[]>(STORAGE_KEYS.invoices, []);
    const index = all.findIndex(i => i.id === invoice.id);
    if (index >= 0) {
      all[index] = { ...all[index], ...invoice };
    } else {
      all.unshift(invoice);
    }
    this.setStorage(STORAGE_KEYS.invoices, all);
    if (!skipCloudPush) {
      syncService.pushInvoice(invoice);
    }

    // Auto sync with Dues ledger
    const isSale = invoice.type === 'SALE';
    const existingDue = this.getDues(invoice.userId).find(
      d => d.invoiceId === invoice.id || d.transactionRef === invoice.paymentRef
    );

    if (invoice.balanceDue > 0) {
      const dueItem: DueEntity = {
        id: existingDue ? existingDue.id : `due_${invoice.id}`,
        userId: invoice.userId,
        customerId: invoice.partyId,
        customerName: invoice.partyName,
        customerPhone: invoice.partyPhone,
        amountInRupees: invoice.balanceDue,
        transactionType: isSale ? 'GIVE' : 'GET',
        description: `Invoice #${invoice.invoiceNumber} (${invoice.lineItems
          .map(l => l.description)
          .join(', ')
          .slice(0, 50)})`,
        dueDate: invoice.dueDate,
        status: invoice.status === 'OVERDUE' ? 'overdue' : 'pending',
        transactionRef: invoice.paymentRef || invoice.invoiceNumber,
        invoiceId: invoice.id,
        createdAt: invoice.invoiceDate,
      };
      this.saveDue(dueItem, skipCloudPush);
    } else if (existingDue) {
      this.saveDue({ ...existingDue, status: 'paid' }, skipCloudPush);
    }
  }

  deleteInvoice(id: string, skipCloudPush = false): void {
    const all = this.getStorage<InvoiceEntity[]>(STORAGE_KEYS.invoices, []);
    const target = all.find(i => i.id === id);
    this.setStorage(STORAGE_KEYS.invoices, all.filter(i => i.id !== id));
    if (!skipCloudPush) {
      syncService.deleteInvoice(id, target?.userId);
    }

    const allDues = this.getStorage<DueEntity[]>(STORAGE_KEYS.dues, []);
    const targetDue = allDues.find(d => d.invoiceId === id);
    if (targetDue) {
      this.deleteDue(targetDue.id, skipCloudPush);
    }
  }

  setInvoices(userId: string, incoming: InvoiceEntity[]): void {
    const all = this.getStorage<InvoiceEntity[]>(STORAGE_KEYS.invoices, []);
    const others = all.filter(i => i.userId !== userId);
    this.setStorage(STORAGE_KEYS.invoices, [...others, ...incoming]);
  }

  mergeInvoices(userId: string, incoming: InvoiceEntity[]): void {
    this.setInvoices(userId, incoming);
  }

  settleInvoice(invoiceId: string, utrNumber: string, paidAmount?: number): void {
    const all = this.getStorage<InvoiceEntity[]>(STORAGE_KEYS.invoices, []);
    const target = all.find(i => i.id === invoiceId);
    if (!target) return;

    const paymentAmount = paidAmount !== undefined ? paidAmount : target.balanceDue;
    const nextPaid = target.paidAmount + paymentAmount;
    const nextBalance = Math.max(0, target.totalAmount - nextPaid);
    const updatedInvoice: InvoiceEntity = {
      ...target,
      paidAmount: nextPaid,
      balanceDue: nextBalance,
      status: nextBalance === 0 ? 'PAID' : 'PARTIAL',
      paymentRef: utrNumber,
    };
    this.saveInvoice(updatedInvoice);

    this.savePayment({
      id: generateUuid(),
      voucherNumber:
        target.type === 'SALE'
          ? `RCP-${Date.now().toString().slice(-6)}`
          : `PAY-${Date.now().toString().slice(-6)}`,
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

  // =========================================================================
  // DUES / KHATA LEDGER
  // =========================================================================

  getDues(userId: string): DueEntity[] {
    const all = this.getStorage<DueEntity[]>(STORAGE_KEYS.dues, []);
    return all.filter(d => d.userId === userId);
  }

  saveDue(due: DueEntity, skipCloudPush = false): void {
    const all = this.getStorage<DueEntity[]>(STORAGE_KEYS.dues, []);
    const index = all.findIndex(d => d.id === due.id);
    if (index >= 0) {
      all[index] = { ...all[index], ...due };
    } else {
      all.unshift(due);
    }
    this.setStorage(STORAGE_KEYS.dues, all);
    if (!skipCloudPush) {
      syncService.pushDue(due);
    }
  }

  /**
   * Atomically settles all open entries (both GIVE and GET) for a party so the balance cleanly becomes ₹0
   * and records a single verified settlement voucher.
   */
  settleCustomerBalance(
    userId: string,
    customerId: string,
    customerName: string,
    customerPhone: string,
    netBalanceToSettle: number,
    note = 'Full Khata Balance Settled'
  ): number {
    if (!userId || !customerId || netBalanceToSettle === 0) return 0;

    const allDues = this.getStorage<DueEntity[]>(STORAGE_KEYS.dues, []);
    const changedDues: DueEntity[] = [];

    const updatedDues = allDues.map(due => {
      if (
        due.userId === userId &&
        due.customerId === customerId &&
        due.status !== 'paid'
      ) {
        const settled: DueEntity = { ...due, status: 'paid' };
        changedDues.push(settled);
        return settled;
      }
      return due;
    });

    if (changedDues.length === 0) return 0;

    this.setStorage(STORAGE_KEYS.dues, updatedDues);
    changedDues.forEach(d => syncService.pushDue(d));

    const absAmount = Math.abs(netBalanceToSettle);
    const today = new Date().toISOString().split('T')[0];
    this.savePayment({
      id: generateUuid(),
      voucherNumber: `STL-${Date.now().toString().slice(-6)}`,
      userId,
      customerId,
      customerName,
      customerPhone,
      amountRupees: absAmount,
      type: netBalanceToSettle >= 0 ? 'RECEIPT' : 'PAYMENT',
      paymentMethod: 'CASH',
      verificationStatus: 'VERIFIED_RECEIVED',
      bankReferenceNumber: String(Math.floor(100000000000 + Math.random() * 900000000000)),
      date: today,
      notes: note,
      createdAt: today,
    });

    return absAmount;
  }

  deleteDue(id: string, skipCloudPush = false): void {
    const all = this.getStorage<DueEntity[]>(STORAGE_KEYS.dues, []);
    const target = all.find(d => d.id === id);
    if (target && !skipCloudPush) {
      this.pushToRecycleBin({
        id: `bin_due_${id}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        userId: target.userId,
        kind: 'due',
        deletedAt: new Date().toISOString(),
        label: `${target.customerName || 'Party'} · ₹${(Number(target.amountInRupees) || 0).toLocaleString('en-IN')}`,
        payload: target,
      });
    }
    this.setStorage(STORAGE_KEYS.dues, all.filter(d => d.id !== id));
    if (!skipCloudPush) {
      syncService.deleteDue(id, target?.userId);
    }
  }

  private getAllRecycleBin(): RecycleBinItem[] {
    try {
      const raw = localStorage.getItem('ugharani_recycle_bin_v1');
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  private saveAllRecycleBin(items: RecycleBinItem[]): void {
    try {
      localStorage.setItem('ugharani_recycle_bin_v1', JSON.stringify(items.slice(0, 60)));
    } catch {
      // Ignore storage quota errors
    }
  }

  private pushToRecycleBin(item: RecycleBinItem): void {
    const all = this.getAllRecycleBin();
    this.saveAllRecycleBin([item, ...all]);
  }

  getRecycleBin(userId: string): RecycleBinItem[] {
    if (!userId) return [];
    return this.getAllRecycleBin().filter(item => item.userId === userId);
  }

  restoreRecycleBinItem(binId: string): boolean {
    const all = this.getAllRecycleBin();
    const target = all.find(item => item.id === binId);
    if (!target || !target.payload?.id) return false;
    if (target.kind === 'customer') {
      this.saveCustomer({ ...target.payload, userId: target.payload.userId || target.userId });
    } else if (target.kind === 'due') {
      this.saveDue({ ...target.payload, userId: target.payload.userId || target.userId });
    }
    this.saveAllRecycleBin(all.filter(item => item.id !== binId));
    return true;
  }

  permanentlyDeleteRecycleBinItem(binId: string): void {
    const all = this.getAllRecycleBin();
    this.saveAllRecycleBin(all.filter(item => item.id !== binId));
  }

  emptyRecycleBin(userId: string): void {
    const all = this.getAllRecycleBin();
    this.saveAllRecycleBin(all.filter(item => item.userId !== userId));
  }

  setDues(userId: string, incoming: DueEntity[]): void {
    const all = this.getStorage<DueEntity[]>(STORAGE_KEYS.dues, []);
    const others = all.filter(d => d.userId !== userId);
    this.setStorage(STORAGE_KEYS.dues, [...others, ...incoming]);
  }

  mergeDues(userId: string, incoming: DueEntity[]): void {
    this.setDues(userId, incoming);
  }

  // =========================================================================
  // PAYMENTS / VOUCHERS
  // =========================================================================

  getPayments(userId: string): PaymentRecordEntity[] {
    const all = this.getStorage<PaymentRecordEntity[]>(STORAGE_KEYS.payments, []);
    return all.filter(p => p.userId === userId);
  }

  savePayment(payment: PaymentRecordEntity, skipCloudPush = false): void {
    const all = this.getStorage<PaymentRecordEntity[]>(STORAGE_KEYS.payments, []);
    const index = all.findIndex(p => p.id === payment.id);
    if (index >= 0) {
      all[index] = { ...all[index], ...payment };
    } else {
      all.unshift(payment);
    }
    this.setStorage(STORAGE_KEYS.payments, all);
    if (!skipCloudPush) {
      syncService.pushPayment(payment);
    }
  }

  deletePayment(id: string, skipCloudPush = false): void {
    const all = this.getStorage<PaymentRecordEntity[]>(STORAGE_KEYS.payments, []);
    const target = all.find(p => p.id === id);
    this.setStorage(STORAGE_KEYS.payments, all.filter(p => p.id !== id));
    if (!skipCloudPush) {
      syncService.deletePayment(id, target?.userId);
    }
  }

  setPayments(userId: string, incoming: PaymentRecordEntity[]): void {
    const all = this.getStorage<PaymentRecordEntity[]>(STORAGE_KEYS.payments, []);
    const others = all.filter(p => p.userId !== userId);
    this.setStorage(STORAGE_KEYS.payments, [...others, ...incoming]);
  }

  mergePayments(userId: string, incoming: PaymentRecordEntity[]): void {
    this.setPayments(userId, incoming);
  }

  // =========================================================================
  // DAILY CASHBOOK (AAVAK / JAVAK)
  // =========================================================================

  getCashbookEntries(userId: string): CashbookEntry[] {
    if (!userId) return [];
    const all = this.getStorage<CashbookEntry[]>(STORAGE_KEYS.cashbook, []);
    const userEntries = all.filter(e => e.userId === userId);

    // One-time seamless migration from legacy per-user cashbook key (skipping old seeded demo items)
    if (userEntries.length === 0 && typeof window !== 'undefined') {
      const legacyKey = `ugharani_cashbook_v1_${userId}`;
      const legacyRaw = localStorage.getItem(legacyKey);
      if (legacyRaw) {
        try {
          const parsed = JSON.parse(legacyRaw);
          if (Array.isArray(parsed)) {
            const demoSnippets = [
              'દૈનિક રોકડ વેચાણ (Daily Counter Sales)',
              'UPI ઉઘરાણી જમા (UPI Collection Received)',
              'ટેમ્પો ભાડું અને પેકિંગ ખર્ચ (Transport & Packing)',
              'ચા-નાસ્તો અને દુકાન ખર્ચ (Tea & Shop Expense)',
              'હોલસેલ રોકડ બિલ (Wholesale Cash Counter)',
            ];
            const realEntries: CashbookEntry[] = parsed.filter(
              (e: any) => e && e.id && !demoSnippets.includes(e.description)
            );
            localStorage.removeItem(legacyKey);
            if (realEntries.length > 0) {
              this.setStorage(STORAGE_KEYS.cashbook, [...all, ...realEntries], true);
              return realEntries;
            }
          }
        } catch {
          localStorage.removeItem(legacyKey);
        }
      }
    }

    return userEntries;
  }

  saveCashbookEntry(entry: CashbookEntry, skipCloudPush = false): void {
    const all = this.getStorage<CashbookEntry[]>(STORAGE_KEYS.cashbook, []);
    const index = all.findIndex(e => e.id === entry.id);
    if (index >= 0) {
      all[index] = { ...all[index], ...entry };
    } else {
      all.unshift(entry);
    }
    this.setStorage(STORAGE_KEYS.cashbook, all);
    if (!skipCloudPush) {
      syncService.pushCashbookEntry(entry);
    }
  }

  deleteCashbookEntry(id: string, skipCloudPush = false): void {
    const all = this.getStorage<CashbookEntry[]>(STORAGE_KEYS.cashbook, []);
    const target = all.find(e => e.id === id);
    this.setStorage(STORAGE_KEYS.cashbook, all.filter(e => e.id !== id));
    if (!skipCloudPush) {
      syncService.deleteCashbookEntry(id, target?.userId);
    }
  }

  setCashbookEntries(userId: string, incoming: CashbookEntry[]): void {
    const all = this.getStorage<CashbookEntry[]>(STORAGE_KEYS.cashbook, []);
    const others = all.filter(e => e.userId !== userId);
    this.setStorage(STORAGE_KEYS.cashbook, [...others, ...incoming]);
  }

  // =========================================================================
  // CACHE PURGE ON LOGOUT
  // =========================================================================

  clearUserCache(userId: string): void {
    if (!userId) return;
    const customers = this.getStorage<CustomerEntity[]>(STORAGE_KEYS.customers, []);
    this.setStorage(STORAGE_KEYS.customers, customers.filter(c => c.userId !== userId), true);

    const dues = this.getStorage<DueEntity[]>(STORAGE_KEYS.dues, []);
    this.setStorage(STORAGE_KEYS.dues, dues.filter(d => d.userId !== userId), true);

    const invoices = this.getStorage<InvoiceEntity[]>(STORAGE_KEYS.invoices, []);
    this.setStorage(STORAGE_KEYS.invoices, invoices.filter(i => i.userId !== userId), true);

    const payments = this.getStorage<PaymentRecordEntity[]>(STORAGE_KEYS.payments, []);
    this.setStorage(STORAGE_KEYS.payments, payments.filter(p => p.userId !== userId), true);

    const cashbook = this.getStorage<CashbookEntry[]>(STORAGE_KEYS.cashbook, []);
    this.setStorage(STORAGE_KEYS.cashbook, cashbook.filter(e => e.userId !== userId), true);

    this.broadcastUpdate('', '*');
    this.notifyChange('*');
  }
}

export const db = new LocalDatabase();
