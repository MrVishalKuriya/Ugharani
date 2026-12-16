-- Incremental migration: add phone_number to profiles and create cashbook table
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS phone_number TEXT;

CREATE TABLE IF NOT EXISTS public.cashbook (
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

CREATE INDEX IF NOT EXISTS idx_cashbook_user ON public.cashbook(user_id);
CREATE INDEX IF NOT EXISTS idx_cashbook_date ON public.cashbook(date);

ALTER TABLE public.cashbook ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow cashbook access" ON public.cashbook;
CREATE POLICY "Allow cashbook access" ON public.cashbook FOR ALL USING (true) WITH CHECK (true);
