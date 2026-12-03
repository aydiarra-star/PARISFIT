/**
 * Consume the authenticated user's quota through an RPC that derives auth.uid().
 * No user ID or service-role credential is sent by this adapter.
 */
export function createSupabaseHumanCoachQuotaChecker({ supabaseUrl, publishableKey, fetchImpl = fetch, timeoutMs = 8000 }) {
  if (!supabaseUrl || !publishableKey || typeof fetchImpl !== "function") {
    throw new TypeError("SUPABASE_QUOTA_CONFIG_REQUIRED");
  }
  const endpoint = new URL("/rest/v1/rpc/consume_human_coach_quota", supabaseUrl);
  return async function checkQuota({ request }) {
    const authorization = request?.headers?.get("authorization") || "";
    if (!/^Bearer\s+\S+$/i.test(authorization)) throw new Error("MISSING_USER_SESSION");
    const response = await fetchImpl(endpoint, {
      method: "POST",
      headers: { apikey: publishableKey, authorization, "content-type": "application/json" },
      body: "{}",
      signal: AbortSignal.timeout(timeoutMs)
    });
    if (!response.ok) throw new Error("QUOTA_LOOKUP_FAILED");
    const allowed = await response.json();
    if (typeof allowed !== "boolean") throw new Error("QUOTA_INVALID_RESPONSE");
    return allowed;
  };
}
