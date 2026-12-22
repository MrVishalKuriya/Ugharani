-- ==========================================================
-- UGHARANI (ઉઘરાણી) — SAFE PHONE-TO-PROFILE LOOKUP RPC
--
-- Root Cause Solved:
--   Because `public.profiles` has strict per-user RLS enabled,
--   User A cannot SELECT User B's profile row directly (RLS
--   silently returns 0 rows for other users).
--
--   This function returns ONLY non-sensitive display fields
--   (`phone_last10`, `display_name`, `business_name`, `photo_url`)
--   for the exact 10-digit phone numbers requested by an
--   authenticated user — NEVER exposing email, UPI, GST, or Pro data.
--
-- Run in Supabase Dashboard → SQL Editor (project: ymquvammlskqytagawbb)
-- ==========================================================

CREATE OR REPLACE FUNCTION public.lookup_profiles_by_phones(phone_keys TEXT[])
RETURNS TABLE (
  phone_last10 TEXT,
  display_name TEXT,
  business_name TEXT,
  photo_url TEXT
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    RIGHT(REGEXP_REPLACE(COALESCE(p.phone_number, ''), '\D', '', 'g'), 10) AS phone_last10,
    p.display_name,
    p.business_name,
    p.photo_url
  FROM public.profiles p
  WHERE auth.uid() IS NOT NULL
    AND p.phone_number IS NOT NULL
    AND LENGTH(REGEXP_REPLACE(p.phone_number, '\D', '', 'g')) >= 10
    AND RIGHT(REGEXP_REPLACE(p.phone_number, '\D', '', 'g'), 10) = ANY(phone_keys);
$$;

-- Allow only authenticated users to call this lookup RPC
REVOKE ALL ON FUNCTION public.lookup_profiles_by_phones(TEXT[]) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.lookup_profiles_by_phones(TEXT[]) TO authenticated;
