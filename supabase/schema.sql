-- ==========================================================
-- UGHARANI (ઉઘરાણી) SUPABASE POSTGRESQL SCHEMA
-- ==========================================================

-- 1. Profiles (Merchant Account)
CREATE TABLE IF NOT EXISTS public.profiles (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  display_name TEXT NOT NULL,
  business_name TEXT,
  upi_id TEXT,
  upi_vpa TEXT,
  photo_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Customers / Parties
CREATE TABLE IF NOT EXISTS public.customers (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  whatsapp_number TEXT NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Dues Ledger (Credit / Debit entries)
CREATE TABLE IF NOT EXISTS public.dues (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  customer_id TEXT NOT NULL REFERENCES public.customers(id) ON DELETE CASCADE,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  amount_in_rupees NUMERIC(12, 2) NOT NULL CHECK (amount_in_rupees >= 0),
  transaction_type TEXT NOT NULL CHECK (transaction_type IN ('GIVE', 'GET')),
  description TEXT,
  due_date DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'overdue', 'disputed')),
  transaction_ref TEXT,
  utr_number TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Payment Records (Settlements & UTR verifications)
CREATE TABLE IF NOT EXISTS public.payments (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  customer_id TEXT NOT NULL REFERENCES public.customers(id) ON DELETE CASCADE,
  due_id TEXT REFERENCES public.dues(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  amount_rupees NUMERIC(12, 2) NOT NULL CHECK (amount_rupees >= 0),
  payment_method TEXT NOT NULL DEFAULT 'UPI',
  verification_status TEXT NOT NULL DEFAULT 'VERIFIED_RECEIVED',
  bank_reference_number TEXT,
  date DATE NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Performance Indices
CREATE INDEX IF NOT EXISTS idx_customers_user ON public.customers(user_id);
CREATE INDEX IF NOT EXISTS idx_dues_user ON public.dues(user_id);
CREATE INDEX IF NOT EXISTS idx_dues_customer ON public.dues(customer_id);
CREATE INDEX IF NOT EXISTS idx_dues_status ON public.dues(status);
CREATE INDEX IF NOT EXISTS idx_payments_user ON public.payments(user_id);
CREATE INDEX IF NOT EXISTS idx_payments_utr ON public.payments(bank_reference_number);

-- Enable Row Level Security (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dues ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;

-- Sample Seed Profiles (for Instant Local Demo & Testing)
INSERT INTO public.profiles (id, email, display_name, business_name, upi_id, upi_vpa)
VALUES 
  ('usr_demo_merchant', 'demo.merchant@ugharani.app', 'મહેશભાઈ પરીખ (Mahesh Parikh)', 'શ્રી ગણેશ ટેક્સટાઇલ્સ (Shri Ganesh Textiles)', 'shreeganesh@okhdfcbank', 'shreeganesh@okhdfcbank'),
  ('usr_client_new', 'rajesh.textiles@gmail.com', 'Rajesh Shah', 'શાહ ફેબ્રિક્સ (Shah Fabrics)', 'rajesh.shah@okhdfcbank', 'rajesh.shah@okhdfcbank')
ON CONFLICT (id) DO NOTHING;
