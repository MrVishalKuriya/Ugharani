-- ==========================================================
-- UGHARANI (ઉઘરાણી) — CROSS-USER PHONE-MATCHED NOTIFICATIONS
-- Safe, additive, idempotent migration (NO DROP TABLE)
--
-- Purpose:
--   When User A adds a due/payment entry against User B's phone number,
--   User B receives a real-time in-app notification with User A's
--   name, business name, phone number, and profile photo.
--
-- Run in Supabase Dashboard → SQL Editor (project: ymquvammlskqytagawbb)
-- ==========================================================

-- 1. Create public.user_notifications table
CREATE TABLE IF NOT EXISTS public.user_notifications (
  id TEXT PRIMARY KEY,
  recipient_phone TEXT NOT NULL, -- Normalized last 10 digits (e.g. '9876543210')
  sender_user_id TEXT NOT NULL,
  sender_name TEXT NOT NULL,
  sender_business_name TEXT,
  sender_photo_url TEXT,
  sender_phone TEXT,
  entry_type TEXT NOT NULL CHECK (entry_type IN ('GIVE', 'GET', 'PAYMENT')),
  amount NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (amount >= 0),
  description TEXT,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Performance indices
CREATE INDEX IF NOT EXISTS idx_user_notifications_recipient_created
  ON public.user_notifications(recipient_phone, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_profiles_phone_number
  ON public.profiles(phone_number);

-- 3. Enable Row Level Security (RLS)
ALTER TABLE public.user_notifications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow user_notifications access" ON public.user_notifications;
CREATE POLICY "Allow user_notifications access"
  ON public.user_notifications
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- 4. Enable Realtime replication so notifications arrive instantly
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime'
      AND schemaname = 'public'
      AND tablename = 'user_notifications'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.user_notifications;
  END IF;
END $$;
