import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = url && key && !url.includes('YOUR_PROJECT')
  ? createClient(url, key)
  : null;

// Never place private service-role keys or provider secret keys in the browser.
// AI, payments, guide verification and other privileged operations belong on a server.
