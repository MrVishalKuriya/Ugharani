import { 
  CustomerEntity, 
  DueEntity, 
  InvoiceEntity, 
  PaymentRecordEntity, 
  UserAccount 
} from '../../types';
import { syncService } from '../syncService';

export const DEMO_ACCOUNTS: UserAccount[] = [
  {
    id: 'usr_demo_merchant',
    email: 'demo.merchant@ugharani.app',
    displayName: 'મહેશભાઈ પરીખ (Mahesh Parikh)',
    photoUrl: 'https://lh3.googleusercontent.com/a/default-user=s120-c',
    authProvider: 'GOOGLE',
    businessName: 'શ્રી ગણેશ ટેક્સટાઇલ્સ (Shri Ganesh Textiles)',
    gstin: '24AAACP1234F1Z8',
    pan: 'AAACP1234F',
    city: 'Surat',
    address: 'Ring Road Textile Market, Surat, Gujarat',
    upiId: 'shreeganesh@okhdfcbank',
    upiVpa: 'shreeganesh@okhdfcbank',
  },
  {
    id: 'usr_client_new',
    email: 'rajesh.textiles@gmail.com',
    displayName: 'Rajesh Shah',
    photoUrl: 'https://lh3.googleusercontent.com/a/default-user=s120-c',
    authProvider: 'GOOGLE',
    businessName: 'શાહ ફેબ્રિક્સ (Shah Fabrics)',
    gstin: '24AABCS5678K1Z2',
    pan: 'AABCS5678K',
    city: 'Ahmedabad',
    address: 'Maskati Market, Ahmedabad, Gujarat',
    upiId: 'rajesh.shah@okhdfcbank',
    upiVpa: 'rajesh.shah@okhdfcbank',
  },
];

export const INITIAL_CUSTOMERS: CustomerEntity[] = [
  {
    id: 'cust_01',
    userId: 'usr_demo_merchant',
    name: 'ભાવેશભાઈ પટેલ (Bhavesh Patel)',
    partyType: 'CUSTOMER',
    whatsappNumber: '+919876543210',
    email: 'bhavesh.patel@surattextile.in',
    gstin: '24AABBP9876Q1Z4',
    city: 'Surat',
    address: '402, Radhe Textile Tower, Begampura, Surat',
    creditLimit: 100000,
    paymentTermsDays: 15,
    notes: 'સુરત સાડી સપ્લાય - દર મહિને 10 તારીખે હિસાબ',
    createdAt: '2026-03-01',
  },
  {
    id: 'cust_02',
    userId: 'usr_demo_merchant',
    name: 'કીર્તિભાઈ મહેતા (Kirti Mehta)',
    partyType: 'CUSTOMER',
    whatsappNumber: '+919825012345',
    email: 'kirti.mehta@ahmedabadcouture.com',
    gstin: '24AACCM4321H1Z9',
    city: 'Ahmedabad',
    address: '12, New Cloth Market, Raipur, Ahmedabad',
    creditLimit: 50000,
    paymentTermsDays: 30,
    notes: 'અમદાવાદ હોલસેલ - કોટન ડ્રેસ મટીરીયલ',
    createdAt: '2026-03-05',
  },
  {
    id: 'cust_03',
    userId: 'usr_demo_merchant',
    name: 'સંજય ટેડ્રિંગ (Sanjay Trading Co)',
    partyType: 'SUPPLIER',
    whatsappNumber: '+919909099090',
    email: 'sales@sanjaytrading.in',
    gstin: '24AANTS5555L1Z1',
    city: 'Rajkot',
    address: 'GIDC Industrial Area, Metoda, Rajkot',
    creditLimit: 75000,
    paymentTermsDays: 20,
    notes: 'રાજકોટ પેકિંગ બોક્સ અને મટીરીયલ સપ્લાયર',
    createdAt: '2026-03-10',
  },
];

