import fs from 'fs';
import path from 'path';
import { supabase } from './supabase';
import { cache } from './redis';

const DATA_DIR = path.resolve(process.cwd(), 'server/data');
const DATA_FILE = path.join(DATA_DIR, 'db.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

export interface BackendCustomer {
  id: string;
  user_id: string;
  name: string;
  whatsapp_number: string;
  notes?: string;
  gstin?: string;
  address?: string;
  created_at: string;
}

export interface BackendDue {
  id: string;
  user_id: string;
  customer_id: string;
  customer_name: string;
  customer_phone: string;
  amount_in_rupees: number;
  transaction_type: 'GIVE' | 'GET';
  description: string;
  due_date: string;
  status: 'pending' | 'overdue' | 'paid';
  transaction_ref: string;
  created_at: string;
}

export interface BackendPayment {
  id: string;
  user_id: string;
  customer_id?: string;
  customer_name?: string;
  customer_phone?: string;
  amount_rupees: number;
  payment_method: 'UPI' | 'NEFT' | 'RTGS' | 'IMPS' | 'CHEQUE' | 'CASH';
  verification_status: 'VERIFIED_RECEIVED' | 'PENDING_BANK_RECONCILIATION' | 'FAILED_REJECTED';
  bank_reference_number: string;
  date: string;
  notes?: string;
  created_at: string;
}

export interface BackendInvoice {
  id: string;
  user_id: string;
  invoice_number: string;
  customer_id: string;
  customer_name: string;
  customer_phone: string;
  items: Array<{
    description: string;
    quantity: number;
    rate: number;
    amount: number;
  }>;
  subtotal: number;
  gst_rate: number;
  gst_amount: number;
  total_amount: number;
  due_date: string;
  created_at: string;
  status: 'UNPAID' | 'PAID' | 'PARTIAL';
  notes?: string;
}

interface DatabaseSchema {
  customers: BackendCustomer[];
  dues: BackendDue[];
  payments: BackendPayment[];
  invoices: BackendInvoice[];
}

const INITIAL_DATA: DatabaseSchema = {
  customers: [
    {
      id: 'cust_01',
      user_id: 'usr_vishal_google',
      name: 'ભાવેશભાઈ પટેલ (Bhavesh Patel)',
      whatsapp_number: '+919876543210',
      notes: 'સુરત સાડી સપ્લાય - દર મહિને 10 તારીખે હિસાબ',
      created_at: '2026-03-01',
    },
    {
      id: 'cust_02',
      user_id: 'usr_vishal_google',
      name: 'કીર્તિભાઈ મહેતા (Kirti Mehta)',
      whatsapp_number: '+919825012345',
      notes: 'અમદાવાદ હોલસેલ - કોટન ડ્રેસ મટીરીયલ',
      created_at: '2026-03-05',
    },
    {
      id: 'cust_03',
      user_id: 'usr_vishal_google',
      name: 'સંજય ટેડ્રિંગ (Sanjay Trading Co)',
      whatsapp_number: '+919909099090',
      notes: 'રાજકોટ એજન્સી',
      created_at: '2026-03-10',
    },
  ],
  dues: [
    {
      id: 'due_01',
      user_id: 'usr_vishal_google',
      customer_id: 'cust_01',
      customer_name: 'ભાવેશભાઈ પટેલ (Bhavesh Patel)',
      customer_phone: '+919876543210',
      amount_in_rupees: 28500,
      transaction_type: 'GIVE',
      description: 'પ્યોર સિલ્ક સાડી 40 નંગ - બિલ #1042',
      due_date: '2026-04-15',
      status: 'pending',
      transaction_ref: 'UGHR20260401',
      created_at: '2026-04-01',
    },
    {
      id: 'due_02',
      user_id: 'usr_vishal_google',
      customer_id: 'cust_02',
      customer_name: 'કીર્તિભાઈ મહેતા (Kirti Mehta)',
      customer_phone: '+919825012345',
      amount_in_rupees: 14200,
      transaction_type: 'GIVE',
      description: 'કોટન પ્રિન્ટેડ કુર્તી લોટ - બિલ #1089',
      due_date: '2026-03-25',
      status: 'overdue',
      transaction_ref: 'UGHR20260320',
      created_at: '2026-03-20',
    },
    {
      id: 'due_03',
      user_id: 'usr_vishal_google',
      customer_id: 'cust_03',
      customer_name: 'સંજય ટેડ્રિંગ (Sanjay Trading Co)',
      customer_phone: '+919909099090',
      amount_in_rupees: 8000,
      transaction_type: 'GET',
      description: 'પેકિંગ બોક્સ એડવાન્સ ચુકવણી',
      due_date: '2026-04-10',
      status: 'pending',
      transaction_ref: 'UGHR20260405',
      created_at: '2026-04-05',
    },
  ],
  payments: [
    {
      id: 'pay_01',
      user_id: 'usr_vishal_google',
      customer_id: 'cust_01',
      customer_name: 'ભાવેશભાઈ પટેલ',
      customer_phone: '+919876543210',
      amount_rupees: 10000,
      payment_method: 'UPI',
      verification_status: 'VERIFIED_RECEIVED',
      bank_reference_number: '612345678901',
      date: '2026-04-02',
      notes: 'Google Pay UPI QR દ્વારા સફળ ચુકવણી',
      created_at: '2026-04-02',
    },
  ],
  invoices: [],
};

class BackendDatabase {
  private data: DatabaseSchema;

  constructor() {
    this.data = this.loadFromFile();
  }

  private loadFromFile(): DatabaseSchema {
    try {
      if (fs.existsSync(DATA_FILE)) {
        const raw = fs.readFileSync(DATA_FILE, 'utf-8');
        return JSON.parse(raw);
      }
    } catch (e) {
      console.warn('[Backend DB] Notice loading file, initializing defaults:', e);
    }
    this.saveToFile(INITIAL_DATA);
    return INITIAL_DATA;
  }

  private saveToFile(data: DatabaseSchema) {
    try {
      fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
    } catch (e) {
      console.error('[Backend DB] Failed to persist data to disk:', e);
    }
  }

  // Safe non-blocking background sync with Supabase
  private async safeSupabaseOp(op: () => Promise<any>) {
    try {
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Supabase request timeout')), 1500)
      );
      await Promise.race([op(), timeoutPromise]);
    } catch {
      // Gracefully continue with local data store
    }
  }

  // --- Customers ---
  getCustomers(userId?: string): BackendCustomer[] {
    if (!userId) return this.data.customers;
    return this.data.customers.filter(c => c.user_id === userId || c.user_id === 'usr_vishal_google');
  }

  saveCustomer(customer: BackendCustomer): BackendCustomer {
    const idx = this.data.customers.findIndex(c => c.id === customer.id);
    if (idx >= 0) {
      this.data.customers[idx] = customer;
    } else {
      this.data.customers.unshift(customer);
    }
    this.saveToFile(this.data);
    cache.del(`customers:${customer.user_id}`);

    // Async background sync with Supabase
    this.safeSupabaseOp(async () => {
      await supabase.from('customers').upsert([customer]);
    });

    return customer;
  }

  deleteCustomer(id: string, userId: string): boolean {
    const initialLen = this.data.customers.length;
    this.data.customers = this.data.customers.filter(c => c.id !== id);
    if (this.data.customers.length !== initialLen) {
      this.saveToFile(this.data);
      cache.del(`customers:${userId}`);
      this.safeSupabaseOp(async () => {
        await supabase.from('customers').delete().eq('id', id);
      });
      return true;
    }
    return false;
  }

  // --- Dues ---
  getDues(userId?: string): BackendDue[] {
    if (!userId) return this.data.dues;
    return this.data.dues.filter(d => d.user_id === userId || d.user_id === 'usr_vishal_google');
  }

  saveDue(due: BackendDue): BackendDue {
    const idx = this.data.dues.findIndex(d => d.id === due.id);
    if (idx >= 0) {
      this.data.dues[idx] = due;
    } else {
      this.data.dues.unshift(due);
    }
    this.saveToFile(this.data);
    cache.del(`dues:${due.user_id}`);

    this.safeSupabaseOp(async () => {
      await supabase.from('dues').upsert([due]);
    });

    return due;
  }

  deleteDue(id: string, userId: string): boolean {
    const initialLen = this.data.dues.length;
    this.data.dues = this.data.dues.filter(d => d.id !== id);
    if (this.data.dues.length !== initialLen) {
      this.saveToFile(this.data);
      cache.del(`dues:${userId}`);
      this.safeSupabaseOp(async () => {
        await supabase.from('dues').delete().eq('id', id);
      });
      return true;
    }
    return false;
  }

  // --- Payments ---
  getPayments(userId?: string): BackendPayment[] {
    if (!userId) return this.data.payments;
    return this.data.payments.filter(p => p.user_id === userId || p.user_id === 'usr_vishal_google');
  }

  savePayment(payment: BackendPayment): BackendPayment {
    const idx = this.data.payments.findIndex(p => p.id === payment.id);
    if (idx >= 0) {
      this.data.payments[idx] = payment;
    } else {
      this.data.payments.unshift(payment);
    }
    this.saveToFile(this.data);
    cache.del(`payments:${payment.user_id}`);

    this.safeSupabaseOp(async () => {
      await supabase.from('payments').upsert([payment]);
    });

    return payment;
  }

  deletePayment(id: string, userId: string): boolean {
    const initialLen = this.data.payments.length;
    this.data.payments = this.data.payments.filter(p => p.id !== id);
    if (this.data.payments.length !== initialLen) {
      this.saveToFile(this.data);
      cache.del(`payments:${userId}`);
      this.safeSupabaseOp(async () => {
        await supabase.from('payments').delete().eq('id', id);
      });
      return true;
    }
    return false;
  }

  // --- Invoices ---
  getInvoices(userId?: string): BackendInvoice[] {
    if (!userId) return this.data.invoices;
    return this.data.invoices.filter(i => i.user_id === userId || i.user_id === 'usr_vishal_google');
  }

  saveInvoice(invoice: BackendInvoice): BackendInvoice {
    const idx = this.data.invoices.findIndex(i => i.id === invoice.id);
    if (idx >= 0) {
      this.data.invoices[idx] = invoice;
    } else {
      this.data.invoices.unshift(invoice);
    }
    this.saveToFile(this.data);
    cache.del(`invoices:${invoice.user_id}`);
    return invoice;
  }

  deleteInvoice(id: string, userId: string): boolean {
    const initialLen = this.data.invoices.length;
    this.data.invoices = this.data.invoices.filter(i => i.id !== id);
    if (this.data.invoices.length !== initialLen) {
      this.saveToFile(this.data);
      cache.del(`invoices:${userId}`);
      return true;
    }
    return false;
  }
}

export const backendDb = new BackendDatabase();
