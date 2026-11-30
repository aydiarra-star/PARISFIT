// PARISFIT Supabase Auth client.
// Localhost must opt into a separate ignored config; it never falls back to production.
import { resolveParisfitSupabaseConfig } from "./supabase-auth-config.mjs";
let clientPromise;
export function createParisfitSupabaseClient() {
  if (!clientPromise) {
    clientPromise = (async () => {
      const hostname = window.location.hostname;
      let localConfig = null;
      if (["localhost", "127.0.0.1", "::1"].includes(hostname)) {
        try {
          localConfig = await import("./supabase-auth.local.mjs");
        } catch {
          throw new Error("Configuration locale absente : copie supabase-auth.local.example.mjs vers supabase-auth.local.mjs et renseigne les valeurs de supabase status.");
        }
      }
      const config = resolveParisfitSupabaseConfig(hostname, localConfig);
      const { createClient } = await import("https://esm.sh/@supabase/supabase-js@2");
      return createClient(config.url, config.publishableKey, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
      });
    })();
  }
  return clientPromise;
}