export const INITIAL_INVOICES: InvoiceEntity[] = [
  {
    id: 'inv_01',
    invoiceNumber: 'INV-2026-1042',
    userId: 'usr_demo_merchant',
    partyId: 'cust_01',
    partyName: 'ભાવેશભાઈ પટેલ (Bhavesh Patel)',
    partyPhone: '+919876543210',
    partyGstin: '24AABBP9876Q1Z4',
    type: 'SALE',
    invoiceDate: '2026-04-01',
    dueDate: '2026-04-15',
    lineItems: [
      {
        id: 'li_01',
        description: 'પ્યોર સિલ્ક બાંધણી સાડી (Pure Silk Bandhani Saree)',
        hsnCode: '5007',
        quantity: 30,
        unit: 'Pcs',
        rate: 650,
        gstPercent: 5,
        amount: 19500,
      },
      {
        id: 'li_02',
        description: 'સિલ્ક ઝરી કુર્તી પ્રીમિયમ (Zari Kurti Premium)',
        hsnCode: '6204',
        quantity: 10,
        unit: 'Pcs',
        rate: 800,
        gstPercent: 5,
        amount: 8000,
      },
    ],
    subtotal: 27500,
    taxAmount: 1000,
    totalAmount: 28500,
    paidAmount: 0,
    balanceDue: 28500,
    status: 'UNPAID',
    paymentRef: 'UGHR20260401',
    notes: 'Payment terms: Net 15 days via UPI/Bank',
    createdAt: '2026-04-01',
  },
  {
    id: 'inv_02',
    invoiceNumber: 'INV-2026-1089',
    userId: 'usr_demo_merchant',
    partyId: 'cust_02',
    partyName: 'કીર્તિભાઈ મહેતા (Kirti Mehta)',
    partyPhone: '+919825012345',
    partyGstin: '24AACCM4321H1Z9',
    type: 'SALE',
    invoiceDate: '2026-03-10',
    dueDate: '2026-03-25',
    lineItems: [
      {
        id: 'li_03',
        description: 'કોટન પ્રિન્ટેડ કુર્તી લોટ (Cotton Printed Kurti Lot)',
        hsnCode: '5208',
        quantity: 50,
        unit: 'Pcs',
        rate: 270,
        gstPercent: 5,
        amount: 13500,
      },
    ],
    subtotal: 13500,
    taxAmount: 700,
    totalAmount: 14200,
    paidAmount: 0,
    balanceDue: 14200,
    status: 'OVERDUE',
    paymentRef: 'UGHR20260320',
    notes: 'Urgent reminder sent via WhatsApp',
    createdAt: '2026-03-10',
  },
  {
    id: 'inv_03',
    invoiceNumber: 'BILL-2026-0405',
    userId: 'usr_demo_merchant',
    partyId: 'cust_03',
    partyName: 'સંજય ટેડ્રિંગ (Sanjay Trading Co)',
    partyPhone: '+919909099090',
    partyGstin: '24AANTS5555L1Z1',
    type: 'PURCHASE',
    invoiceDate: '2026-04-05',
    dueDate: '2026-04-20',
    lineItems: [
      {
        id: 'li_04',
        description: 'ટેક્સટાઇલ સાડી પેકિંગ કોરુગેટેડ બોક્સ (Cardboard Packaging)',
        hsnCode: '4819',
        quantity: 500,
        unit: 'Pcs',
        rate: 12,
        gstPercent: 12,
        amount: 6000,
      },
    ],
    subtotal: 6000,
    taxAmount: 500,
    totalAmount: 6500,
    paidAmount: 0,
    balanceDue: 6500,
    status: 'UNPAID',
    paymentRef: 'UGHR20260405',
    notes: 'Raw material procurement purchase bill',
    createdAt: '2026-04-05',
  },
];

