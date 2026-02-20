import { createClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta.env.NEXT_PUBLIC_SUPABASE_URL as string | undefined)?.trim();
const supabaseAnonKey = (import.meta.env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string | undefined)?.trim();

const missingVars: string[] = [];

if (!supabaseUrl) {
  missingVars.push('NEXT_PUBLIC_SUPABASE_URL');
}

if (!supabaseAnonKey) {
  missingVars.push('NEXT_PUBLIC_SUPABASE_ANON_KEY');
}

if (missingVars.length > 0) {
  throw new Error(
    `[ENV-001] Missing required public environment variable(s): ${missingVars.join(
      ', '
    )}. Add them to your .env file and restart the app.`
  );
}

try {
  new URL(supabaseUrl);
} catch {
  throw new Error(
    '[ENV-001] NEXT_PUBLIC_SUPABASE_URL is not a valid URL. Check your .env value and restart the app.'
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
