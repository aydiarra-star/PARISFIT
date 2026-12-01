/**
 * Checks the latest ai_processing decision using the caller's own JWT.
 * The request identity must come from the already-validated Supabase Auth user.
 * RLS remains the authorization boundary; no service-role credential is used.
 */
export function createSupabaseAiConsentChecker({
  supabaseUrl,
  publishableKey,
  requiredPolicyVersion,
  fetchImpl = fetch,
}) {
  if (!supabaseUrl || !publishableKey || !requiredPolicyVersion || typeof fetchImpl !== "function") {
    throw new TypeError("SUPABASE_CONSENT_ADAPTER_NOT_CONFIGURED");
  }

  return async function checkAiProcessingConsent({ userId, request }) {
    if (typeof userId !== "string" || !userId) throw new TypeError("INVALID_AUTHENTICATED_USER");
    const authorization = request?.headers?.get("authorization") || "";
    if (!/^Bearer\s+\S+$/i.test(authorization)) throw new Error("MISSING_USER_SESSION");

    const endpoint = new URL("/rest/v1/consent_records", supabaseUrl);
    endpoint.search = new URLSearchParams({
      select: "granted,policy_version",
      user_id: `eq.${userId}`,
      purpose: "eq.ai_processing",
      order: "decided_at.desc",
      limit: "1",
    }).toString();

    const response = await fetchImpl(endpoint, {
      method: "GET",
      headers: {
        apikey: publishableKey,
        authorization,
        accept: "application/json",
      },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error("CONSENT_LOOKUP_FAILED");

    const decisions = await response.json();
    if (!Array.isArray(decisions)) throw new Error("INVALID_CONSENT_RESPONSE");
    const latest = decisions[0];
    return decisions.length === 1 &&
      latest?.granted === true &&
      latest?.policy_version === requiredPolicyVersion;
  };
}
