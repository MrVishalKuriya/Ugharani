import { 
  CustomerEntity, 
  DueEntity, 
  InvoiceEntity, 
  PaymentRecordEntity, 
  UserAccount 
} from '../../types';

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

  private setStorage<T>(key: string, value: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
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
  }

  deleteCustomer(id: string): void {
    const all = this.getStorage<CustomerEntity[]>('ugharani_customers', INITIAL_CUSTOMERS);
    this.setStorage('ugharani_customers', all.filter(c => c.id !== id));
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
    
    // Also remove matching due
    const allDues = this.getStorage<DueEntity[]>('ugharani_dues', INITIAL_DUES);
    this.setStorage('ugharani_dues', allDues.filter(d => d.invoiceId !== id));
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
  }

  deleteDue(id: string): void {
    const all = this.getStorage<DueEntity[]>('ugharani_dues', INITIAL_DUES);
    this.setStorage('ugharani_dues', all.filter(d => d.id !== id));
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
  }

  deletePayment(id: string): void {
    const all = this.getStorage<PaymentRecordEntity[]>('ugharani_payments', INITIAL_PAYMENTS);
    this.setStorage('ugharani_payments', all.filter(p => p.id !== id));
  }
}

export const db = new LocalDatabase();
