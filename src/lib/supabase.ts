import { createClient, type SupabaseClient } from '@supabase/supabase-js';

// Config comes from NEXT_PUBLIC_SUPABASE_* env vars (see .env.example).
// The publishable/anon key is public by design; Row Level Security protects the data.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabaseConfigured = Boolean(url && key);

let client: SupabaseClient | null = null;

// Only call from the browser (inside effects or event handlers).
export function getSupabase(): SupabaseClient | null {
  if (!supabaseConfigured) return null;
  if (!client) client = createClient(url as string, key as string);
  return client;
}
