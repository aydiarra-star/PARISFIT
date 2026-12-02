// Public runtime configuration only. No secret/service-role key belongs here.
const PRODUCTION_CONFIG = Object.freeze({
  url: "https://iscgjhkzzpmrjexwxhpz.supabase.co",
  publishableKey: "sb_publishable_2DHkFH1ex0pvElaUd0uoWw_DLUWJJ-S"
});
const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "::1"]);
const LOCAL_API_URL = "http://127.0.0.1:54321";

export function resolveParisfitSupabaseConfig(hostname, localConfig = null) {
  if (!LOCAL_HOSTS.has(hostname)) return PRODUCTION_CONFIG;
  if (!localConfig) throw new Error("Local Supabase config is required on localhost.");
  const rawUrl = String(localConfig.SUPABASE_URL || "");
  const url = rawUrl.endsWith("/") ? rawUrl.slice(0, -1) : rawUrl;
  const publishableKey = String(localConfig.SUPABASE_PUBLISHABLE_KEY || "").trim();
  if (url !== LOCAL_API_URL) throw new Error("Local Supabase URL must be http://127.0.0.1:54321.");
  if (!publishableKey || /replace|paste|placeholder/i.test(publishableKey) || /^(?:sb_secret_|service_role)/i.test(publishableKey) || publishableKey === PRODUCTION_CONFIG.publishableKey) {
    throw new Error("A real local Supabase publishable/anon key from supabase status is required.");
  }
  return Object.freeze({ url, publishableKey });
}
