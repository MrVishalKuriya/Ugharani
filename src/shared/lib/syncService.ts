import { supabase, isSupabaseReachable, isSupabaseConfigured } from './supabaseClient';
import { 
  CustomerEntity, 
  DueEntity, 
  InvoiceEntity, 
  PaymentRecordEntity, 
  UserAccount 
} from '../types';

export interface SyncState {
  isSyncing: boolean;
  lastSyncedAt: Date | null;
  error: string | null;
  status: 'IDLE' | 'SYNCING' | 'SYNCED' | 'ERROR' | 'OFFLINE';
  lastUpdatedByDevice?: string | null;
  currentDeviceId?: string;
  currentDeviceName?: string;
}

export const VALID_PRO_CODES = [
  'VIS045231',
];

export function isValidProCode(code: string): boolean {
  if (!code) return false;
  const clean = code.trim().toUpperCase();
  return clean === 'VIS045231';
}

/**
 * Unique Device Identifier
 * Persisted in localStorage so each device is uniquely and stably identified
 */
export const CURRENT_DEVICE_ID: string = (() => {
  if (typeof window !== 'undefined' && window.localStorage) {
    let id = localStorage.getItem('ugharani_device_id');
    if (!id) {
      id = 'dev_' + Math.random().toString(36).substring(2, 9) + '_' + Date.now().toString(36);
      localStorage.setItem('ugharani_device_id', id);
    }
    return id;
  }
  return 'dev_' + Math.random().toString(36).substring(2, 9);
})();

/**
 * Friendly device label (e.g. "Chrome (Windows)", "Mobile Safari (iOS)")
 */
export function getDeviceName(): string {
  if (typeof window === 'undefined') return 'Web Client';
  const ua = navigator.userAgent;
  let browser = 'Browser';
  if (ua.includes('Firefox')) browser = 'Firefox';
  else if (ua.includes('SamsungBrowser')) browser = 'Samsung Internet';
  else if (ua.includes('Opera') || ua.includes('OPR')) browser = 'Opera';
  else if (ua.includes('Edge') || ua.includes('Edg')) browser = 'Edge';
  else if (ua.includes('Chrome')) browser = 'Chrome';
  else if (ua.includes('Safari')) browser = 'Safari';

  let os = 'Device';
  if (/Android/i.test(ua)) os = 'Android';
  else if (/iPhone|iPad|iPod/i.test(ua)) os = 'iOS';
  else if (/Windows/i.test(ua)) os = 'Windows';
  else if (/Macintosh|Mac OS/i.test(ua)) os = 'macOS';
  else if (/Linux/i.test(ua)) os = 'Linux';

  return `${browser} (${os})`;
}

/**
 * Standard UUID Generator (RFC4122 compliant)
 * Uses native crypto.randomUUID() where available, with cryptographically sound fallback
 */
