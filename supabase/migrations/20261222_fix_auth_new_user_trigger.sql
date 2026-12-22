-- ==========================================================
-- UGHARANI (ઉઘરાણી) — FIX "Database error saving new user"
-- Run this in Supabase Dashboard → SQL Editor (project: ymquvammlskqytagawbb)
--
-- Why this happens on Google Sign-In:
--   When Supabase Auth inserts a new row into auth.users, a trigger
--   (commonly `on_auth_user_created`) tries to insert into `public.profiles`.
--   In this app, `public.profiles` uses deterministic TEXT ids (`usr_g_...`),
--   `email TEXT UNIQUE NOT NULL`, and `display_name TEXT NOT NULL`, and the
--   frontend (`useAuth.ts` -> `syncService.syncProfile`) already creates/updates
--   the profile row after login.
--
--   A conflicting trigger on `auth.users` fails with:
--     - NOT NULL violation on `display_name`
--     - UNIQUE violation on `email`
--     - UUID vs TEXT type mismatch
--   causing Supabase Auth to return: "Database error saving new user".
-- ==========================================================

-- STEP 1: Inspect existing triggers on auth.users (run this first to see what exists)
SELECT
  t.tgname AS trigger_name,
  p.proname AS function_name,
  pg_get_functiondef(p.oid) AS function_definition
FROM pg_trigger t
JOIN pg_proc p ON p.oid = t.tgfoid
JOIN pg_class c ON c.oid = t.tgrelid
JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'auth'
  AND c.relname = 'users'
  AND NOT t.tgisinternal;

-- STEP 2: Remove the conflicting trigger if it exists
-- (Safe because useAuth.ts calls syncService.syncProfile() automatically after sign-in)
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user();

-- STEP 3: Also ensure public.profiles allows insert/update for Google users safely
-- (Only needed if strict RLS is NOT enabled yet; keep existing policies intact otherwise.)
SELECT id, email, display_name, is_pro, created_at
FROM public.profiles
ORDER BY created_at DESC
LIMIT 10;
