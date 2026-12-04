// PARISFIT Supabase Auth client configuration.
// The publishable key is intentionally public; RLS protects every exposed table.
// Never put a Supabase secret/service-role key or an AI provider key in this file.
const SUPABASE_URL = "https://iscgjhkzzpmrjexwxhpz.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_2DHkFH1ex0pvElaUd0uoWw_DLUWJJ-S";
let clientPromise;
export function createParisfitSupabaseClient() {
  if (!clientPromise) {
    clientPromise = import("https://esm.sh/@supabase/supabase-js@2.120.0")
      .then(({ createClient }) => createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
      }));
  }
  return clientPromise;
}
