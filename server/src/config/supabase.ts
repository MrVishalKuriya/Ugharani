import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || 'https://ymquvammlskqytagawbb.supabase.co';
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_9R23o1jR1TpPdL-NVMaWdA_J8FNJ-ws';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
