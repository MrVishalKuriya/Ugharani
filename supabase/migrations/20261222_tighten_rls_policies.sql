-- ==========================================================
-- UGHARANI (ઉઘરાણી) — STRICT PER-USER RLS POLICIES (DRAFT)
-- IMPORTANT: DO NOT RUN until every client login creates a valid
-- Supabase Auth session (supabase.auth.getSession() != null),
-- because this project uses deterministic TEXT ids (usr_g_...)
-- matched to authenticated JWT email (auth.jwt() ->> 'email').
-- ==========================================================

-- Helper function: returns true if the authenticated JWT email owns the given profile id
CREATE OR REPLACE FUNCTION public.is_profile_owner(target_user_id TEXT)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles p
    WHERE p.id = target_user_id
      AND LOWER(p.email) = LOWER(COALESCE(auth.jwt() ->> 'email', ''))
  );
$$;

-- 1. profiles: user can only access their own profile row
DROP POLICY IF EXISTS "Allow user profile access" ON public.profiles;
DROP POLICY IF EXISTS "Users manage own profile" ON public.profiles;
CREATE POLICY "Users manage own profile"
  ON public.profiles
  FOR ALL
  TO authenticated
  USING (LOWER(email) = LOWER(COALESCE(auth.jwt() ->> 'email', '')))
  WITH CHECK (LOWER(email) = LOWER(COALESCE(auth.jwt() ->> 'email', '')));

-- 2. customers
DROP POLICY IF EXISTS "Allow customers access" ON public.customers;
DROP POLICY IF EXISTS "Users manage own customers" ON public.customers;
CREATE POLICY "Users manage own customers"
  ON public.customers
  FOR ALL
  TO authenticated
  USING (public.is_profile_owner(user_id))
  WITH CHECK (public.is_profile_owner(user_id));

-- 3. invoices
DROP POLICY IF EXISTS "Allow invoices access" ON public.invoices;
DROP POLICY IF EXISTS "Users manage own invoices" ON public.invoices;
CREATE POLICY "Users manage own invoices"
  ON public.invoices
  FOR ALL
  TO authenticated
  USING (public.is_profile_owner(user_id))
  WITH CHECK (public.is_profile_owner(user_id));

-- 4. dues
DROP POLICY IF EXISTS "Allow dues access" ON public.dues;
DROP POLICY IF EXISTS "Users manage own dues" ON public.dues;
CREATE POLICY "Users manage own dues"
  ON public.dues
  FOR ALL
  TO authenticated
  USING (public.is_profile_owner(user_id))
  WITH CHECK (public.is_profile_owner(user_id));

-- 5. payments
DROP POLICY IF EXISTS "Allow payments access" ON public.payments;
DROP POLICY IF EXISTS "Users manage own payments" ON public.payments;
CREATE POLICY "Users manage own payments"
  ON public.payments
  FOR ALL
  TO authenticated
  USING (public.is_profile_owner(user_id))
  WITH CHECK (public.is_profile_owner(user_id));

-- 6. cashbook
DROP POLICY IF EXISTS "Allow cashbook access" ON public.cashbook;
DROP POLICY IF EXISTS "Users manage own cashbook" ON public.cashbook;
CREATE POLICY "Users manage own cashbook"
  ON public.cashbook
  FOR ALL
  TO authenticated
  USING (public.is_profile_owner(user_id))
  WITH CHECK (public.is_profile_owner(user_id));

-- 7. backups
DROP POLICY IF EXISTS "Allow backups access" ON public.backups;
DROP POLICY IF EXISTS "Users manage own backups" ON public.backups;
CREATE POLICY "Users manage own backups"
  ON public.backups
  FOR ALL
  TO authenticated
  USING (public.is_profile_owner(user_id))
  WITH CHECK (public.is_profile_owner(user_id));

-- 8. analytics_daily
DROP POLICY IF EXISTS "Allow analytics_daily access" ON public.analytics_daily;
DROP POLICY IF EXISTS "Users manage own analytics_daily" ON public.analytics_daily;
CREATE POLICY "Users manage own analytics_daily"
  ON public.analytics_daily
  FOR ALL
  TO authenticated
  USING (public.is_profile_owner(user_id))
  WITH CHECK (public.is_profile_owner(user_id));