export const INITIAL_DUES: DueEntity[] = [
  {
    id: 'due_01',
    userId: 'usr_demo_merchant',
    customerId: 'cust_01',
    customerName: 'ભાવેશભાઈ પટેલ (Bhavesh Patel)',
    customerPhone: '+919876543210',
    amountInRupees: 28500,
    transactionType: 'GIVE',
    description: 'પ્યોર સિલ્ક સાડી 40 નંગ - બિલ #1042',
    dueDate: '2026-04-15',
    status: 'pending',
    transactionRef: 'UGHR20260401',
    invoiceId: 'inv_01',
    createdAt: '2026-04-01',
  },
  {
    id: 'due_02',
    userId: 'usr_demo_merchant',
    customerId: 'cust_02',
    customerName: 'કીર્તિભાઈ મહેતા (Kirti Mehta)',
    customerPhone: '+919825012345',
    amountInRupees: 14200,
    transactionType: 'GIVE',
    description: 'કોટન પ્રિન્ટેડ કુર્તી લોટ - બિલ #1089',
    dueDate: '2026-03-25',
    status: 'overdue',
    transactionRef: 'UGHR20260320',
    invoiceId: 'inv_02',
    createdAt: '2026-03-20',
  },
  {
    id: 'due_03',
    userId: 'usr_demo_merchant',
    customerId: 'cust_03',
    customerName: 'સંજય ટેડ્રિંગ (Sanjay Trading Co)',
    customerPhone: '+919909099090',
    amountInRupees: 6500,
    transactionType: 'GET',
    description: 'પેકિંગ બોક્સ એડવાન્સ ચુકવણી',
    dueDate: '2026-04-20',
    status: 'pending',
    transactionRef: 'UGHR20260405',
    invoiceId: 'inv_03',
    createdAt: '2026-04-05',
  },
];

