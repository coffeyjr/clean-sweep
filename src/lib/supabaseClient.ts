import { createClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta.env.NEXT_PUBLIC_SUPABASE_URL as string | undefined)?.trim();
const supabaseAnonKey = (import.meta.env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string | undefined)?.trim();

if (!supabaseUrl || !supabaseAnonKey) {
  const missing = [
    !supabaseUrl && 'NEXT_PUBLIC_SUPABASE_URL',
    !supabaseAnonKey && 'NEXT_PUBLIC_SUPABASE_ANON_KEY',
  ]
    .filter(Boolean)
    .join(', ');
  throw new Error(`[ENV-001] Missing required environment variable(s): ${missing}. Add them to your .env file and restart the app.`);
}

try {
  new URL(supabaseUrl);
} catch {
  throw new Error('[ENV-001] NEXT_PUBLIC_SUPABASE_URL is not a valid URL. Check your .env value and restart the app.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
