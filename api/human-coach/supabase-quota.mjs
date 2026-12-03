/**
 * Calls the authenticated-user quota RPC. The RPC derives the user from auth.uid();
 * this adapter never sends a user ID or uses a service-role credential.
 *
 * @param {{supabaseUrl:string,publishableKey:string,fetchImpl?:typeof fetch,timeoutMs?:number}} options
 */
export function createSupabaseHumanCoachQuotaChecker({
  supabaseUrl, publishableKey, fetchImpl = fetch, timeoutMs = 8000
}) {
  if (!supabaseUrl || !publishableKey) throw new TypeError("SUPABASE_QUOTA_CONFIG_REQUIRED");
  const endpoint = new URL("/rest/v1/rpc/consume_human_coach_quota", supabaseUrl);
  /** @param {{userId:string,request:Request}} input */
  return async function checkQuota(input) {
    const { request } = input;
    const authorization = request.headers.get("authorization") || "";
    if (!/^Bearer\s+\S+$/i.test(authorization)) throw new Error("MISSING_USER_SESSION");
    const response = await fetchImpl(endpoint, {
      method: "POST",
      headers: {
        apikey: publishableKey,
        authorization,
        "content-type": "application/json"
      },
      body: "{}",
      signal: AbortSignal.timeout(timeoutMs)
    });
    if (!response.ok) throw new Error("QUOTA_LOOKUP_FAILED");
    const allowed = await response.json();
    if (typeof allowed !== "boolean") throw new Error("QUOTA_INVALID_RESPONSE");
    return allowed;
  };
}
