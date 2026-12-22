import { supabase, isSupabaseReachable, isSupabaseConfigured } from './supabaseClient';
import {
  CashbookCategory,
  CashbookEntry,
  CustomerEntity,
  DueEntity,
  InvoiceEntity,
  PaymentRecordEntity,
  UserAccount,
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

export const VALID_PRO_CODES = ['VIS045231'];

export function isValidProCode(code: string): boolean {
  if (!code) return false;
  const clean = code.trim().toUpperCase();
  return clean === 'VIS045231';
}

const SYNC_OUTBOX_KEY = 'ugharani_sync_outbox_v1';

export type SyncTable = 'customers' | 'invoices' | 'dues' | 'payments' | 'cashbook';

export interface OutboxMutationItem {
  key: string; // `${table}:${id}`
  table: SyncTable;
  op: 'UPSERT' | 'DELETE';
  id: string;
  userId: string;
  payload?: any;
  updatedAt: number;
}

/**
 * Unique Device Identifier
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
  table: SyncTable;
  eventType: 'INSERT' | 'UPDATE' | 'DELETE';
  data: any;
  userId: string;
  timestamp: number;
}

const todayIso = () => new Date().toISOString().split('T')[0];

const normalizeDateStr = (val?: string): string => {
  if (val && /^\d{4}-\d{2}-\d{2}$/.test(val)) return val;
  if (val && val.includes('T')) {
    const d = val.split('T')[0];
    if (/^\d{4}-\d{2}-\d{2}$/.test(d)) return d;
  }
  return todayIso();
};

const sanitizeDueStatus = (status?: string): 'pending' | 'paid' | 'overdue' | 'disputed' => {
  if (status === 'paid' || status === 'overdue' || status === 'disputed' || status === 'pending') {
    return status;
  }
  if (status === 'failed_retrying') return 'overdue';
  return 'pending';
};

export function mapSupabaseCustomer(c: any): CustomerEntity {
  return {
    id: c.id,
    userId: c.user_id,
    name: c.name,
    partyType: c.party_type || 'CUSTOMER',
    whatsappNumber: c.whatsapp_number || '-',
    email: c.email || undefined,
    gstin: c.gstin || undefined,
    pan: c.pan || undefined,
    city: c.city || undefined,
    address: c.address || undefined,
    creditLimit: c.credit_limit ? Number(c.credit_limit) : 0,
    paymentTermsDays: c.payment_terms_days ? Number(c.payment_terms_days) : 15,
    notes: c.notes || '',
    createdAt: c.created_at ? c.created_at.split('T')[0] : todayIso(),
  };
}

export function mapSupabaseInvoice(i: any): InvoiceEntity {
  return {
    id: i.id,
    invoiceNumber: i.invoice_number,
    userId: i.user_id,
    partyId: i.party_id,
    partyName: i.party_name,
    partyPhone: i.party_phone || '-',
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
    customerPhone: d.customer_phone || '-',
    amountInRupees: Number(d.amount_in_rupees) || 0,
    transactionType: d.transaction_type as any,
    description: d.description || '',
    dueDate: d.due_date,
    status: d.status as any,
    transactionRef: d.transaction_ref || '',
    invoiceId: d.invoice_id || undefined,
    createdAt: d.created_at ? d.created_at.split('T')[0] : todayIso(),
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
    customerPhone: p.customer_phone || '-',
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

export function mapSupabaseCashbook(row: any): CashbookEntry {
  return {
    id: row.id,
    userId: row.user_id,
    type: row.type === 'JAVAK' ? 'JAVAK' : 'AAVAK',
    amount: Number(row.amount) || 0,
    paymentMode: row.payment_mode === 'ONLINE' ? 'ONLINE' : 'CASH',
    category: (row.category || 'OTHER') as CashbookCategory,
    partyId: row.party_id || undefined,
    partyName: row.party_name || undefined,
    description: row.description || '',
    date: row.date || todayIso(),
    time: row.time || '00:00',
    createdAt: row.created_at || new Date().toISOString(),
  };
}

function mapPaymentRowToCashbook(p: any): CashbookEntry {
  return {
    id: p.id,
    userId: p.user_id,
    type: p.type === 'PAYMENT' ? 'JAVAK' : 'AAVAK',
    amount: Number(p.amount_rupees) || 0,
    paymentMode: p.payment_method === 'ONLINE' ? 'ONLINE' : 'CASH',
    category: (p.voucher_number || 'OTHER') as CashbookCategory,
    partyId: p.customer_id && p.customer_id !== 'cashbook_self' ? p.customer_id : undefined,
    partyName: p.customer_name && p.customer_name !== 'Cashbook' ? p.customer_name : undefined,
    description: p.notes || '',
    date: p.date || todayIso(),
    time: p.bank_reference_number || '00:00',
    createdAt: p.created_at || new Date().toISOString(),
  };
}

function mapCashbookEntryToPaymentRow(entry: CashbookEntry) {
  return {
    id: entry.id,
    user_id: entry.userId,
    customer_id: entry.partyId || 'cashbook_self',
    customer_name: entry.partyName || 'Cashbook',
    customer_phone: '-',
    amount_rupees: Math.max(0, Number(entry.amount) || 0),
    type: entry.type === 'JAVAK' ? 'PAYMENT' : 'RECEIPT',
    payment_method: entry.paymentMode === 'ONLINE' ? 'ONLINE' : 'CASH',
    verification_status: 'CASHBOOK_ENTRY',
    voucher_number: entry.category || 'OTHER',
    bank_reference_number: entry.time || '00:00',
    date: normalizeDateStr(entry.date),
    notes: entry.description || '',
    updated_at: new Date().toISOString(),
  };
}

function mapCashbookEntryToNativeRow(entry: CashbookEntry) {
  return {
    id: entry.id,
    user_id: entry.userId,
    type: entry.type === 'JAVAK' ? 'JAVAK' : 'AAVAK',
    amount: Math.max(0, Number(entry.amount) || 0),
    payment_mode: entry.paymentMode === 'ONLINE' ? 'ONLINE' : 'CASH',
    category: entry.category || 'OTHER',
    party_id: entry.partyId || null,
    party_name: entry.partyName || null,
    description: entry.description || '',
    date: normalizeDateStr(entry.date),
    time: entry.time || '00:00',
    updated_at: new Date().toISOString(),
  };
}

export function getDeterministicUserId(email: string): string {
  const cleanEmail = email.trim().toLowerCase().replace(/[^a-z0-9]/g, '_');
  return `usr_g_${cleanEmail}`;
}

// =========================================================================
// STRICT DEMO & PHONE-ONLY ACCOUNT FILTERING (Single Source of Truth)
// =========================================================================

export const DEMO_USER_IDS = ['usr_demo_merchant', 'usr_client_new'] as const;
export const DEMO_EMAILS = ['demo.merchant@ugharani.app'] as const;
export const DEMO_RECORD_PREFIXES = ['cust_0', 'due_0', 'inv_0', 'pay_0', 'BILL-2026', 'INV-2026'] as const;

export function isDemoOrPhoneUserId(userId?: string | null): boolean {
  if (!userId) return false;
  const id = String(userId).trim();
  if ((DEMO_USER_IDS as readonly string[]).includes(id)) return true;
  if (id.startsWith('usr_g_phone_')) return true;
  return false;
}

export function isDemoOrPhoneEmail(email?: string | null): boolean {
  if (!email) return false;
  const clean = String(email).trim().toLowerCase();
  if ((DEMO_EMAILS as readonly string[]).includes(clean)) return true;
  if (clean.endsWith('@phone.ugharani.app')) return true;
  return false;
}

export function isDemoRecordId(id?: string | null): boolean {
  if (!id) return false;
  const clean = String(id).trim();
  return DEMO_RECORD_PREFIXES.some(prefix => clean.startsWith(prefix));
}

export function isDemoOrPhoneAccount(
  account?: { id?: string | null; email?: string | null; authProvider?: string | null } | null
): boolean {
  if (!account) return false;
  if (account.authProvider === 'DEMO' || account.authProvider === 'PHONE') return true;
  if (isDemoOrPhoneUserId(account.id)) return true;
  if (isDemoOrPhoneEmail(account.email)) return true;
  return false;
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

  // Detected live DB schema capabilities (prevents repeated 404/400 errors on missing columns/tables)
  private hasCashbookTable: boolean | null = null;
  private profileHasPhoneColumn: boolean | null = null;
  private ensuredProfiles = new Set<string>();
  private isFlushingOutbox = false;

  private circuitBreaker = {
    isTripped: false,
    trippedAt: 0,
    backoffMs: 60000, // 1 minute retry backoff
  };

  private activePullPromise: Promise<any> | null = null;
  private activePushPromise: Promise<any> | null = null;
  private activeProfilePromise: Promise<any> | null = null;

  public static getInstance(): CloudSyncService {
    if (!CloudSyncService.instance) {
      CloudSyncService.instance = new CloudSyncService();
    }
    return CloudSyncService.instance;
  }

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

  // Master Cloud Sync flag (always ON in background when Supabase is configured)
  private isEnabled: boolean = isSupabaseConfigured;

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
        // Ignore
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

  private checkCircuitBreaker(): boolean {
    if (!isSupabaseConfigured) return false;
    const now = Date.now();
    if (this.circuitBreaker.isTripped) {
      if (now - this.circuitBreaker.trippedAt < this.circuitBreaker.backoffMs) {
        return false;
      }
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
      error: reason || 'Cloud endpoint unreachable (queued locally)',
    });
  }

  public resetCircuitBreaker() {
    this.circuitBreaker.isTripped = false;
    this.circuitBreaker.trippedAt = 0;
  }

  // =========================================================================
  // DURABLE OFFLINE RETRY OUTBOX
  // =========================================================================

  private readOutbox(): OutboxMutationItem[] {
    if (typeof window === 'undefined' || !window.localStorage) return [];
    try {
      const raw = localStorage.getItem(SYNC_OUTBOX_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  private writeOutbox(items: OutboxMutationItem[]): void {
    if (typeof window === 'undefined' || !window.localStorage) return;
    try {
      localStorage.setItem(SYNC_OUTBOX_KEY, JSON.stringify(items));
    } catch {
      // Ignore quota issues
    }
  }

  public enqueueOutbox(
    table: SyncTable,
    op: 'UPSERT' | 'DELETE',
    id: string,
    userId: string,
    payload?: any
  ): void {
    if (!id || !userId) return;
    const key = `${table}:${id}`;
    const current = this.readOutbox().filter(item => item.key !== key);
    current.push({
      key,
      table,
      op,
      id,
      userId,
      payload,
      updatedAt: Date.now(),
    });
    this.writeOutbox(current);
  }

  private removeFromOutbox(table: SyncTable, id: string): void {
    const key = `${table}:${id}`;
    const current = this.readOutbox();
    if (current.some(item => item.key === key)) {
      this.writeOutbox(current.filter(item => item.key !== key));
    }
  }

  public getPendingDeleteIds(userId: string, table: SyncTable): Set<string> {
    return new Set(
      this.readOutbox()
        .filter(item => item.userId === userId && item.table === table && item.op === 'DELETE')
        .map(item => item.id)
    );
  }

  public getPendingUpserts<T = any>(userId: string, table: SyncTable): T[] {
    return this.readOutbox()
      .filter(item => item.userId === userId && item.table === table && item.op === 'UPSERT' && item.payload)
      .map(item => item.payload as T);
  }

  // =========================================================================
  // SCHEMA HELPERS & FOREIGN KEY GUARD
  // =========================================================================

  private isMissingTableError(err: any): boolean {
    if (!err) return false;
    const msg = String(err.message || err.details || '');
    return (
      err.code === 'PGRST205' ||
      err.code === '42P01' ||
      msg.includes('Could not find the table') ||
      msg.includes('does not exist')
    );
  }

  private isMissingColumnError(err: any, columnName: string): boolean {
    if (!err) return false;
    const msg = String(err.message || err.details || '');
    return (
      err.code === 'PGRST204' ||
      (msg.includes(columnName) && (msg.includes('column') || msg.includes('schema cache')))
    );
  }

  private isForeignKeyProfileError(err: any): boolean {
    if (!err) return false;
    const msg = String(err.message || err.details || '');
    return err.code === '23503' || msg.includes('foreign key constraint');
  }

  private isNetworkError(err: any): boolean {
    if (!err) return false;
    const msg = String(err.message || '').toLowerCase();
    return msg.includes('fetch') || msg.includes('network') || msg.includes('abort');
  }

  public async ensureProfileExists(userId: string): Promise<boolean> {
    if (!userId || !isSupabaseConfigured || isDemoOrPhoneUserId(userId)) return false;
    if (this.ensuredProfiles.has(userId)) return true;

    let userAccount: UserAccount | undefined;
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const raw = localStorage.getItem('ugharani_users');
        if (raw) {
          const users = JSON.parse(raw) as UserAccount[];
          userAccount = users.find(u => u.id === userId);
        }
      }
    } catch {
      // Ignore
    }

    const basePayload: Record<string, any> = {
      id: userId,
      email: (userAccount?.email || `${userId}@ugharani.app`).toLowerCase(),
      display_name: userAccount?.displayName || 'Merchant',
      business_name: userAccount?.businessName || 'My Shop Khata',
      upi_id: userAccount?.upiId || 'merchant@upi',
      upi_vpa: userAccount?.upiVpa || userAccount?.upiId || 'merchant@upi',
      photo_url: userAccount?.photoUrl || null,
      is_pro: Boolean(userAccount?.isPro),
      pro_plan_tier: userAccount?.isPro ? 'PRO' : (userAccount?.planTier || 'STARTER'),
      updated_at: new Date().toISOString(),
    };

    try {
      const { error } = await supabase.from('profiles').upsert(basePayload, { onConflict: 'id' });
      if (!error) {
        this.ensuredProfiles.add(userId);
        if (userAccount?.phoneNumber) {
          await this.persistProfilePhone(userAccount);
        }
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }

  private async persistProfilePhone(user: UserAccount): Promise<void> {
    if (!user?.id || !user.phoneNumber) return;

    if (this.profileHasPhoneColumn !== false) {
      const { error } = await supabase
        .from('profiles')
        .update({ phone_number: user.phoneNumber, updated_at: new Date().toISOString() })
        .eq('id', user.id);

      if (!error) {
        this.profileHasPhoneColumn = true;
        return;
      }
      if (this.isMissingColumnError(error, 'phone_number')) {
        this.profileHasPhoneColumn = false;
      }
    }

    // Store phone number reliably in payments metadata row when profiles.phone_number isn't in schema cache yet
    await supabase.from('payments').upsert(
      {
        id: `meta_profile_${user.id}`,
        user_id: user.id,
        customer_id: user.id,
        customer_name: user.displayName || 'Merchant',
        customer_phone: user.phoneNumber,
        amount_rupees: 0,
        type: 'RECEIPT',
        payment_method: 'META',
        verification_status: 'PROFILE_META',
        voucher_number: 'PHONE',
        date: todayIso(),
        notes: JSON.stringify({ phoneNumber: user.phoneNumber }),
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );
  }

  // =========================================================================
  // PROFILE SYNC
  // =========================================================================

  public async syncProfile(user: UserAccount): Promise<Partial<UserAccount> | null> {
    if (!user || !user.id || !isSupabaseConfigured || isDemoOrPhoneAccount(user)) return null;
    if (this.activeProfilePromise) return this.activeProfilePromise;

    this.activeProfilePromise = (async () => {
      try {
        const reachable = await isSupabaseReachable();
        if (!reachable) {
          this.tripCircuitBreaker();
          return null;
        }

        const { data: sessionData } = await supabase.auth.getSession();
        if (!sessionData?.session) {
          return null;
        }

        const [profRes, metaRes] = await Promise.all([
          supabase.from('profiles').select('*').eq('id', user.id).maybeSingle(),
          supabase
            .from('payments')
            .select('customer_phone, notes')
            .eq('id', `meta_profile_${user.id}`)
            .maybeSingle(),
        ]);

        if (profRes.error && this.isNetworkError(profRes.error)) {
          this.tripCircuitBreaker();
          return null;
        }

        const existingProfile = profRes.data;
        let metaPhone: string | undefined;
        if (metaRes.data) {
          if (metaRes.data.customer_phone && metaRes.data.customer_phone !== '-') {
            metaPhone = metaRes.data.customer_phone;
          } else if (metaRes.data.notes) {
            try {
              const parsed = JSON.parse(metaRes.data.notes);
              if (parsed?.phoneNumber) metaPhone = parsed.phoneNumber;
            } catch {
              // Ignore
            }
          }
        }

        const isPro = Boolean(user.isPro || existingProfile?.is_pro);
        const planTier = isPro ? 'PRO' : (user.planTier || existingProfile?.pro_plan_tier || 'STARTER');
        const proCode = user.proCode || existingProfile?.pro_code_used;
        const proActivatedAt = user.proActivatedAt || existingProfile?.pro_activated_at;
        const resolvedPhone = user.phoneNumber || existingProfile?.phone_number || metaPhone || undefined;
        const resolvedBusiness = user.businessName || existingProfile?.business_name;
        const resolvedUpi = user.upiId || existingProfile?.upi_id;
        const resolvedVpa = user.upiVpa || user.upiId || existingProfile?.upi_vpa;
        const resolvedDisplay = user.displayName || existingProfile?.display_name;
        const resolvedBrandLogo = user.brandLogoUrl ?? existingProfile?.brand_logo_url ?? null;
        const resolvedBrandColor = user.brandPrimaryColor || existingProfile?.brand_primary_color || '#1155CC';
        const resolvedInvoiceFooter = user.invoiceFooterNote ?? existingProfile?.invoice_footer_note ?? null;
        const resolvedInvoicePrefix = (user.invoicePrefix || existingProfile?.invoice_prefix || 'INV').trim().toUpperCase().slice(0, 12);

        const basePayload: Record<string, any> = {
          id: user.id,
          email: user.email.toLowerCase(),
          display_name: resolvedDisplay,
          business_name: resolvedBusiness,
          gstin: user.gstin || existingProfile?.gstin || null,
          pan: user.pan || existingProfile?.pan || null,
          city: user.city || existingProfile?.city || null,
          address: user.address || existingProfile?.address || null,
          upi_id: resolvedUpi,
          upi_vpa: resolvedVpa,
          photo_url: user.photoUrl || existingProfile?.photo_url || null,
          is_pro: isPro,
          pro_plan_tier: planTier,
          pro_code_used: proCode || null,
          pro_activated_at: proActivatedAt || null,
          brand_logo_url: resolvedBrandLogo,
          brand_primary_color: resolvedBrandColor,
          invoice_footer_note: resolvedInvoiceFooter,
          invoice_prefix: resolvedInvoicePrefix,
          updated_at: new Date().toISOString(),
        };

        let upsertError: any = null;
        if (this.profileHasPhoneColumn !== false && resolvedPhone) {
          const res = await supabase
            .from('profiles')
            .upsert({ ...basePayload, phone_number: resolvedPhone }, { onConflict: 'id' });
          upsertError = res.error;
          if (upsertError && this.isMissingColumnError(upsertError, 'phone_number')) {
            this.profileHasPhoneColumn = false;
            const retryRes = await supabase.from('profiles').upsert(basePayload, { onConflict: 'id' });
            upsertError = retryRes.error;
          } else if (!upsertError) {
            this.profileHasPhoneColumn = true;
          }
        } else {
          const res = await supabase.from('profiles').upsert(basePayload, { onConflict: 'id' });
          upsertError = res.error;
        }

        if (!upsertError) {
          this.ensuredProfiles.add(user.id);
        }

        if (resolvedPhone) {
          await this.persistProfilePhone({ ...user, phoneNumber: resolvedPhone });
        }

        return {
          phoneNumber: resolvedPhone,
          displayName: resolvedDisplay,
          businessName: resolvedBusiness,
          upiId: resolvedUpi,
          upiVpa: resolvedVpa,
          isPro,
          planTier,
          proCode,
          proActivatedAt,
          brandLogoUrl: resolvedBrandLogo || undefined,
          brandPrimaryColor: resolvedBrandColor,
          invoiceFooterNote: resolvedInvoiceFooter || undefined,
          invoicePrefix: resolvedInvoicePrefix,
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

  // =========================================================================
  // PULL ALL DATA FROM SUPABASE
  // =========================================================================

  public async pullAllData(userId: string) {
    if (!userId || isDemoOrPhoneUserId(userId)) return null;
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

        const { data: sessionData } = await supabase.auth.getSession();
        const activeSession = sessionData?.session || null;

        if (!activeSession) {
          const authMsg = 'Supabase Auth session missing. Please Sign Out and Sign In with Google again.';
          console.warn('[Ugharani Sync]', authMsg, { userId });
          this.updateState({
            isSyncing: false,
            status: 'ERROR',
            error: authMsg,
          });
          return null;
        }

        const queries: Promise<any>[] = [
          Promise.resolve(supabase.from('customers').select('*').eq('user_id', userId)),
          Promise.resolve(supabase.from('invoices').select('*').eq('user_id', userId)),
          Promise.resolve(supabase.from('dues').select('*').eq('user_id', userId)),
          Promise.resolve(supabase.from('payments').select('*').eq('user_id', userId)),
          Promise.resolve(supabase.from('profiles').select('*').eq('id', userId).maybeSingle()),
        ];

        if (this.hasCashbookTable !== false) {
          queries.push(Promise.resolve(supabase.from('cashbook').select('*').eq('user_id', userId)));
        }

        const results = await Promise.all(queries);
        const [custRes, invRes, duesRes, payRes, profRes, cashbookRes] = results;

        const queryErrors = [
          custRes?.error && `customers: ${custRes.error.message}`,
          invRes?.error && `invoices: ${invRes.error.message}`,
          duesRes?.error && `dues: ${duesRes.error.message}`,
          payRes?.error && `payments: ${payRes.error.message}`,
          profRes?.error && `profiles: ${profRes.error.message}`,
          cashbookRes?.error && !this.isMissingTableError(cashbookRes.error) && `cashbook: ${cashbookRes.error.message}`,
        ].filter(Boolean) as string[];

        if (queryErrors.length > 0) {
          console.error('[Ugharani Sync] Supabase pull errors:', queryErrors);
          this.updateState({
            isSyncing: false,
            status: 'ERROR',
            error: queryErrors[0],
          });
        }

        if (cashbookRes) {
          if (cashbookRes.error && this.isMissingTableError(cashbookRes.error)) {
            this.hasCashbookTable = false;
          } else if (!cashbookRes.error) {
            this.hasCashbookTable = true;
          }
        }

        const customers: CustomerEntity[] = (custRes.data || [])
          .filter((r: any) => !isDemoRecordId(r.id) && !isDemoOrPhoneUserId(r.user_id))
          .map(mapSupabaseCustomer);
        const invoices: InvoiceEntity[] = (invRes.data || [])
          .filter((r: any) => !isDemoRecordId(r.id) && !isDemoOrPhoneUserId(r.user_id))
          .map(mapSupabaseInvoice);
        const dues: DueEntity[] = (duesRes.data || [])
          .filter((r: any) => !isDemoRecordId(r.id) && !isDemoOrPhoneUserId(r.user_id))
          .map(mapSupabaseDue);

        const rawPayments = payRes.data || [];
        const payments: PaymentRecordEntity[] = [];
        const fallbackCashbook: CashbookEntry[] = [];
        let metaPhoneNumber: string | undefined;

        for (const p of rawPayments) {
          if (p.verification_status === 'PROFILE_META' || String(p.id).startsWith('meta_profile_')) {
            if (p.customer_phone && p.customer_phone !== '-') {
              metaPhoneNumber = p.customer_phone;
            } else if (p.notes) {
              try {
                const parsed = JSON.parse(p.notes);
                if (parsed?.phoneNumber) metaPhoneNumber = parsed.phoneNumber;
              } catch {
                // Ignore
              }
            }
          } else if (p.verification_status === 'CASHBOOK_ENTRY') {
            fallbackCashbook.push(mapPaymentRowToCashbook(p));
          } else {
            payments.push(mapSupabasePayment(p));
          }
        }

        const nativeCashbook: CashbookEntry[] =
          cashbookRes && !cashbookRes.error && Array.isArray(cashbookRes.data)
            ? cashbookRes.data.map(mapSupabaseCashbook)
            : [];

        // Merge native cashbook and fallback cashbook deduplicated by ID
        const cashbookMap = new Map<string, CashbookEntry>();
        fallbackCashbook.forEach(e => cashbookMap.set(e.id, e));
        nativeCashbook.forEach(e => cashbookMap.set(e.id, e));
        const cashbook = Array.from(cashbookMap.values());

        const profile = profRes.data
          ? {
              ...profRes.data,
              phone_number: profRes.data.phone_number || metaPhoneNumber,
            }
          : metaPhoneNumber
          ? { id: userId, phone_number: metaPhoneNumber }
          : null;

        console.info('[Ugharani Sync] Pulled from Supabase:', {
          userId,
          hasSession: Boolean(activeSession),
          sessionEmail: activeSession?.user?.email || null,
          customers: customers.length,
          invoices: invoices.length,
          dues: dues.length,
          payments: payments.length,
          cashbook: cashbook.length,
          hasProfile: Boolean(profile),
          errors: queryErrors,
        });

        if (queryErrors.length === 0 && activeSession) {
          this.updateState({
            isSyncing: false,
            status: 'SYNCED',
            lastSyncedAt: new Date(),
            error: null,
          });
        }

        return {
          customers,
          invoices,
          dues,
          payments,
          cashbook,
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

  // =========================================================================
  // ENTITY PUSH & DELETE (WITH FK GUARD + DURABLE OUTBOX FALLBACK)
  // =========================================================================

  private toCustomerRow(customer: CustomerEntity) {
    return {
      id: customer.id,
      user_id: customer.userId,
      name: customer.name,
      party_type: customer.partyType || 'CUSTOMER',
      whatsapp_number: customer.whatsappNumber?.trim() || '-',
      email: customer.email || null,
      gstin: customer.gstin || null,
      pan: customer.pan || null,
      city: customer.city || null,
      address: customer.address || null,
      credit_limit: customer.creditLimit || 0,
      payment_terms_days: customer.paymentTermsDays || 15,
      notes: customer.notes || null,
      updated_at: new Date().toISOString(),
    };
  }

  private toInvoiceRow(invoice: InvoiceEntity) {
    return {
      id: invoice.id,
      user_id: invoice.userId,
      party_id: invoice.partyId,
      party_name: invoice.partyName,
      party_phone: invoice.partyPhone?.trim() || '-',
      party_gstin: invoice.partyGstin || null,
      invoice_number: invoice.invoiceNumber,
      type: invoice.type,
      invoice_date: normalizeDateStr(invoice.invoiceDate),
      due_date: normalizeDateStr(invoice.dueDate),
      line_items: invoice.lineItems || [],
      subtotal: Number(invoice.subtotal) || 0,
      tax_amount: Number(invoice.taxAmount) || 0,
      total_amount: Number(invoice.totalAmount) || 0,
      paid_amount: Number(invoice.paidAmount) || 0,
      balance_due: Number(invoice.balanceDue) || 0,
      status: invoice.status,
      payment_ref: invoice.paymentRef || null,
      notes: invoice.notes || null,
      updated_at: new Date().toISOString(),
    };
  }

  private toDueRow(due: DueEntity) {
    return {
      id: due.id,
      user_id: due.userId,
      customer_id: due.customerId,
      customer_name: due.customerName,
      customer_phone: due.customerPhone?.trim() || '-',
      amount_in_rupees: Math.max(0, Number(due.amountInRupees) || 0),
      transaction_type: due.transactionType === 'GET' ? 'GET' : 'GIVE',
      description: due.description || null,
      due_date: normalizeDateStr(due.dueDate),
      status: sanitizeDueStatus(due.status),
      transaction_ref: due.transactionRef || null,
      invoice_id: due.invoiceId || null,
      updated_at: new Date().toISOString(),
    };
  }

  private toPaymentRow(payment: PaymentRecordEntity) {
    return {
      id: payment.id,
      voucher_number: payment.voucherNumber || null,
      user_id: payment.userId,
      customer_id: payment.customerId,
      due_id: payment.dueId || null,
      invoice_id: payment.invoiceId || null,
      customer_name: payment.customerName,
      customer_phone: payment.customerPhone?.trim() || '-',
      amount_rupees: Math.max(0, Number(payment.amountRupees) || 0),
      type: payment.type || 'RECEIPT',
      payment_method: payment.paymentMethod || 'CASH',
      verification_status: payment.verificationStatus || 'VERIFIED_RECEIVED',
      bank_reference_number: payment.bankReferenceNumber || null,
      date: normalizeDateStr(payment.date),
      notes: payment.notes || null,
      updated_at: new Date().toISOString(),
    };
  }

  public async pushCustomer(customer: CustomerEntity): Promise<{ success: boolean; error?: string }> {
    if (!isSupabaseConfigured || !customer?.userId) return { success: false, error: 'Offline' };
    this.enqueueOutbox('customers', 'UPSERT', customer.id, customer.userId, customer);

    if (!this.checkCircuitBreaker()) return { success: false, error: 'Offline (queued)' };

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
      await this.ensureProfileExists(customer.userId);
      const row = this.toCustomerRow(customer);
      let { error } = await supabase.from('customers').upsert(row, { onConflict: 'id' });

      if (error && this.isForeignKeyProfileError(error)) {
        this.ensuredProfiles.delete(customer.userId);
        await this.ensureProfileExists(customer.userId);
        const retry = await supabase.from('customers').upsert(row, { onConflict: 'id' });
        error = retry.error;
      }

      if (error) {
        console.error('Supabase customer upsert error:', error.message);
        return { success: false, error: error.message };
      }

      this.removeFromOutbox('customers', customer.id);
      this.updateState({ lastSyncedAt: new Date(), status: 'SYNCED', lastUpdatedByDevice: 'This Device' });
      return { success: true };
    } catch (e: any) {
      this.tripCircuitBreaker(e.message);
      return { success: false, error: e.message };
    }
  }

  public async deleteCustomer(id: string, userId?: string): Promise<{ success: boolean; error?: string }> {
    if (!isSupabaseConfigured) return { success: false, error: 'Offline' };
    if (userId) this.enqueueOutbox('customers', 'DELETE', id, userId);

    if (!this.checkCircuitBreaker()) return { success: false, error: 'Offline (queued)' };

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
      this.removeFromOutbox('customers', id);
      this.updateState({ lastSyncedAt: new Date(), status: 'SYNCED', lastUpdatedByDevice: 'This Device' });
      return { success: true };
    } catch (e: any) {
      this.tripCircuitBreaker(e.message);
      return { success: false, error: e.message };
    }
  }

  public async pushInvoice(invoice: InvoiceEntity): Promise<{ success: boolean; error?: string }> {
    if (!isSupabaseConfigured || !invoice?.userId) return { success: false, error: 'Offline' };
    this.enqueueOutbox('invoices', 'UPSERT', invoice.id, invoice.userId, invoice);

    if (!this.checkCircuitBreaker()) return { success: false, error: 'Offline (queued)' };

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
      await this.ensureProfileExists(invoice.userId);
      const row = this.toInvoiceRow(invoice);
      let { error } = await supabase.from('invoices').upsert(row, { onConflict: 'id' });

      if (error && this.isForeignKeyProfileError(error)) {
        this.ensuredProfiles.delete(invoice.userId);
        await this.ensureProfileExists(invoice.userId);
        const retry = await supabase.from('invoices').upsert(row, { onConflict: 'id' });
        error = retry.error;
      }

      if (error) {
        console.error('Supabase invoice upsert error:', error.message);
        return { success: false, error: error.message };
      }
      this.removeFromOutbox('invoices', invoice.id);
      this.updateState({ lastSyncedAt: new Date(), status: 'SYNCED', lastUpdatedByDevice: 'This Device' });
      return { success: true };
    } catch (e: any) {
      this.tripCircuitBreaker(e.message);
      return { success: false, error: e.message };
    }
  }

  public async deleteInvoice(id: string, userId?: string): Promise<{ success: boolean; error?: string }> {
    if (!isSupabaseConfigured) return { success: false, error: 'Offline' };
    if (userId) this.enqueueOutbox('invoices', 'DELETE', id, userId);

    if (!this.checkCircuitBreaker()) return { success: false, error: 'Offline (queued)' };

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
      this.removeFromOutbox('invoices', id);
      this.updateState({ lastSyncedAt: new Date(), status: 'SYNCED', lastUpdatedByDevice: 'This Device' });
      return { success: true };
    } catch (e: any) {
      this.tripCircuitBreaker(e.message);
      return { success: false, error: e.message };
    }
  }

  public async pushDue(due: DueEntity): Promise<{ success: boolean; error?: string }> {
    if (!isSupabaseConfigured || !due?.userId) return { success: false, error: 'Offline' };
    this.enqueueOutbox('dues', 'UPSERT', due.id, due.userId, due);

    if (!this.checkCircuitBreaker()) return { success: false, error: 'Offline (queued)' };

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
      await this.ensureProfileExists(due.userId);
      const row = this.toDueRow(due);
      let { error } = await supabase.from('dues').upsert(row, { onConflict: 'id' });

      if (error && this.isForeignKeyProfileError(error)) {
        this.ensuredProfiles.delete(due.userId);
        await this.ensureProfileExists(due.userId);
        const retry = await supabase.from('dues').upsert(row, { onConflict: 'id' });
        error = retry.error;
      }

      if (error) {
        console.error('Supabase due upsert error:', error.message);
        return { success: false, error: error.message };
      }
      this.removeFromOutbox('dues', due.id);
      this.updateState({ lastSyncedAt: new Date(), status: 'SYNCED', lastUpdatedByDevice: 'This Device' });
      return { success: true };
    } catch (e: any) {
      this.tripCircuitBreaker(e.message);
      return { success: false, error: e.message };
    }
  }

  public async deleteDue(id: string, userId?: string): Promise<{ success: boolean; error?: string }> {
    if (!isSupabaseConfigured) return { success: false, error: 'Offline' };
    if (userId) this.enqueueOutbox('dues', 'DELETE', id, userId);

    if (!this.checkCircuitBreaker()) return { success: false, error: 'Offline (queued)' };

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
      this.removeFromOutbox('dues', id);
      this.updateState({ lastSyncedAt: new Date(), status: 'SYNCED', lastUpdatedByDevice: 'This Device' });
      return { success: true };
    } catch (e: any) {
      this.tripCircuitBreaker(e.message);
      return { success: false, error: e.message };
    }
  }

  public async pushPayment(payment: PaymentRecordEntity): Promise<{ success: boolean; error?: string }> {
    if (!isSupabaseConfigured || !payment?.userId) return { success: false, error: 'Offline' };
    this.enqueueOutbox('payments', 'UPSERT', payment.id, payment.userId, payment);

    if (!this.checkCircuitBreaker()) return { success: false, error: 'Offline (queued)' };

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
      await this.ensureProfileExists(payment.userId);
      const row = this.toPaymentRow(payment);
      let { error } = await supabase.from('payments').upsert(row, { onConflict: 'id' });

      if (error && this.isForeignKeyProfileError(error)) {
        this.ensuredProfiles.delete(payment.userId);
        await this.ensureProfileExists(payment.userId);
        const retry = await supabase.from('payments').upsert(row, { onConflict: 'id' });
        error = retry.error;
      }

      if (error) {
        console.error('Supabase payment upsert error:', error.message);
        return { success: false, error: error.message };
      }
      this.removeFromOutbox('payments', payment.id);
      this.updateState({ lastSyncedAt: new Date(), status: 'SYNCED', lastUpdatedByDevice: 'This Device' });
      return { success: true };
    } catch (e: any) {
      this.tripCircuitBreaker(e.message);
      return { success: false, error: e.message };
    }
  }

  public async deletePayment(id: string, userId?: string): Promise<{ success: boolean; error?: string }> {
    if (!isSupabaseConfigured) return { success: false, error: 'Offline' };
    if (userId) this.enqueueOutbox('payments', 'DELETE', id, userId);

    if (!this.checkCircuitBreaker()) return { success: false, error: 'Offline (queued)' };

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
      this.removeFromOutbox('payments', id);
      this.updateState({ lastSyncedAt: new Date(), status: 'SYNCED', lastUpdatedByDevice: 'This Device' });
      return { success: true };
    } catch (e: any) {
      this.tripCircuitBreaker(e.message);
      return { success: false, error: e.message };
    }
  }

  // =========================================================================
  // CASHBOOK CLOUD SYNC (NATIVE TABLE OR PAYMENTS FALLBACK)
  // =========================================================================

  public async pushCashbookEntry(entry: CashbookEntry): Promise<{ success: boolean; error?: string }> {
    if (!isSupabaseConfigured || !entry?.userId) return { success: false, error: 'Offline' };
    this.enqueueOutbox('cashbook', 'UPSERT', entry.id, entry.userId, entry);

    if (!this.checkCircuitBreaker()) return { success: false, error: 'Offline (queued)' };

    this.broadcastMutation({
      originDeviceId: CURRENT_DEVICE_ID,
      originDeviceName: getDeviceName(),
      table: 'cashbook',
      eventType: 'UPDATE',
      data: entry,
      userId: entry.userId,
      timestamp: Date.now(),
    });

    try {
      await this.ensureProfileExists(entry.userId);

      if (this.hasCashbookTable !== false) {
        const { error } = await supabase
          .from('cashbook')
          .upsert(mapCashbookEntryToNativeRow(entry), { onConflict: 'id' });

        if (!error) {
          this.hasCashbookTable = true;
          this.removeFromOutbox('cashbook', entry.id);
          this.updateState({ lastSyncedAt: new Date(), status: 'SYNCED', lastUpdatedByDevice: 'This Device' });
          return { success: true };
        }

        if (this.isMissingTableError(error)) {
          this.hasCashbookTable = false;
        } else {
          console.error('Supabase cashbook upsert error:', error.message);
          return { success: false, error: error.message };
        }
      }

      // Live DB fallback using existing public.payments table
      const { error: fallbackErr } = await supabase
        .from('payments')
        .upsert(mapCashbookEntryToPaymentRow(entry), { onConflict: 'id' });

      if (fallbackErr) {
        console.error('Supabase cashbook fallback upsert error:', fallbackErr.message);
        return { success: false, error: fallbackErr.message };
      }

      this.removeFromOutbox('cashbook', entry.id);
      this.updateState({ lastSyncedAt: new Date(), status: 'SYNCED', lastUpdatedByDevice: 'This Device' });
      return { success: true };
    } catch (e: any) {
      this.tripCircuitBreaker(e.message);
      return { success: false, error: e.message };
    }
  }

  public async deleteCashbookEntry(id: string, userId?: string): Promise<{ success: boolean; error?: string }> {
    if (!isSupabaseConfigured) return { success: false, error: 'Offline' };
    if (userId) this.enqueueOutbox('cashbook', 'DELETE', id, userId);

    if (!this.checkCircuitBreaker()) return { success: false, error: 'Offline (queued)' };

    this.broadcastMutation({
      originDeviceId: CURRENT_DEVICE_ID,
      originDeviceName: getDeviceName(),
      table: 'cashbook',
      eventType: 'DELETE',
      data: { id },
      userId: userId || '',
      timestamp: Date.now(),
    });

    try {
      if (this.hasCashbookTable !== false) {
        const { error } = await supabase.from('cashbook').delete().eq('id', id);
        if (!error) {
          this.hasCashbookTable = true;
          this.removeFromOutbox('cashbook', id);
          this.updateState({ lastSyncedAt: new Date(), status: 'SYNCED', lastUpdatedByDevice: 'This Device' });
          return { success: true };
        }
        if (this.isMissingTableError(error)) {
          this.hasCashbookTable = false;
        } else {
          return { success: false, error: error.message };
        }
      }

      const { error: fallbackErr } = await supabase.from('payments').delete().eq('id', id);
      if (fallbackErr) {
        return { success: false, error: fallbackErr.message };
      }

      this.removeFromOutbox('cashbook', id);
      this.updateState({ lastSyncedAt: new Date(), status: 'SYNCED', lastUpdatedByDevice: 'This Device' });
      return { success: true };
    } catch (e: any) {
      this.tripCircuitBreaker(e.message);
      return { success: false, error: e.message };
    }
  }

  // =========================================================================
  // FLUSH OUTBOX & BATCH PUSH
  // =========================================================================

  public async flushOutbox(userId: string): Promise<number> {
    if (!userId || !isSupabaseConfigured || this.isFlushingOutbox) return 0;
    if (!this.checkCircuitBreaker()) return 0;

    const pending = this.readOutbox().filter(item => item.userId === userId);
    if (pending.length === 0) return 0;

    this.isFlushingOutbox = true;
    let flushedCount = 0;

    try {
      const reachable = await isSupabaseReachable();
      if (!reachable) {
        this.tripCircuitBreaker();
        return 0;
      }

      await this.ensureProfileExists(userId);

      // Push parents (customers) before child tables
      const orderWeight: Record<SyncTable, number> = {
        customers: 1,
        invoices: 2,
        dues: 3,
        payments: 4,
        cashbook: 5,
      };
      const sorted = [...pending].sort(
        (a, b) => orderWeight[a.table] - orderWeight[b.table] || a.updatedAt - b.updatedAt
      );

      for (const item of sorted) {
        let ok = false;
        if (item.op === 'UPSERT' && item.payload) {
          if (item.table === 'customers') ok = (await this.pushCustomer(item.payload)).success;
          else if (item.table === 'invoices') ok = (await this.pushInvoice(item.payload)).success;
          else if (item.table === 'dues') ok = (await this.pushDue(item.payload)).success;
          else if (item.table === 'payments') ok = (await this.pushPayment(item.payload)).success;
          else if (item.table === 'cashbook') ok = (await this.pushCashbookEntry(item.payload)).success;
        } else if (item.op === 'DELETE') {
          if (item.table === 'customers') ok = (await this.deleteCustomer(item.id, item.userId)).success;
          else if (item.table === 'invoices') ok = (await this.deleteInvoice(item.id, item.userId)).success;
          else if (item.table === 'dues') ok = (await this.deleteDue(item.id, item.userId)).success;
          else if (item.table === 'payments') ok = (await this.deletePayment(item.id, item.userId)).success;
          else if (item.table === 'cashbook') ok = (await this.deleteCashbookEntry(item.id, item.userId)).success;
        }
        if (ok) flushedCount++;
      }

      return flushedCount;
    } catch {
      return flushedCount;
    } finally {
      this.isFlushingOutbox = false;
    }
  }

  public async pushAllLocalData(
    userId: string,
    customers: CustomerEntity[],
    invoices: InvoiceEntity[],
    dues: DueEntity[],
    payments: PaymentRecordEntity[],
    cashbook: CashbookEntry[] = []
  ) {
    if (!userId || isDemoOrPhoneUserId(userId)) return false;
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

        await this.ensureProfileExists(userId);

        const userCustomers = customers.filter(c => c.userId === userId);
        const userInvoices = invoices.filter(i => i.userId === userId);
        const userDues = dues.filter(d => d.userId === userId);
        const userPayments = payments.filter(p => p.userId === userId);
        const userCashbook = cashbook.filter(c => c.userId === userId);

        if (userCustomers.length > 0) {
          const res = await supabase
            .from('customers')
            .upsert(userCustomers.map(c => this.toCustomerRow(c)), { onConflict: 'id' });
          if (!res.error) {
            userCustomers.forEach(c => this.removeFromOutbox('customers', c.id));
          }
        }

        const parallelTasks: Promise<any>[] = [];

        if (userInvoices.length > 0) {
          parallelTasks.push(
            Promise.resolve(
              supabase
                .from('invoices')
                .upsert(userInvoices.map(i => this.toInvoiceRow(i)), { onConflict: 'id' })
                .then(res => {
                  if (!res.error) userInvoices.forEach(i => this.removeFromOutbox('invoices', i.id));
                  return res;
                })
            )
          );
        }

        if (userDues.length > 0) {
          parallelTasks.push(
            Promise.resolve(
              supabase
                .from('dues')
                .upsert(userDues.map(d => this.toDueRow(d)), { onConflict: 'id' })
                .then(res => {
                  if (!res.error) userDues.forEach(d => this.removeFromOutbox('dues', d.id));
                  return res;
                })
            )
          );
        }

        if (userPayments.length > 0) {
          parallelTasks.push(
            Promise.resolve(
              supabase
                .from('payments')
                .upsert(userPayments.map(p => this.toPaymentRow(p)), { onConflict: 'id' })
                .then(res => {
                  if (!res.error) userPayments.forEach(p => this.removeFromOutbox('payments', p.id));
                  return res;
                })
            )
          );
        }

        if (userCashbook.length > 0) {
          parallelTasks.push(
            Promise.resolve(
              (async () => {
                if (this.hasCashbookTable !== false) {
                  const res = await supabase
                    .from('cashbook')
                    .upsert(userCashbook.map(mapCashbookEntryToNativeRow), { onConflict: 'id' });
                  if (!res.error) {
                    this.hasCashbookTable = true;
                    userCashbook.forEach(e => this.removeFromOutbox('cashbook', e.id));
                    return res;
                  }
                  if (this.isMissingTableError(res.error)) {
                    this.hasCashbookTable = false;
                  }
                }
                const fbRes = await supabase
                  .from('payments')
                  .upsert(userCashbook.map(mapCashbookEntryToPaymentRow), { onConflict: 'id' });
                if (!fbRes.error) {
                  userCashbook.forEach(e => this.removeFromOutbox('cashbook', e.id));
                }
                return fbRes;
              })()
            )
          );
        }

        await Promise.all(parallelTasks);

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

  // =========================================================================
  // REALTIME PIPELINE
  // =========================================================================

  public subscribeToRealtimeChanges(
    userId: string,
    onDeltaChange: (mutation: DeviceMutation) => void,
    onFullSyncNeeded: () => void
  ): () => void {
    if (!userId || !this.isEnabled || !isSupabaseConfigured || !this.checkCircuitBreaker()) {
      return () => {};
    }

    try {
      const channel = supabase.channel(`sync_user_${userId}`, {
        config: {
          broadcast: { self: false },
        },
      });

      this.activeChannel = channel;

      channel.on('broadcast', { event: 'device_mutation' }, ({ payload }) => {
        if (!payload || !payload.originDeviceId) return;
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

      const handlePostgresChange = (table: SyncTable, payload: any) => {
        const eventType = payload.eventType;
        const recordId = eventType === 'DELETE' ? payload.old?.id : payload.new?.id;

        if (table === 'payments' && payload.new?.verification_status === 'PROFILE_META') {
          return;
        }

        let targetTable: SyncTable = table;
        if (table === 'payments' && payload.new?.verification_status === 'CASHBOOK_ENTRY') {
          targetTable = 'cashbook';
        }

        const mutationKey = `${targetTable}_${eventType}_${recordId}`;
        const recentTime = this.recentMutationTimestamps.get(mutationKey);
        if (recentTime && Date.now() - recentTime < 3000) {
          return;
        }
        this.recentMutationTimestamps.set(mutationKey, Date.now());

        let mappedData: any = null;
        if (eventType === 'DELETE') {
          mappedData = { id: recordId };
        } else if (payload.new) {
          if (targetTable === 'customers') mappedData = mapSupabaseCustomer(payload.new);
          else if (targetTable === 'invoices') mappedData = mapSupabaseInvoice(payload.new);
          else if (targetTable === 'dues') mappedData = mapSupabaseDue(payload.new);
          else if (targetTable === 'cashbook') {
            mappedData =
              table === 'payments'
                ? mapPaymentRowToCashbook(payload.new)
                : mapSupabaseCashbook(payload.new);
          } else if (targetTable === 'payments') {
            mappedData = mapSupabasePayment(payload.new);
          }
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
            table: targetTable,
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
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'customers', filter: `user_id=eq.${userId}` },
          p => handlePostgresChange('customers', p)
        )
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'invoices', filter: `user_id=eq.${userId}` },
          p => handlePostgresChange('invoices', p)
        )
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'dues', filter: `user_id=eq.${userId}` },
          p => handlePostgresChange('dues', p)
        )
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'payments', filter: `user_id=eq.${userId}` },
          p => handlePostgresChange('payments', p)
        );

      if (this.hasCashbookTable === true) {
        channel.on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'cashbook', filter: `user_id=eq.${userId}` },
          p => handlePostgresChange('cashbook', p)
        );
      }

      channel.subscribe(status => {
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

  // =========================================================================
  // PRO BACKUP HISTORY & 1-CLICK SNAPSHOT (public.backups)
  // =========================================================================

  public async listBackups(userId: string): Promise<BackupRecord[]> {
    if (!userId || !isSupabaseConfigured || isDemoOrPhoneUserId(userId)) return [];
    try {
      const { data, error } = await supabase
        .from('backups')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(50);

      if (error || !Array.isArray(data)) return [];
      return data.map((row: any) => ({
        id: row.id,
        userId: row.user_id,
        backupType: row.backup_type || 'MANUAL',
        snapshotPath: row.snapshot_path || '',
        sizeBytes: Number(row.size_bytes) || 0,
        recordCounts: row.record_counts || {},
        createdAt: row.created_at,
      }));
    } catch {
      return [];
    }
  }

  public async createBackupSnapshot(
    userId: string,
    backupType: 'MANUAL' | 'AUTO_DAILY' | 'EXPORT' = 'MANUAL',
    sizeBytes: number = 0,
    recordCounts: Record<string, number> = {}
  ): Promise<{ success: boolean; backup?: BackupRecord; error?: string }> {
    if (!userId || !isSupabaseConfigured || isDemoOrPhoneUserId(userId)) {
      return { success: false, error: 'Cloud backup requires a signed-in Google/Email account.' };
    }

    try {
      await this.ensureProfileExists(userId);
      const id = `bkp_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const dateStr = new Date().toISOString().split('T')[0];
      const snapshotPath = `snapshots/${userId}/${dateStr}_${id}.json`;

      const payload = {
        id,
        user_id: userId,
        backup_type: backupType,
        snapshot_path: snapshotPath,
        size_bytes: Math.max(0, Math.round(sizeBytes)),
        record_counts: recordCounts,
        created_at: new Date().toISOString(),
      };

      const { data, error } = await supabase
        .from('backups')
        .insert(payload)
        .select('*')
        .single();

      if (error) {
        console.error('Supabase backup snapshot error:', error.message);
        return { success: false, error: error.message };
      }

      return {
        success: true,
        backup: {
          id: data.id,
          userId: data.user_id,
          backupType: data.backup_type || backupType,
          snapshotPath: data.snapshot_path || snapshotPath,
          sizeBytes: Number(data.size_bytes) || sizeBytes,
          recordCounts: data.record_counts || recordCounts,
          createdAt: data.created_at,
        },
      };
    } catch (e: any) {
      return { success: false, error: e?.message || 'Backup snapshot failed.' };
    }
  }

  public async deleteBackup(id: string, userId: string): Promise<{ success: boolean; error?: string }> {
    if (!id || !userId || !isSupabaseConfigured) return { success: false, error: 'Offline' };
    try {
      const { error } = await supabase
        .from('backups')
        .delete()
        .eq('id', id)
        .eq('user_id', userId);
      if (error) return { success: false, error: error.message };
      return { success: true };
    } catch (e: any) {
      return { success: false, error: e?.message || 'Delete failed.' };
    }
  }
}

export interface BackupRecord {
  id: string;
  userId: string;
  backupType: 'MANUAL' | 'AUTO_DAILY' | 'EXPORT';
  snapshotPath: string;
  sizeBytes: number;
  recordCounts: Record<string, number>;
  createdAt: string;
}

export const syncService = CloudSyncService.getInstance();
