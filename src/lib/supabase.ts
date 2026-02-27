import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabasePublishableKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !supabasePublishableKey) {
  throw new Error(
    'Missing Supabase env: set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env (see .env.example)'
  );
}

/**
 * Supabase client for the app. Uses the PUBLISHABLE key only.
 * Never use the secret key in the app – it must stay server-side.
 */
export const supabase = createClient(supabaseUrl, supabasePublishableKey);
