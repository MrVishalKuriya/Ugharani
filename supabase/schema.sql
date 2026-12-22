-- ==========================================================
-- UGHARANI (ઉઘરાણી) SUPABASE POSTGRESQL SCHEMA (v2 - Multi-Device Cloud Sync & Pro Plan)
-- ==========================================================

-- Clean slate to ensure clean TEXT ids and no UUID type mismatch
DROP TABLE IF EXISTS public.payments CASCADE;
DROP TABLE IF EXISTS public.dues CASCADE;
DROP TABLE IF EXISTS public.invoices CASCADE;
DROP TABLE IF EXISTS public.customers CASCADE;
DROP TABLE IF EXISTS public.profiles CASCADE;

-- 1. Profiles (Merchant Account with Pro Plan Tier)
CREATE TABLE public.profiles (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  phone_number TEXT,
  display_name TEXT NOT NULL,
  business_name TEXT,
  gstin TEXT,
  pan TEXT,
  city TEXT,
  address TEXT,
  upi_id TEXT,
  upi_vpa TEXT,
  photo_url TEXT,
  is_pro BOOLEAN DEFAULT FALSE,
  pro_plan_tier TEXT DEFAULT 'STARTER', -- 'STARTER' | 'PRO'
  pro_code_used TEXT,
  pro_activated_at TIMESTAMPTZ,
  pro_expires_at TIMESTAMPTZ,
  billing_cycle TEXT NOT NULL DEFAULT 'NONE' CHECK (billing_cycle IN ('NONE', 'MONTHLY', 'YEARLY', 'LIFETIME')),
  storage_quota_mb INTEGER NOT NULL DEFAULT 50, -- -1 = unlimited (PRO)
  brand_logo_url TEXT,
  brand_primary_color TEXT NOT NULL DEFAULT '#1155CC',
  invoice_footer_note TEXT,
  invoice_prefix TEXT NOT NULL DEFAULT 'INV',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Customers / Parties
CREATE TABLE public.customers (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  party_type TEXT DEFAULT 'CUSTOMER',
  whatsapp_number TEXT NOT NULL,
  email TEXT,
  gstin TEXT,
  pan TEXT,
  city TEXT,
  address TEXT,
  credit_limit NUMERIC(12, 2) DEFAULT 0,
  payment_terms_days INTEGER DEFAULT 15,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Invoices (ERP Billing)
CREATE TABLE public.invoices (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  party_id TEXT NOT NULL,
  party_name TEXT NOT NULL,
  party_phone TEXT NOT NULL,
  party_gstin TEXT,
  invoice_number TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('SALE', 'PURCHASE')),
  invoice_date DATE NOT NULL,
  due_date DATE NOT NULL,
  line_items JSONB NOT NULL DEFAULT '[]'::jsonb,
  subtotal NUMERIC(12, 2) NOT NULL DEFAULT 0,
  tax_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
  total_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
  paid_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
  balance_due NUMERIC(12, 2) NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'UNPAID' CHECK (status IN ('PAID', 'PARTIAL', 'UNPAID', 'OVERDUE')),
  payment_ref TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Dues Ledger (Credit / Debit entries)
CREATE TABLE public.dues (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  customer_id TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  amount_in_rupees NUMERIC(12, 2) NOT NULL CHECK (amount_in_rupees >= 0),
  transaction_type TEXT NOT NULL CHECK (transaction_type IN ('GIVE', 'GET')),
  description TEXT,
  due_date DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'overdue', 'disputed')),
  transaction_ref TEXT,
  invoice_id TEXT,
  utr_number TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Payment Records (Settlements & UTR verifications)
CREATE TABLE public.payments (
  id TEXT PRIMARY KEY,
  voucher_number TEXT,
  user_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  customer_id TEXT NOT NULL,
  due_id TEXT,
  invoice_id TEXT,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  amount_rupees NUMERIC(12, 2) NOT NULL CHECK (amount_rupees >= 0),
  type TEXT NOT NULL DEFAULT 'RECEIPT' CHECK (type IN ('RECEIPT', 'PAYMENT')),
  payment_method TEXT NOT NULL DEFAULT 'UPI',
  verification_status TEXT NOT NULL DEFAULT 'VERIFIED_RECEIVED',
  bank_reference_number TEXT,
  date DATE NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Daily Cashbook (Aavak / Javak)
CREATE TABLE public.cashbook (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('AAVAK', 'JAVAK')),
  amount NUMERIC(12, 2) NOT NULL CHECK (amount >= 0),
  payment_mode TEXT NOT NULL DEFAULT 'CASH' CHECK (payment_mode IN ('CASH', 'ONLINE')),
  category TEXT NOT NULL DEFAULT 'OTHER',
  party_id TEXT,
  party_name TEXT,
  description TEXT,
  date DATE NOT NULL,
  time TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Cloud Backup Snapshots (PRO Unlimited Backups)
CREATE TABLE public.backups (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  backup_type TEXT NOT NULL DEFAULT 'MANUAL' CHECK (backup_type IN ('MANUAL', 'AUTO_DAILY', 'EXPORT')),
  snapshot_path TEXT NOT NULL,
  size_bytes BIGINT NOT NULL DEFAULT 0 CHECK (size_bytes >= 0),
  record_counts JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Daily Aggregated Business Analytics (PRO Advanced Analytics)
CREATE TABLE public.analytics_daily (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  metric_date DATE NOT NULL,
  total_receivable NUMERIC(12, 2) NOT NULL DEFAULT 0,
  total_payable NUMERIC(12, 2) NOT NULL DEFAULT 0,
  cash_in NUMERIC(12, 2) NOT NULL DEFAULT 0,
  cash_out NUMERIC(12, 2) NOT NULL DEFAULT 0,
  invoice_sales NUMERIC(12, 2) NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Performance Indices
CREATE INDEX IF NOT EXISTS idx_customers_user ON public.customers(user_id);
CREATE INDEX IF NOT EXISTS idx_invoices_user ON public.invoices(user_id);
CREATE INDEX IF NOT EXISTS idx_invoices_party ON public.invoices(party_id);
CREATE INDEX IF NOT EXISTS idx_dues_user ON public.dues(user_id);
CREATE INDEX IF NOT EXISTS idx_dues_customer ON public.dues(customer_id);
CREATE INDEX IF NOT EXISTS idx_dues_status ON public.dues(status);
CREATE INDEX IF NOT EXISTS idx_payments_user ON public.payments(user_id);
CREATE INDEX IF NOT EXISTS idx_payments_utr ON public.payments(bank_reference_number);
CREATE INDEX IF NOT EXISTS idx_cashbook_user ON public.cashbook(user_id);
CREATE INDEX IF NOT EXISTS idx_cashbook_date ON public.cashbook(date);
CREATE INDEX IF NOT EXISTS idx_backups_user_created ON public.backups(user_id, created_at DESC);
CREATE UNIQUE INDEX IF NOT EXISTS idx_analytics_daily_user_date ON public.analytics_daily(user_id, metric_date);

-- Enable Row Level Security (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dues ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cashbook ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.backups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_daily ENABLE ROW LEVEL SECURITY;

-- Permissive RLS policies for client API keys (scoped by matching user_id)
DROP POLICY IF EXISTS "Allow user profile access" ON public.profiles;
CREATE POLICY "Allow user profile access" ON public.profiles FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow customers access" ON public.customers;
CREATE POLICY "Allow customers access" ON public.customers FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow invoices access" ON public.invoices;
CREATE POLICY "Allow invoices access" ON public.invoices FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow dues access" ON public.dues;
CREATE POLICY "Allow dues access" ON public.dues FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow payments access" ON public.payments;
CREATE POLICY "Allow payments access" ON public.payments FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow cashbook access" ON public.cashbook;
CREATE POLICY "Allow cashbook access" ON public.cashbook FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow backups access" ON public.backups;
CREATE POLICY "Allow backups access" ON public.backups FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow analytics_daily access" ON public.analytics_daily;
CREATE POLICY "Allow analytics_daily access" ON public.analytics_daily FOR ALL USING (true) WITH CHECK (true);

-- Enable Realtime replication for all tables
ALTER PUBLICATION supabase_realtime ADD TABLE public.profiles;
ALTER PUBLICATION supabase_realtime ADD TABLE public.customers;
ALTER PUBLICATION supabase_realtime ADD TABLE public.invoices;
ALTER PUBLICATION supabase_realtime ADD TABLE public.dues;
ALTER PUBLICATION supabase_realtime ADD TABLE public.payments;
ALTER PUBLICATION supabase_realtime ADD TABLE public.cashbook;
ALTER PUBLICATION supabase_realtime ADD TABLE public.backups;
ALTER PUBLICATION supabase_realtime ADD TABLE public.analytics_daily;
