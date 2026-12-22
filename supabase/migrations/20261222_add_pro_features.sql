-- ==========================================================
-- UGHARANI (ઉઘરાણી) — PRO TIER FEATURES MIGRATION
-- Safe, additive, idempotent migration (NO DROP TABLE)
-- Supports: Unlimited Cloud Backups, Custom Invoice Branding,
--           Subscription Expiry/Billing Cycle, Advanced Analytics
-- ==========================================================

-- 1. Extend public.profiles with Pro subscription & custom branding columns
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS pro_expires_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS billing_cycle TEXT NOT NULL DEFAULT 'NONE'
    CHECK (billing_cycle IN ('NONE', 'MONTHLY', 'YEARLY', 'LIFETIME')),
  ADD COLUMN IF NOT EXISTS storage_quota_mb INTEGER NOT NULL DEFAULT 50,
  ADD COLUMN IF NOT EXISTS brand_logo_url TEXT,
  ADD COLUMN IF NOT EXISTS brand_primary_color TEXT NOT NULL DEFAULT '#1155CC',
  ADD COLUMN IF NOT EXISTS invoice_footer_note TEXT,
  ADD COLUMN IF NOT EXISTS invoice_prefix TEXT NOT NULL DEFAULT 'INV';

-- Backfill existing PRO accounts with unlimited storage quota (-1) & LIFETIME cycle
UPDATE public.profiles
SET
  pro_plan_tier = 'PRO',
  storage_quota_mb = -1,
  billing_cycle = CASE WHEN billing_cycle = 'NONE' THEN 'LIFETIME' ELSE billing_cycle END
WHERE is_pro = TRUE;

-- 2. Cloud Backup Snapshots (Unlimited for PRO users)
CREATE TABLE IF NOT EXISTS public.backups (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  backup_type TEXT NOT NULL DEFAULT 'MANUAL'
    CHECK (backup_type IN ('MANUAL', 'AUTO_DAILY', 'EXPORT')),
  snapshot_path TEXT NOT NULL,
  size_bytes BIGINT NOT NULL DEFAULT 0 CHECK (size_bytes >= 0),
  record_counts JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_backups_user_created
  ON public.backups(user_id, created_at DESC);

ALTER TABLE public.backups ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow backups access" ON public.backups;
CREATE POLICY "Allow backups access"
  ON public.backups
  FOR ALL
  USING (true)
  WITH CHECK (true);

-- 3. Daily Aggregated Business Analytics (Advanced Analytics for PRO users)
CREATE TABLE IF NOT EXISTS public.analytics_daily (
  id TEXT PRIMARY KEY, -- `${user_id}_${metric_date}`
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

CREATE UNIQUE INDEX IF NOT EXISTS idx_analytics_daily_user_date
  ON public.analytics_daily(user_id, metric_date);

ALTER TABLE public.analytics_daily ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow analytics_daily access" ON public.analytics_daily;
CREATE POLICY "Allow analytics_daily access"
  ON public.analytics_daily
  FOR ALL
  USING (true)
  WITH CHECK (true);

-- 4. Enable Realtime replication (safe guard if already added)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'backups'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.backups;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'analytics_daily'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.analytics_daily;
  END IF;
END $$;