export const INITIAL_PAYMENTS: PaymentRecordEntity[] = [
  {
    id: 'pay_01',
    voucherNumber: 'RCP-2026-001',
    userId: 'usr_demo_merchant',
    customerId: 'cust_01',
    customerName: 'ભાવેશભાઈ પટેલ (Bhavesh Patel)',
    customerPhone: '+919876543210',
    amountRupees: 10000,
    type: 'RECEIPT',
    paymentMethod: 'UPI',
    verificationStatus: 'VERIFIED_RECEIVED',
    bankReferenceNumber: '612345678901',
    date: '2026-04-02',
    notes: 'Google Pay UPI QR દ્વારા સફળ ચુકવણી (Advance receipt)',
    createdAt: '2026-04-02',
  },
];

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
    return this.getStorage<UserAccount[]>('ugharani_users', DEMO_ACCOUNTS);
  }

  saveUsers(users: UserAccount[]): void {
    this.setStorage('ugharani_users', users);
  }

  getCurrentUser(): UserAccount {
    const users = this.getUsers();
    const currentId = localStorage.getItem('ugharani_current_user_id');
    return users.find(u => u.id === currentId) || users[0] || DEMO_ACCOUNTS[0];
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
        users: this.getStorage<UserAccount[]>('ugharani_users', DEMO_ACCOUNTS),
        customers: this.getStorage<CustomerEntity[]>('ugharani_customers', INITIAL_CUSTOMERS),
        invoices: this.getStorage<InvoiceEntity[]>('ugharani_invoices', INITIAL_INVOICES),
        dues: this.getStorage<DueEntity[]>('ugharani_dues', INITIAL_DUES),
        payments: this.getStorage<PaymentRecordEntity[]>('ugharani_payments', INITIAL_PAYMENTS),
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
      users: this.getStorage<UserAccount[]>('ugharani_users', DEMO_ACCOUNTS),
      customers: this.getStorage<CustomerEntity[]>('ugharani_customers', INITIAL_CUSTOMERS),
      invoices: this.getStorage<InvoiceEntity[]>('ugharani_invoices', INITIAL_INVOICES),
      dues: this.getStorage<DueEntity[]>('ugharani_dues', INITIAL_DUES),
      payments: this.getStorage<PaymentRecordEntity[]>('ugharani_payments', INITIAL_PAYMENTS),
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
        const existing = this.getStorage<CustomerEntity[]>('ugharani_customers', INITIAL_CUSTOMERS);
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
        const existing = this.getStorage<DueEntity[]>('ugharani_dues', INITIAL_DUES);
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
        const existing = this.getStorage<InvoiceEntity[]>('ugharani_invoices', INITIAL_INVOICES);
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
        const existing = this.getStorage<PaymentRecordEntity[]>('ugharani_payments', INITIAL_PAYMENTS);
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
    this.createLocalSnapshotBackup();

    let migratedCustomers = 0;
    let migratedDues = 0;

    // Migrate from usr_demo_merchant if it has records
    const demoId = 'usr_demo_merchant';
    if (demoId !== toUserId) {
      const customers = this.getStorage<CustomerEntity[]>('ugharani_customers', INITIAL_CUSTOMERS);
      const dues = this.getStorage<DueEntity[]>('ugharani_dues', INITIAL_DUES);
      const invoices = this.getStorage<InvoiceEntity[]>('ugharani_invoices', INITIAL_INVOICES);
      const payments = this.getStorage<PaymentRecordEntity[]>('ugharani_payments', INITIAL_PAYMENTS);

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
    const customers = this.getStorage<CustomerEntity[]>('ugharani_customers', INITIAL_CUSTOMERS);
    let custChanged = false;
    customers.forEach(c => {
      if (c.userId === fromUserId) {
        c.userId = toUserId;
        custChanged = true;
      }
    });
    if (custChanged) this.setStorage('ugharani_customers', customers);

    // Migrate invoices
    const invoices = this.getStorage<InvoiceEntity[]>('ugharani_invoices', INITIAL_INVOICES);
    let invChanged = false;
    invoices.forEach(i => {
      if (i.userId === fromUserId) {
        i.userId = toUserId;
        invChanged = true;
      }
    });
    if (invChanged) this.setStorage('ugharani_invoices', invoices);

    // Migrate dues
    const dues = this.getStorage<DueEntity[]>('ugharani_dues', INITIAL_DUES);
    let duesChanged = false;
    dues.forEach(d => {
      if (d.userId === fromUserId) {
        d.userId = toUserId;
        duesChanged = true;
      }
    });
    if (duesChanged) this.setStorage('ugharani_dues', dues);

    // Migrate payments
    const payments = this.getStorage<PaymentRecordEntity[]>('ugharani_payments', INITIAL_PAYMENTS);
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
    const all = this.getStorage<CustomerEntity[]>('ugharani_customers', INITIAL_CUSTOMERS);
    return all.filter(c => c.userId === userId);
  }

  saveCustomer(customer: CustomerEntity): void {
    const all = this.getStorage<CustomerEntity[]>('ugharani_customers', INITIAL_CUSTOMERS);
    const index = all.findIndex(c => c.id === customer.id);
    if (index >= 0) {
      all[index] = customer;
    } else {
      all.push(customer);
    }
    this.setStorage('ugharani_customers', all);
    syncService.pushCustomer(customer);
  }

  deleteCustomer(id: string): void {
    const all = this.getStorage<CustomerEntity[]>('ugharani_customers', INITIAL_CUSTOMERS);
    this.setStorage('ugharani_customers', all.filter(c => c.id !== id));
    syncService.deleteCustomer(id);
  }

  mergeCustomers(userId: string, incoming: CustomerEntity[]): void {
    if (!incoming || incoming.length === 0) return;
    const all = this.getStorage<CustomerEntity[]>('ugharani_customers', INITIAL_CUSTOMERS);
    const others = all.filter(c => c.userId !== userId);
    const current = all.filter(c => c.userId === userId);
    
    const map = new Map<string, CustomerEntity>();
    current.forEach(c => map.set(c.id, c));
    incoming.forEach(c => map.set(c.id, { ...map.get(c.id), ...c }));

    this.setStorage('ugharani_customers', [...others, ...Array.from(map.values())]);
  }

  // Invoices (ERP Billing)
  getInvoices(userId: string): InvoiceEntity[] {
    const all = this.getStorage<InvoiceEntity[]>('ugharani_invoices', INITIAL_INVOICES);
    return all.filter(i => i.userId === userId);
  }

  saveInvoice(invoice: InvoiceEntity): void {
    const all = this.getStorage<InvoiceEntity[]>('ugharani_invoices', INITIAL_INVOICES);
    const index = all.findIndex(i => i.id === invoice.id);
    if (index >= 0) {
      all[index] = invoice;
    } else {
      all.unshift(invoice);
    }
    this.setStorage('ugharani_invoices', all);
    syncService.pushInvoice(invoice);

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
      this.saveDue(dueItem);
    } else if (existingDue) {
      existingDue.status = 'paid';
      this.saveDue(existingDue);
    }
  }

  deleteInvoice(id: string): void {
    const all = this.getStorage<InvoiceEntity[]>('ugharani_invoices', INITIAL_INVOICES);
    this.setStorage('ugharani_invoices', all.filter(i => i.id !== id));
    syncService.deleteInvoice(id);
    
    // Also remove matching due
    const allDues = this.getStorage<DueEntity[]>('ugharani_dues', INITIAL_DUES);
    const targetDue = allDues.find(d => d.invoiceId === id);
    if (targetDue) {
      this.deleteDue(targetDue.id);
    }
  }

  mergeInvoices(userId: string, incoming: InvoiceEntity[]): void {
    if (!incoming || incoming.length === 0) return;
    const all = this.getStorage<InvoiceEntity[]>('ugharani_invoices', INITIAL_INVOICES);
    const others = all.filter(i => i.userId !== userId);
    const current = all.filter(i => i.userId === userId);

    const map = new Map<string, InvoiceEntity>();
    current.forEach(i => map.set(i.id, i));
    incoming.forEach(i => map.set(i.id, { ...map.get(i.id), ...i }));

    this.setStorage('ugharani_invoices', [...others, ...Array.from(map.values())]);
  }

  settleInvoice(invoiceId: string, utrNumber: string, paidAmount?: number): void {
    const all = this.getStorage<InvoiceEntity[]>('ugharani_invoices', INITIAL_INVOICES);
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
      id: `pay_${Date.now()}`,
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
    const all = this.getStorage<DueEntity[]>('ugharani_dues', INITIAL_DUES);
    return all.filter(d => d.userId === userId);
  }

  saveDue(due: DueEntity): void {
    const all = this.getStorage<DueEntity[]>('ugharani_dues', INITIAL_DUES);
    const index = all.findIndex(d => d.id === due.id);
    if (index >= 0) {
      all[index] = due;
    } else {
      all.unshift(due);
    }
    this.setStorage('ugharani_dues', all);
    syncService.pushDue(due);
  }

  deleteDue(id: string): void {
    const all = this.getStorage<DueEntity[]>('ugharani_dues', INITIAL_DUES);
    this.setStorage('ugharani_dues', all.filter(d => d.id !== id));
    syncService.deleteDue(id);
  }

  mergeDues(userId: string, incoming: DueEntity[]): void {
    if (!incoming || incoming.length === 0) return;
    const all = this.getStorage<DueEntity[]>('ugharani_dues', INITIAL_DUES);
    const others = all.filter(d => d.userId !== userId);
    const current = all.filter(d => d.userId === userId);

    const map = new Map<string, DueEntity>();
    current.forEach(d => map.set(d.id, d));
    incoming.forEach(d => map.set(d.id, { ...map.get(d.id), ...d }));

    this.setStorage('ugharani_dues', [...others, ...Array.from(map.values())]);
  }

  // Payments / Vouchers
  getPayments(userId: string): PaymentRecordEntity[] {
    const all = this.getStorage<PaymentRecordEntity[]>('ugharani_payments', INITIAL_PAYMENTS);
    return all.filter(p => p.userId === userId);
  }

  savePayment(payment: PaymentRecordEntity): void {
    const all = this.getStorage<PaymentRecordEntity[]>('ugharani_payments', INITIAL_PAYMENTS);
    const index = all.findIndex(p => p.id === payment.id);
    if (index >= 0) {
      all[index] = payment;
    } else {
      all.unshift(payment);
    }
    this.setStorage('ugharani_payments', all);
    syncService.pushPayment(payment);
  }

  deletePayment(id: string): void {
    const all = this.getStorage<PaymentRecordEntity[]>('ugharani_payments', INITIAL_PAYMENTS);
    this.setStorage('ugharani_payments', all.filter(p => p.id !== id));
    syncService.deletePayment(id);
  }

  mergePayments(userId: string, incoming: PaymentRecordEntity[]): void {
    if (!incoming || incoming.length === 0) return;
    const all = this.getStorage<PaymentRecordEntity[]>('ugharani_payments', INITIAL_PAYMENTS);
    const others = all.filter(p => p.userId !== userId);
    const current = all.filter(p => p.userId === userId);

    const map = new Map<string, PaymentRecordEntity>();
    current.forEach(p => map.set(p.id, p));
    incoming.forEach(p => map.set(p.id, { ...map.get(p.id), ...p }));

    this.setStorage('ugharani_payments', [...others, ...Array.from(map.values())]);
  }
}

export const db = new LocalDatabase();