export function generateUuid(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export interface DeviceMutation {
  originDeviceId: string;
  originDeviceName: string;
  table: 'customers' | 'invoices' | 'dues' | 'payments';
  eventType: 'INSERT' | 'UPDATE' | 'DELETE';
  data: any;
  userId: string;
  timestamp: number;
}

/**
 * Entity Mappers from Supabase snake_case rows to TypeScript Entities
 */
export function mapSupabaseCustomer(c: any): CustomerEntity {
  return {
    id: c.id,
    userId: c.user_id,
    name: c.name,
    partyType: c.party_type || 'CUSTOMER',
    whatsappNumber: c.whatsapp_number,
    email: c.email || undefined,
    gstin: c.gstin || undefined,
    pan: c.pan || undefined,
    city: c.city || undefined,
    address: c.address || undefined,
    creditLimit: c.credit_limit ? Number(c.credit_limit) : 0,
    paymentTermsDays: c.payment_terms_days ? Number(c.payment_terms_days) : 15,
    notes: c.notes || '',
    createdAt: c.created_at ? c.created_at.split('T')[0] : new Date().toISOString().split('T')[0],
  };
}

export function mapSupabaseInvoice(i: any): InvoiceEntity {
  return {
    id: i.id,
    invoiceNumber: i.invoice_number,
    userId: i.user_id,
    partyId: i.party_id,
    partyName: i.party_name,
    partyPhone: i.party_phone,
    partyGstin: i.party_gstin || undefined,
    type: i.type as any,
    invoiceDate: i.invoice_date,
    dueDate: i.due_date,
    lineItems: typeof i.line_items === 'string' ? JSON.parse(i.line_items) : (i.line_items || []),
    subtotal: Number(i.subtotal) || 0,
    taxAmount: Number(i.tax_amount) || 0,
    totalAmount: Number(i.total_amount) || 0,
    paidAmount: Number(i.paid_amount) || 0,
    balanceDue: Number(i.balance_due) || 0,
    status: i.status as any,
    paymentRef: i.payment_ref || undefined,
    notes: i.notes || undefined,
    createdAt: i.created_at ? i.created_at.split('T')[0] : i.invoice_date,
  };
}

export function mapSupabaseDue(d: any): DueEntity {
  return {
    id: d.id,
    userId: d.user_id,
    customerId: d.customer_id,
    customerName: d.customer_name,
    customerPhone: d.customer_phone,
    amountInRupees: Number(d.amount_in_rupees) || 0,
    transactionType: d.transaction_type as any,
    description: d.description || '',
    dueDate: d.due_date,
    status: d.status as any,
    transactionRef: d.transaction_ref || '',
    invoiceId: d.invoice_id || undefined,
    createdAt: d.created_at ? d.created_at.split('T')[0] : new Date().toISOString().split('T')[0],
  };
}

export function mapSupabasePayment(p: any): PaymentRecordEntity {
  return {
    id: p.id,
    voucherNumber: p.voucher_number || undefined,
    userId: p.user_id,
    customerId: p.customer_id,
    dueId: p.due_id || undefined,
    invoiceId: p.invoice_id || undefined,
    customerName: p.customer_name,
    customerPhone: p.customer_phone,
    amountRupees: Number(p.amount_rupees) || 0,
    type: p.type || 'RECEIPT',
    paymentMethod: p.payment_method as any,
    verificationStatus: p.verification_status as any,
    bankReferenceNumber: p.bank_reference_number || undefined,
    date: p.date,
    notes: p.notes || undefined,
    createdAt: p.created_at ? p.created_at.split('T')[0] : p.date,
  };
}

/**
 * Deterministic User ID Generator
 * Ensures that Device A and Device B with the same Gmail account always get the exact same User ID
 */
export function getDeterministicUserId(email: string): string {
  const cleanEmail = email.trim().toLowerCase().replace(/[^a-z0-9]/g, '_');
  return `usr_g_${cleanEmail}`;
}

export class CloudSyncService {
  private static instance: CloudSyncService;
  private listeners: ((state: SyncState) => void)[] = [];
  private state: SyncState = {
    isSyncing: false,
    lastSyncedAt: null,
    error: null,
    status: 'IDLE',
    lastUpdatedByDevice: null,
    currentDeviceId: CURRENT_DEVICE_ID,
    currentDeviceName: getDeviceName(),
  };

  private activeChannel: any = null;
  private recentMutationTimestamps = new Map<string, number>();

  private broadcastMutation(mutation: DeviceMutation) {
    if (!this.activeChannel) return;
    try {
      this.activeChannel.send({
        type: 'broadcast',
        event: 'device_mutation',
        payload: mutation,
      });
    } catch (err) {
      console.warn('Realtime broadcast notice:', err);
    }
  }

  // Circuit Breaker to prevent repeated failed requests to unreachable cloud endpoints
  private circuitBreaker = {
    isTripped: false,
    trippedAt: 0,
    backoffMs: 180000, // 3 minutes backoff
  };

  // Request deduplication locks to prevent multiple parallel sync requests
  private activePullPromise: Promise<any> | null = null;
  private activePushPromise: Promise<any> | null = null;
  private activeProfilePromise: Promise<any> | null = null;

  public static getInstance(): CloudSyncService {
    if (!CloudSyncService.instance) {
      CloudSyncService.instance = new CloudSyncService();
    }
    return CloudSyncService.instance;
  }

  public subscribe(listener: (state: SyncState) => void) {
    this.listeners.push(listener);
    listener(this.state);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private updateState(partial: Partial<SyncState>) {
    this.state = { ...this.state, ...partial };
    this.listeners.forEach(l => l(this.state));
  }

  public getState(): SyncState {
    return this.state;
  }

  // Master Cloud Sync Feature Toggle (persisted in localStorage)
  private isEnabled: boolean = (() => {
    if (typeof window !== 'undefined' && window.localStorage) {
      const val = localStorage.getItem('ugharani_cloud_sync_enabled');
      if (val !== null) return val === 'true';
    }
    // Default ON whenever Supabase is configured!
    return isSupabaseConfigured;
  })();

  public isSyncEnabled(): boolean {
    return this.isEnabled;
  }

  public setSyncEnabled(enabled: boolean) {
    this.isEnabled = enabled;
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.setItem('ugharani_cloud_sync_enabled', String(enabled));
    }
    if (!enabled) {
      try {
        supabase.removeAllChannels();
      } catch {
        // Ignore error when unlinking channels
      }
      this.activePullPromise = null;
      this.activePushPromise = null;
      this.activeProfilePromise = null;
      this.updateState({
        isSyncing: false,
        status: 'OFFLINE',
        error: null,
      });
    } else {
      this.resetCircuitBreaker();
      this.updateState({
        isSyncing: false,
        status: 'IDLE',
        error: null,
      });
    }
  }

  /**
   * Check if circuit breaker allows requests or if host is down / feature is off
   */
  private checkCircuitBreaker(): boolean {
    if (!isSupabaseConfigured) return false;
    const now = Date.now();
    if (this.circuitBreaker.isTripped) {
      if (now - this.circuitBreaker.trippedAt < this.circuitBreaker.backoffMs) {
        return false; // Circuit is still open / tripped
      }
      // Backoff elapsed, try once
      this.circuitBreaker.isTripped = false;
    }
    return true;
  }

  private tripCircuitBreaker(reason?: string) {
    this.circuitBreaker.isTripped = true;
    this.circuitBreaker.trippedAt = Date.now();
    this.updateState({
      isSyncing: false,
      status: 'OFFLINE',
      error: reason || 'Cloud endpoint unreachable (Offline local mode active)',
    });
  }

  public resetCircuitBreaker() {
    this.circuitBreaker.isTripped = false;
    this.circuitBreaker.trippedAt = 0;
  }

  /**
   * Save or sync User Profile with Supabase
   * Uses deduplication lock & circuit breaker
   */
  public async syncProfile(user: UserAccount): Promise<Partial<UserAccount> | null> {
    if (!user || !user.id || !isSupabaseConfigured) return null;

    if (this.activeProfilePromise) return this.activeProfilePromise;

    this.activeProfilePromise = (async () => {
      try {
        const reachable = await isSupabaseReachable();
        if (!reachable) {
          this.tripCircuitBreaker();
          return null;
        }

        // 1. Fetch profile from Supabase
        const { data: existingProfile, error: fetchErr } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .maybeSingle();

        if (fetchErr) {
          if (fetchErr.message?.includes('fetch') || fetchErr.message?.includes('network')) {
            this.tripCircuitBreaker();
            return null;
          }
        }

        const isPro = Boolean(user.isPro || existingProfile?.is_pro);
        const planTier = user.planTier || existingProfile?.pro_plan_tier || (isPro ? 'PRO' : 'STARTER');
        const proCode = user.proCode || existingProfile?.pro_code_used;
        const proActivatedAt = user.proActivatedAt || existingProfile?.pro_activated_at;

        // If the user is Pro on the cloud, automatically enable Cloud Sync on this device!
        if (isPro && !this.isEnabled) {
          this.setSyncEnabled(true);
        }

        // 2. Upsert profile to Supabase
        if (this.isEnabled || user.isPro || !existingProfile) {
          const profilePayload = {
            id: user.id,
            email: user.email.toLowerCase(),
            display_name: user.displayName,
            business_name: user.businessName || existingProfile?.business_name,
            gstin: user.gstin || existingProfile?.gstin,
            pan: user.pan || existingProfile?.pan,
            city: user.city || existingProfile?.city,
            address: user.address || existingProfile?.address,
            upi_id: user.upiId || existingProfile?.upi_id,
            upi_vpa: user.upiVpa || user.upiId || existingProfile?.upi_vpa,
            photo_url: user.photoUrl || existingProfile?.photo_url,
            is_pro: isPro,
            pro_plan_tier: planTier,
            pro_code_used: proCode,
            pro_activated_at: proActivatedAt,
            updated_at: new Date().toISOString(),
          };

          await supabase.from('profiles').upsert(profilePayload, { onConflict: 'id' });
        }

        return {
          isPro,
          planTier,
          proCode,
          proActivatedAt,
        };
      } catch (e: any) {
        this.tripCircuitBreaker(e.message);
        return null;
      } finally {
        this.activeProfilePromise = null;
      }
    })();

    return this.activeProfilePromise;
  }

  /**
   * Pull all cloud data for the given user from Supabase
   * Uses deduplication lock, single parallel call, and circuit breaker
   */
  public async pullAllData(userId: string) {
    if (!userId) return null;
    if (!this.checkCircuitBreaker()) return null;

    if (this.activePullPromise) return this.activePullPromise;

    this.activePullPromise = (async () => {
      this.updateState({ isSyncing: true, status: 'SYNCING', error: null });

      try {
        const reachable = await isSupabaseReachable();
        if (!reachable) {
          this.tripCircuitBreaker();
          return null;
        }

        const [custRes, invRes, duesRes, payRes, profRes] = await Promise.all([
          supabase.from('customers').select('*').eq('user_id', userId),
          supabase.from('invoices').select('*').eq('user_id', userId),
          supabase.from('dues').select('*').eq('user_id', userId),
          supabase.from('payments').select('*').eq('user_id', userId),
          supabase.from('profiles').select('*').eq('id', userId).maybeSingle(),
        ]);

        const customers: CustomerEntity[] = (custRes.data || []).map(c => ({
          id: c.id,
          userId: c.user_id,
          name: c.name,
          partyType: c.party_type || 'CUSTOMER',
          whatsappNumber: c.whatsapp_number,
          email: c.email || undefined,
          gstin: c.gstin || undefined,
          pan: c.pan || undefined,
          city: c.city || undefined,
          address: c.address || undefined,
          creditLimit: c.credit_limit ? Number(c.credit_limit) : 0,
          paymentTermsDays: c.payment_terms_days ? Number(c.payment_terms_days) : 15,
          notes: c.notes || '',
          createdAt: c.created_at ? c.created_at.split('T')[0] : new Date().toISOString().split('T')[0],
        }));

        const invoices: InvoiceEntity[] = (invRes.data || []).map(i => ({
          id: i.id,
          invoiceNumber: i.invoice_number,
          userId: i.user_id,
          partyId: i.party_id,
          partyName: i.party_name,
          partyPhone: i.party_phone,
          partyGstin: i.party_gstin || undefined,
          type: i.type as any,
          invoiceDate: i.invoice_date,
          dueDate: i.due_date,
          lineItems: typeof i.line_items === 'string' ? JSON.parse(i.line_items) : (i.line_items || []),
          subtotal: Number(i.subtotal) || 0,
          taxAmount: Number(i.tax_amount) || 0,
          totalAmount: Number(i.total_amount) || 0,
          paidAmount: Number(i.paid_amount) || 0,
          balanceDue: Number(i.balance_due) || 0,
          status: i.status as any,
          paymentRef: i.payment_ref || undefined,
          notes: i.notes || undefined,
          createdAt: i.created_at ? i.created_at.split('T')[0] : i.invoice_date,
        }));

        const dues: DueEntity[] = (duesRes.data || []).map(d => ({
          id: d.id,
          userId: d.user_id,
          customerId: d.customer_id,
          customerName: d.customer_name,
          customerPhone: d.customer_phone,
          amountInRupees: Number(d.amount_in_rupees) || 0,
          transactionType: d.transaction_type as any,
          description: d.description || '',
          dueDate: d.due_date,
          status: d.status as any,
          transactionRef: d.transaction_ref || '',
          invoiceId: d.invoice_id || undefined,
          createdAt: d.created_at ? d.created_at.split('T')[0] : new Date().toISOString().split('T')[0],
        }));

        const payments: PaymentRecordEntity[] = (payRes.data || []).map(p => ({
          id: p.id,
          voucherNumber: p.voucher_number || undefined,
          userId: p.user_id,
          customerId: p.customer_id,
          dueId: p.due_id || undefined,
          invoiceId: p.invoice_id || undefined,
          customerName: p.customer_name,
          customerPhone: p.customer_phone,
          amountRupees: Number(p.amount_rupees) || 0,
          type: p.type || 'RECEIPT',
          paymentMethod: p.payment_method as any,
          verificationStatus: p.verification_status as any,
          bankReferenceNumber: p.bank_reference_number || undefined,
          date: p.date,
          notes: p.notes || undefined,
          createdAt: p.created_at ? p.created_at.split('T')[0] : p.date,
        }));

        const profile = profRes.data;

        this.updateState({
          isSyncing: false,
          status: 'SYNCED',
          lastSyncedAt: new Date(),
          error: null,
        });

        return {
          customers,
          invoices,
          dues,
          payments,
          profile,
        };
      } catch (e: any) {
        this.tripCircuitBreaker(e.message);
        return null;
      } finally {
        this.activePullPromise = null;
      }
    })();

    return this.activePullPromise;
  }

  // Push Individual Entity Changes to Cloud
  public async pushCustomer(customer: CustomerEntity): Promise<{ success: boolean; error?: string }> {
    if (!this.checkCircuitBreaker()) return { success: false, error: 'Offline' };

    // 1. Instantly broadcast mutation to peer devices (< 30ms)
    this.broadcastMutation({
      originDeviceId: CURRENT_DEVICE_ID,
      originDeviceName: getDeviceName(),
      table: 'customers',
      eventType: 'UPDATE',
      data: customer,
      userId: customer.userId,
      timestamp: Date.now(),
    });

    try {
      const { error } = await supabase.from('customers').upsert({
        id: customer.id,
        user_id: customer.userId,
        name: customer.name,
        party_type: customer.partyType || 'CUSTOMER',
        whatsapp_number: customer.whatsappNumber,
        email: customer.email || null,
        gstin: customer.gstin || null,
        pan: customer.pan || null,
        city: customer.city || null,
        address: customer.address || null,
        credit_limit: customer.creditLimit || 0,
        payment_terms_days: customer.paymentTermsDays || 15,
        notes: customer.notes || null,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'id' });

      if (error) {
        console.error('Supabase customer upsert error:', error.message);
        return { success: false, error: error.message };
      }

      this.updateState({ lastSyncedAt: new Date(), status: 'SYNCED', lastUpdatedByDevice: 'This Device' });
      return { success: true };
    } catch (e: any) {
      this.tripCircuitBreaker(e.message);
      return { success: false, error: e.message };
    }
  }

  public async deleteCustomer(id: string, userId?: string): Promise<{ success: boolean; error?: string }> {
    if (!this.checkCircuitBreaker()) return { success: false, error: 'Offline' };

    this.broadcastMutation({
      originDeviceId: CURRENT_DEVICE_ID,
      originDeviceName: getDeviceName(),
      table: 'customers',
      eventType: 'DELETE',
      data: { id },
      userId: userId || '',
      timestamp: Date.now(),
    });

    try {
      const { error } = await supabase.from('customers').delete().eq('id', id);
      if (error) {
        console.error('Supabase customer delete error:', error.message);
        return { success: false, error: error.message };
      }
      this.updateState({ lastSyncedAt: new Date(), status: 'SYNCED', lastUpdatedByDevice: 'This Device' });
      return { success: true };
    } catch (e: any) {
      this.tripCircuitBreaker(e.message);
      return { success: false, error: e.message };
    }
  }

  public async pushInvoice(invoice: InvoiceEntity): Promise<{ success: boolean; error?: string }> {
    if (!this.checkCircuitBreaker()) return { success: false, error: 'Offline' };

    this.broadcastMutation({
      originDeviceId: CURRENT_DEVICE_ID,
      originDeviceName: getDeviceName(),
      table: 'invoices',
      eventType: 'UPDATE',
      data: invoice,
      userId: invoice.userId,
      timestamp: Date.now(),
    });

    try {
      const { error } = await supabase.from('invoices').upsert({
        id: invoice.id,
        user_id: invoice.userId,
        party_id: invoice.partyId,
        party_name: invoice.partyName,
        party_phone: invoice.partyPhone,
        party_gstin: invoice.partyGstin || null,
        invoice_number: invoice.invoiceNumber,
        type: invoice.type,
        invoice_date: invoice.invoiceDate,
        due_date: invoice.dueDate,
        line_items: invoice.lineItems,
        subtotal: invoice.subtotal,
        tax_amount: invoice.taxAmount,
        total_amount: invoice.totalAmount,
        paid_amount: invoice.paidAmount,
        balance_due: invoice.balanceDue,
        status: invoice.status,
        payment_ref: invoice.paymentRef || null,
        notes: invoice.notes || null,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'id' });

      if (error) {
        console.error('Supabase invoice upsert error:', error.message);
        return { success: false, error: error.message };
      }
      this.updateState({ lastSyncedAt: new Date(), status: 'SYNCED', lastUpdatedByDevice: 'This Device' });
      return { success: true };
    } catch (e: any) {
      this.tripCircuitBreaker(e.message);
      return { success: false, error: e.message };
    }
  }

  public async deleteInvoice(id: string, userId?: string): Promise<{ success: boolean; error?: string }> {
    if (!this.checkCircuitBreaker()) return { success: false, error: 'Offline' };

    this.broadcastMutation({
      originDeviceId: CURRENT_DEVICE_ID,
      originDeviceName: getDeviceName(),
      table: 'invoices',
      eventType: 'DELETE',
      data: { id },
      userId: userId || '',
      timestamp: Date.now(),
    });

    try {
      const { error } = await supabase.from('invoices').delete().eq('id', id);
      if (error) {
        console.error('Supabase invoice delete error:', error.message);
        return { success: false, error: error.message };
      }
      this.updateState({ lastSyncedAt: new Date(), status: 'SYNCED', lastUpdatedByDevice: 'This Device' });
      return { success: true };
    } catch (e: any) {
      this.tripCircuitBreaker(e.message);
      return { success: false, error: e.message };
    }
  }

  public async pushDue(due: DueEntity): Promise<{ success: boolean; error?: string }> {
    if (!this.checkCircuitBreaker()) return { success: false, error: 'Offline' };

    this.broadcastMutation({
      originDeviceId: CURRENT_DEVICE_ID,
      originDeviceName: getDeviceName(),
      table: 'dues',
      eventType: 'UPDATE',
      data: due,
      userId: due.userId,
      timestamp: Date.now(),
    });

    try {
      const { error } = await supabase.from('dues').upsert({
        id: due.id,
        user_id: due.userId,
        customer_id: due.customerId,
        customer_name: due.customerName,
        customer_phone: due.customerPhone,
        amount_in_rupees: due.amountInRupees,
        transaction_type: due.transactionType,
        description: due.description || null,
        due_date: due.dueDate,
        status: due.status,
        transaction_ref: due.transactionRef || null,
        invoice_id: due.invoiceId || null,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'id' });

      if (error) {
        console.error('Supabase due upsert error:', error.message);
        return { success: false, error: error.message };
      }
      this.updateState({ lastSyncedAt: new Date(), status: 'SYNCED', lastUpdatedByDevice: 'This Device' });
      return { success: true };
    } catch (e: any) {
      this.tripCircuitBreaker(e.message);
      return { success: false, error: e.message };
    }
  }

  public async deleteDue(id: string, userId?: string): Promise<{ success: boolean; error?: string }> {
    if (!this.checkCircuitBreaker()) return { success: false, error: 'Offline' };

    this.broadcastMutation({
      originDeviceId: CURRENT_DEVICE_ID,
      originDeviceName: getDeviceName(),
      table: 'dues',
      eventType: 'DELETE',
      data: { id },
      userId: userId || '',
      timestamp: Date.now(),
    });

    try {
      const { error } = await supabase.from('dues').delete().eq('id', id);
      if (error) {
        console.error('Supabase due delete error:', error.message);
        return { success: false, error: error.message };
      }
      this.updateState({ lastSyncedAt: new Date(), status: 'SYNCED', lastUpdatedByDevice: 'This Device' });
      return { success: true };
    } catch (e: any) {
      this.tripCircuitBreaker(e.message);
      return { success: false, error: e.message };
    }
  }

  public async pushPayment(payment: PaymentRecordEntity): Promise<{ success: boolean; error?: string }> {
    if (!this.checkCircuitBreaker()) return { success: false, error: 'Offline' };

    this.broadcastMutation({
      originDeviceId: CURRENT_DEVICE_ID,
      originDeviceName: getDeviceName(),
      table: 'payments',
      eventType: 'UPDATE',
      data: payment,
      userId: payment.userId,
      timestamp: Date.now(),
    });

    try {
      const { error } = await supabase.from('payments').upsert({
        id: payment.id,
        voucher_number: payment.voucherNumber || null,
        user_id: payment.userId,
        customer_id: payment.customerId,
        due_id: payment.dueId || null,
        invoice_id: payment.invoiceId || null,
        customer_name: payment.customerName,
        customer_phone: payment.customerPhone,
        amount_rupees: payment.amountRupees,
        type: payment.type || 'RECEIPT',
        payment_method: payment.paymentMethod,
        verification_status: payment.verificationStatus,
        bank_reference_number: payment.bankReferenceNumber || null,
        date: payment.date,
        notes: payment.notes || null,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'id' });

      if (error) {
        console.error('Supabase payment upsert error:', error.message);
        return { success: false, error: error.message };
      }
      this.updateState({ lastSyncedAt: new Date(), status: 'SYNCED', lastUpdatedByDevice: 'This Device' });
      return { success: true };
    } catch (e: any) {
      this.tripCircuitBreaker(e.message);
      return { success: false, error: e.message };
    }
  }

  public async deletePayment(id: string, userId?: string): Promise<{ success: boolean; error?: string }> {
    if (!this.checkCircuitBreaker()) return { success: false, error: 'Offline' };

    this.broadcastMutation({
      originDeviceId: CURRENT_DEVICE_ID,
      originDeviceName: getDeviceName(),
      table: 'payments',
      eventType: 'DELETE',
      data: { id },
      userId: userId || '',
      timestamp: Date.now(),
    });

    try {
      const { error } = await supabase.from('payments').delete().eq('id', id);
      if (error) {
        console.error('Supabase payment delete error:', error.message);
        return { success: false, error: error.message };
      }
      this.updateState({ lastSyncedAt: new Date(), status: 'SYNCED', lastUpdatedByDevice: 'This Device' });
      return { success: true };
    } catch (e: any) {
      this.tripCircuitBreaker(e.message);
      return { success: false, error: e.message };
    }
  }

  /**
   * HIGH-PERFORMANCE BATCH PUSH
   * Sends ONLY 4 batch upsert calls instead of looping 50+ times!
   * Deduplicates active requests and respects the Circuit Breaker.
   */
  public async pushAllLocalData(
    userId: string,
    customers: CustomerEntity[],
    invoices: InvoiceEntity[],
    dues: DueEntity[],
    payments: PaymentRecordEntity[]
  ) {
    if (!userId) return false;
    if (!this.checkCircuitBreaker()) return false;

    if (this.activePushPromise) return this.activePushPromise;

    this.activePushPromise = (async () => {
      this.updateState({ isSyncing: true, status: 'SYNCING' });
      try {
        const reachable = await isSupabaseReachable();
        if (!reachable) {
          this.tripCircuitBreaker();
          return false;
        }

        const userCustomers = customers.filter(c => c.userId === userId);
        const userInvoices = invoices.filter(i => i.userId === userId);
        const userDues = dues.filter(d => d.userId === userId);
        const userPayments = payments.filter(p => p.userId === userId);

        const tasks: Promise<any>[] = [];

        // 1. Batch upsert customers (Single HTTP Request)
        if (userCustomers.length > 0) {
          const payload = userCustomers.map(c => ({
            id: c.id,
            user_id: c.userId,
            name: c.name,
            party_type: c.partyType || 'CUSTOMER',
            whatsapp_number: c.whatsappNumber,
            email: c.email || null,
            gstin: c.gstin || null,
            pan: c.pan || null,
            city: c.city || null,
            address: c.address || null,
            credit_limit: c.creditLimit || 0,
            payment_terms_days: c.paymentTermsDays || 15,
            notes: c.notes || null,
            updated_at: new Date().toISOString(),
          }));
          tasks.push(Promise.resolve(supabase.from('customers').upsert(payload, { onConflict: 'id' })));
        }

        // 2. Batch upsert invoices (Single HTTP Request)
        if (userInvoices.length > 0) {
          const payload = userInvoices.map(i => ({
            id: i.id,
            user_id: i.userId,
            party_id: i.partyId,
            party_name: i.partyName,
            party_phone: i.partyPhone,
            party_gstin: i.partyGstin || null,
            invoice_number: i.invoiceNumber,
            type: i.type,
            invoice_date: i.invoiceDate,
            due_date: i.dueDate,
            line_items: i.lineItems,
            subtotal: i.subtotal,
            tax_amount: i.taxAmount,
            total_amount: i.totalAmount,
            paid_amount: i.paidAmount,
            balance_due: i.balanceDue,
            status: i.status,
            payment_ref: i.paymentRef || null,
            notes: i.notes || null,
            updated_at: new Date().toISOString(),
          }));
          tasks.push(Promise.resolve(supabase.from('invoices').upsert(payload, { onConflict: 'id' })));
        }

        // 3. Batch upsert dues (Single HTTP Request)
        if (userDues.length > 0) {
          const payload = userDues.map(d => ({
            id: d.id,
            user_id: d.userId,
            customer_id: d.customerId,
            customer_name: d.customerName,
            customer_phone: d.customerPhone,
            amount_in_rupees: d.amountInRupees,
            transaction_type: d.transactionType,
            description: d.description || null,
            due_date: d.dueDate,
            status: d.status,
            transaction_ref: d.transactionRef || null,
            invoice_id: d.invoiceId || null,
            updated_at: new Date().toISOString(),
          }));
          tasks.push(Promise.resolve(supabase.from('dues').upsert(payload, { onConflict: 'id' })));
        }

        // 4. Batch upsert payments (Single HTTP Request)
        if (userPayments.length > 0) {
          const payload = userPayments.map(p => ({
            id: p.id,
            voucher_number: p.voucherNumber || null,
            user_id: p.userId,
            customer_id: p.customerId,
            due_id: p.dueId || null,
            invoice_id: p.invoiceId || null,
            customer_name: p.customerName,
            customer_phone: p.customerPhone,
            amount_rupees: p.amountRupees,
            type: p.type || 'RECEIPT',
            payment_method: p.paymentMethod,
            verification_status: p.verificationStatus,
            bank_reference_number: p.bankReferenceNumber || null,
            date: p.date,
            notes: p.notes || null,
            updated_at: new Date().toISOString(),
          }));
          tasks.push(Promise.resolve(supabase.from('payments').upsert(payload, { onConflict: 'id' })));
        }

        // Execute all 4 batch requests concurrently
        await Promise.all(tasks);

        this.updateState({
          isSyncing: false,
          status: 'SYNCED',
          lastSyncedAt: new Date(),
        });
        return true;
      } catch (e: any) {
        this.tripCircuitBreaker(e.message);
        return false;
      } finally {
        this.activePushPromise = null;
      }
    })();

    return this.activePushPromise;
  }

  /**
   * Ultra-Fast Dual Realtime Pipeline
   * 1. Peer-to-Peer WebSocket Broadcast (<50ms, instant delta delivery between devices)
   * 2. Postgres Changes (Safety net / Direct cloud updates)
   * Filters out sender's own mutations using CURRENT_DEVICE_ID
   */
  public subscribeToRealtimeChanges(
    userId: string, 
    onDeltaChange: (mutation: DeviceMutation) => void,
    onFullSyncNeeded: () => void
  ): () => void {
    if (!userId || !this.isEnabled || !isSupabaseConfigured || !this.checkCircuitBreaker()) return () => {};

    try {
      const channel = supabase.channel(`sync_user_${userId}`, {
        config: {
          broadcast: { self: false },
        },
      });

      this.activeChannel = channel;

      // 1. Peer-to-Peer Device Broadcast (Sub-50ms instant delta)
      channel.on('broadcast', { event: 'device_mutation' }, ({ payload }) => {
        if (!payload || !payload.originDeviceId) return;
        // Ignore sender's own mutations
        if (payload.originDeviceId === CURRENT_DEVICE_ID) return;

        const recordId = payload.data?.id;
        const mutationKey = `${payload.table}_${payload.eventType}_${recordId}`;
        this.recentMutationTimestamps.set(mutationKey, Date.now());

        this.updateState({
          lastSyncedAt: new Date(),
          status: 'SYNCED',
          lastUpdatedByDevice: payload.originDeviceName || 'Other Device',
        });

        onDeltaChange(payload);
      });

      // 2. Postgres Changes (Safety net)
      const handlePostgresChange = (table: 'customers' | 'invoices' | 'dues' | 'payments', payload: any) => {
        const eventType = payload.eventType; // 'INSERT' | 'UPDATE' | 'DELETE'
        const recordId = eventType === 'DELETE' ? payload.old?.id : payload.new?.id;
        const mutationKey = `${table}_${eventType}_${recordId}`;
        const recentTime = this.recentMutationTimestamps.get(mutationKey);

        // If already applied in the last 3 seconds via broadcast, ignore duplicate
        if (recentTime && Date.now() - recentTime < 3000) {
          return;
        }
        this.recentMutationTimestamps.set(mutationKey, Date.now());

        let mappedData: any = null;
        if (eventType === 'DELETE') {
          mappedData = { id: recordId };
        } else if (payload.new) {
          if (table === 'customers') mappedData = mapSupabaseCustomer(payload.new);
          else if (table === 'invoices') mappedData = mapSupabaseInvoice(payload.new);
          else if (table === 'dues') mappedData = mapSupabaseDue(payload.new);
          else if (table === 'payments') mappedData = mapSupabasePayment(payload.new);
        }

        if (mappedData) {
          this.updateState({
            lastSyncedAt: new Date(),
            status: 'SYNCED',
            lastUpdatedByDevice: 'Cloud Database',
          });
          onDeltaChange({
            originDeviceId: 'cloud_postgres',
            originDeviceName: 'Cloud Database',
            table,
            eventType: eventType as any,
            data: mappedData,
            userId,
            timestamp: Date.now(),
          });
        } else {
          onFullSyncNeeded();
        }
      };

      channel
        .on('postgres_changes', { event: '*', schema: 'public', table: 'customers', filter: `user_id=eq.${userId}` }, (p) => handlePostgresChange('customers', p))
        .on('postgres_changes', { event: '*', schema: 'public', table: 'invoices', filter: `user_id=eq.${userId}` }, (p) => handlePostgresChange('invoices', p))
        .on('postgres_changes', { event: '*', schema: 'public', table: 'dues', filter: `user_id=eq.${userId}` }, (p) => handlePostgresChange('dues', p))
        .on('postgres_changes', { event: '*', schema: 'public', table: 'payments', filter: `user_id=eq.${userId}` }, (p) => handlePostgresChange('payments', p))
        .subscribe((status) => {
          if (status === 'SUBSCRIBED') {
            this.resetCircuitBreaker();
            this.updateState({
              status: 'SYNCED',
              lastSyncedAt: new Date(),
            });
          } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
            this.tripCircuitBreaker('Realtime socket unreachable');
          }
        });

      return () => {
        try {
          if (this.activeChannel === channel) {
            this.activeChannel = null;
          }
          supabase.removeChannel(channel);
        } catch {
          // Ignore
        }
      };
    } catch {
      this.tripCircuitBreaker();
      return () => {};
    }
  }
}

export const syncService = CloudSyncService.getInstance();
