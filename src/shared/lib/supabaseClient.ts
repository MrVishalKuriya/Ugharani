import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://ymquvammlskqytagawbb.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_9R23o1jR1TpPdL-NVMaWdA_J8FNJ-ws';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface SupabaseCustomer {
  id: string;
  user_id: string;
  name: string;
  whatsapp_number: string;
  notes?: string;
  created_at?: string;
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
  utr_number?: string;
  created_at?: string;
}

export interface SupabasePayment {
  id: string;
  user_id: string;
  customer_id: string;
  customer_name: string;
  customer_phone: string;
  amount_rupees: number;
  payment_method: string;
  verification_status: string;
  bank_reference_number?: string;
  date: string;
  notes?: string;
  created_at?: string;
}
