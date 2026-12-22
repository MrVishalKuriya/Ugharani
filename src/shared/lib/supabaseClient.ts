import { createClient } from '@supabase/supabase-js';

const getStoredSupabaseConfig = () => {
  if (typeof window !== 'undefined' && window.localStorage) {
    const customUrl = localStorage.getItem('ugharani_custom_supabase_url');
    const customKey = localStorage.getItem('ugharani_custom_supabase_anon_key');
    if (customUrl && customKey) {
      return { url: customUrl.trim(), key: customKey.trim() };
    }
  }
  return null;
};

const storedConfig = getStoredSupabaseConfig();

export const supabaseUrl =
  storedConfig?.url ||
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_SUPABASE_URL) ||
  (typeof process !== 'undefined' && process.env?.VITE_SUPABASE_URL) ||
  'https://ymquvammlskqytagawbb.supabase.co';

export const supabaseAnonKey =
  storedConfig?.key ||
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_SUPABASE_ANON_KEY) ||
  (typeof process !== 'undefined' && process.env?.VITE_SUPABASE_ANON_KEY) ||
  'sb_publishable_9R23o1jR1TpPdL-NVMaWdA_J8FNJ-ws';

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
  supabaseAnonKey &&
  !supabaseUrl.includes('placeholder')
);

// Reachability cache
let cachedReachability: boolean | null = null;
let lastReachabilityCheck = 0;

export async function isSupabaseReachable(force = false): Promise<boolean> {
  // If not configured or pointing to placeholder domain, return false immediately without making any fetch call!
  if (!isSupabaseConfigured) {
    cachedReachability = false;
    return false;
  }

  const now = Date.now();
  if (!force && cachedReachability !== null && now - lastReachabilityCheck < 45000) {
    return cachedReachability;
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 2500);
    const res = await fetch(`${supabaseUrl}/auth/v1/health`, {
      method: 'GET',
      headers: { apikey: supabaseAnonKey },
      signal: controller.signal,
    });
    clearTimeout(timeout);
    cachedReachability = res.status < 500;
  } catch {
    cachedReachability = false;
  }

  lastReachabilityCheck = now;
  return cachedReachability;
}

/**
 * Safe No-Op Client to avoid any WebSocket connection errors,
 * unresolvable DNS queries, or unhandled promise rejections when offline or unconfigured.
 */
const createNoopClient = () => {
  const dummyChain: any = {
    select: () => dummyChain,
    insert: async () => ({ data: null, error: null }),
    upsert: async () => ({ data: null, error: null }),
    update: async () => ({ data: null, error: null }),
    delete: () => dummyChain,
    eq: () => dummyChain,
    neq: () => dummyChain,
    order: async () => ({ data: [], error: null }),
    maybeSingle: async () => ({ data: null, error: null }),
    single: async () => ({ data: null, error: null }),
  };

  return {
    from: () => dummyChain,
    auth: {
      getSession: async () => ({ data: { session: null }, error: null }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
      signInWithOAuth: async () => ({ data: null, error: new Error('Supabase not configured') }),
      signInWithIdToken: async () => ({ data: null, error: new Error('Supabase not configured') }),
      signOut: async () => ({ error: null }),
    },
    channel: () => ({
      on: function() { return this; },
      subscribe: () => ({ unsubscribe: () => {} }),
    }),
    removeChannel: () => {},
    removeAllChannels: () => {},
    realtime: {
      connect: () => {},
      disconnect: () => {},
      setAuth: () => {},
    },
  } as unknown as ReturnType<typeof createClient>;
};

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
      realtime: {
        params: {
          eventsPerSecond: 1,
        },
      },
    })
  : createNoopClient();

export interface SupabaseProfile {
  id: string;
  email: string;
  phone_number?: string;
  display_name: string;
  business_name?: string;
  gstin?: string;
  pan?: string;
  city?: string;
  address?: string;
  upi_id?: string;
  upi_vpa?: string;
  photo_url?: string;
  is_pro?: boolean;
  pro_plan_tier?: string;
  pro_code_used?: string;
  pro_activated_at?: string;
  pro_expires_at?: string;
  billing_cycle?: string;
  storage_quota_mb?: number;
  brand_logo_url?: string;
  brand_primary_color?: string;
  invoice_footer_note?: string;
  invoice_prefix?: string;
  created_at?: string;
  updated_at?: string;
}

export interface SupabaseCustomer {
  id: string;
  user_id: string;
  name: string;
  party_type?: string;
  whatsapp_number: string;
  email?: string;
  gstin?: string;
  pan?: string;
  city?: string;
  address?: string;
  credit_limit?: number;
  payment_terms_days?: number;
  notes?: string;
  created_at?: string;
  updated_at?: string;
}

export interface SupabaseInvoice {
  id: string;
  user_id: string;
  party_id: string;
  party_name: string;
  party_phone: string;
  party_gstin?: string;
  invoice_number: string;
  type: string;
  invoice_date: string;
  due_date: string;
  line_items: any;
  subtotal: number;
  tax_amount: number;
  total_amount: number;
  paid_amount: number;
  balance_due: number;
  status: string;
  payment_ref?: string;
  notes?: string;
  created_at?: string;
  updated_at?: string;
}

export interface SupabaseDue {
  id: string;
  user_id: string;
  customer_id: string;
  customer_name: string;
  customer_phone: string;
  amount_in_rupees: number;
  transaction_type: 'GIVE' | 'GET';
  description?: string;
  due_date: string;
  status: 'pending' | 'paid' | 'overdue' | 'disputed';
  transaction_ref?: string;
  invoice_id?: string;
  utr_number?: string;
  created_at?: string;
  updated_at?: string;
}

export interface SupabasePayment {
  id: string;
  voucher_number?: string;
  user_id: string;
  customer_id: string;
  due_id?: string;
  invoice_id?: string;
  customer_name: string;
  customer_phone: string;
  amount_rupees: number;
  type?: string;
  payment_method: string;
  verification_status: string;
  bank_reference_number?: string;
  date: string;
  notes?: string;
  created_at?: string;
  updated_at?: string;
}

export interface SupabaseCashbook {
  id: string;
  user_id: string;
  type: 'AAVAK' | 'JAVAK';
  amount: number;
  payment_mode: 'CASH' | 'ONLINE';
  category: string;
  party_id?: string;
  party_name?: string;
  description?: string;
  date: string;
  time?: string;
  created_at?: string;
  updated_at?: string;
}
