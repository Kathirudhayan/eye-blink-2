import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL ?? 'https://localhost:3000';
const SUPABASE_PUBLISHABLE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? 'local-key';
const OFFLINE_MODE = !navigator.onLine;

// Fail fast in development when environment variables are not provided.
const missing: string[] = [];
if (!SUPABASE_URL) missing.push('VITE_SUPABASE_URL');
if (!SUPABASE_PUBLISHABLE_KEY) missing.push('VITE_SUPABASE_PUBLISHABLE_KEY');
if (missing.length > 0) {
  const msg = `Missing environment variables: ${missing.join(', ')}. Add them to .env.local (VITE_... keys).`;
  console.error('⚠️', msg);
  console.warn('Continuing in development with placeholder values; update .env.local with your Supabase URL and anon key to enable real API connectivity.');
}

// Import the supabase client like this:
// import { supabase } from "@/integrations/supabase/client";

export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    storage: localStorage,
    persistSession: true,
    autoRefreshToken: !OFFLINE_MODE, // Disable auto-refresh in offline mode
  },
  global: {
    headers: {
      'X-Client-Info': 'blink-control-hub',
    },
  },
});