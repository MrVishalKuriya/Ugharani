import { CustomerEntity, DueEntity, PaymentRecordEntity, ProfileEntity, UserAccount } from '../../types';

const DB_NAME = 'ugharani_web_db';
const DB_VERSION = 1;

export const DEMO_ACCOUNTS: UserAccount[] = [
  {
    id: 'usr_vishal_google',
    email: 'vishalpravinbhai6@gmail.com',
    displayName: 'Vishal Patel',
    photoUrl: 'https://lh3.googleusercontent.com/a/default-user=s120-c',
    authProvider: 'GOOGLE',
    businessName: 'શ્રી ગણેશ ટેક્સટાઇલ્સ (Shri Ganesh Textiles)',
    upiId: 'vishal.patel@okhdfcbank',
  },
  {
    id: 'usr_client_new',
    email: 'rajesh.textiles@gmail.com',
    displayName: 'Rajesh Shah',
    photoUrl: 'https://lh3.googleusercontent.com/a/default-user=s120-c',
    authProvider: 'GOOGLE',
    businessName: 'શાહ ફેબ્રિક્સ (Shah Fabrics)',
    upiId: 'rajesh.shah@okhdfcbank',
  },
];

export const INITIAL_CUSTOMERS: CustomerEntity[] = [
  {
    id: 'cust_01',
    userId: 'usr_vishal_google',
    name: 'ભાવેશભાઈ પટેલ (Bhavesh Patel)',
    whatsappNumber: '+919876543210',
    notes: 'સુરત સાડી સપ્લાય - દર મહિને 10 તારીખે હિસાબ',
    createdAt: '2026-03-01',
  },
  {
    id: 'cust_02',
    userId: 'usr_vishal_google',
    name: 'કીર્તિભાઈ મહેતા (Kirti Mehta)',
    whatsappNumber: '+919825012345',
    notes: 'અમદાવાદ હોલસેલ - કોટન ડ્રેસ મટીરીયલ',
    createdAt: '2026-03-05',
  },
  {
    id: 'cust_03',
    userId: 'usr_vishal_google',
    name: 'સંજય ટેડ્રિંગ (Sanjay Trading Co)',
    whatsappNumber: '+919909099090',
    notes: 'રાજકોટ એજન્સી',
    createdAt: '2026-03-10',
  },
];

export const INITIAL_DUES: DueEntity[] = [
  {
    id: 'due_01',
    userId: 'usr_vishal_google',
    customerId: 'cust_01',
    customerName: 'ભાવેશભાઈ પટેલ (Bhavesh Patel)',
    customerPhone: '+919876543210',
    amountInRupees: 28500,
    transactionType: 'GIVE',
    description: 'પ્યોર સિલ્ક સાડી 40 નંગ - બિલ #1042',
    dueDate: '2026-04-15',
    status: 'pending',
    transactionRef: 'UGHR20260401',
    createdAt: '2026-04-01',
  },
  {
    id: 'due_02',
    userId: 'usr_vishal_google',
    customerId: 'cust_02',
    customerName: 'કીર્તિભાઈ મહેતા (Kirti Mehta)',
    customerPhone: '+919825012345',
    amountInRupees: 14200,
    transactionType: 'GIVE',
    description: 'કોટન પ્રિન્ટેડ કુર્તી લોટ - બિલ #1089',
    dueDate: '2026-03-25',
    status: 'overdue',
    transactionRef: 'UGHR20260320',
    createdAt: '2026-03-20',
  },
  {
    id: 'due_03',
    userId: 'usr_vishal_google',
    customerId: 'cust_03',
    customerName: 'સંજય ટેડ્રિંગ (Sanjay Trading Co)',
    customerPhone: '+919909099090',
    amountInRupees: 6500,
    transactionType: 'GET',
    description: 'પેકિંગ બોક્સ એડવાન્સ ચુકવણી',
    dueDate: '2026-04-20',
    status: 'pending',
    transactionRef: 'UGHR20260405',
    createdAt: '2026-04-05',
  },
];

export const INITIAL_PAYMENTS: PaymentRecordEntity[] = [
  {
    id: 'pay_01',
    userId: 'usr_vishal_google',
    customerId: 'cust_01',
    customerName: 'ભાવેશભાઈ પટેલ',
    customerPhone: '+919876543210',
    amountRupees: 10000,
    paymentMethod: 'UPI',
    verificationStatus: 'VERIFIED_RECEIVED',
    bankReferenceNumber: '612345678901',
    date: '2026-04-02',
    notes: 'Google Pay UPI QR દ્વારા સફળ ચુકવણી',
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

  // Users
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

  // Customers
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

  // Payments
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
}

export const db = new LocalDatabase();
