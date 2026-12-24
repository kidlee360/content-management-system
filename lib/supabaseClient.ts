import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

// One shared browser client. Once an admin signs in, its session is used for
// image uploads, which the storage rules only allow for admins.
const supabase = createClient(supabaseUrl, supabaseAnonKey);

export default supabase;
