import assert from "node:assert/strict";
import { createHumanCoachHandler } from "../api/human-coach/handler.mjs";
import { createSupabaseAiConsentChecker } from "../api/human-coach/supabase-consent.mjs";

const origin = "https://aydiarra-star.github.io";
const url = "https://api.example.test/v1/chat";
const userId = "11111111-1111-4111-8111-111111111111";
const request = (body, extra = {}) => new Request(url, {
  method: "POST",
  headers: { origin, "content-type": "application/json", ...extra },
  body: JSON.stringify(body)
});
const validAuth = { authorization: "Bearer valid-session" };

const unconfigured = createHumanCoachHandler({ allowedOrigins: [origin] });
let response = await unconfigured(request({ message: "Bonjour" }));
assert.equal(response.status, 503, "missing auth, consent or provider adapters must fail closed");
assert.equal((await response.json()).error, "COACH_API_NOT_CONFIGURED");

response = await unconfigured(new Request(url, { method: "OPTIONS", headers: { origin, "access-control-request-method": "POST" } }));
assert.equal(response.status, 204, "browser preflight must succeed for an approved origin");
assert.match(response.headers.get("access-control-allow-headers") || "", /apikey/i);
assert.match(response.headers.get("access-control-allow-headers") || "", /x-client-info/i);

response = await unconfigured(request({ message: "Bonjour" }, { origin: "https://evil.example" }));
assert.equal(response.status, 403, "unknown browser origins must be rejected");

// The adapter queries the latest decision with the verified user's JWT and public key.
let consentFetchCall;
const checker = createSupabaseAiConsentChecker({
  supabaseUrl: "https://project.example.supabase.co",
  publishableKey: "sb_publishable_test",
  requiredPolicyVersion: "human-coach-ai-v1",
  fetchImpl: async (input, init) => {
    consentFetchCall = { url: new URL(input), init };
    return new Response(JSON.stringify([{ granted: true, policy_version: "human-coach-ai-v1" }]), { status: 200 });
  }
});
assert.equal(await checker({ userId, request: request({ message: "x" }, validAuth) }), true);
assert.equal(consentFetchCall.url.pathname, "/rest/v1/consent_records");
assert.equal(consentFetchCall.url.searchParams.get("user_id"), `eq.${userId}`);
assert.equal(consentFetchCall.url.searchParams.get("select"), "granted,policy_version");
assert.equal(consentFetchCall.url.searchParams.get("purpose"), "eq.ai_processing");
assert.equal(consentFetchCall.url.searchParams.get("order"), "decided_at.desc");
assert.equal(consentFetchCall.url.searchParams.get("limit"), "1");
assert.equal(consentFetchCall.init.headers.authorization, "Bearer valid-session");
assert.equal(consentFetchCall.init.headers.apikey, "sb_publishable_test");

const absentConsentChecker = createSupabaseAiConsentChecker({
  supabaseUrl: "https://project.example.supabase.co",
  publishableKey: "sb_publishable_test",
  requiredPolicyVersion: "human-coach-ai-v1",
  fetchImpl: async () => new Response("[]", { status: 200 })
});
assert.equal(await absentConsentChecker({ userId, request: request({ message: "x" }, validAuth) }), false,
  "no decision must mean no consent");

const revokedConsentChecker = createSupabaseAiConsentChecker({
  supabaseUrl: "https://project.example.supabase.co",
  publishableKey: "sb_publishable_test",
  requiredPolicyVersion: "human-coach-ai-v1",
  fetchImpl: async () => new Response('[{"granted":false}]', { status: 200 })
});
assert.equal(await revokedConsentChecker({ userId, request: request({ message: "x" }, validAuth) }), false,
  "latest revoked/denied decision must override any previous approval");

const stalePolicyChecker = createSupabaseAiConsentChecker({
  supabaseUrl: "https://project.example.supabase.co",
  publishableKey: "sb_publishable_test",
  requiredPolicyVersion: "human-coach-ai-v2",
  fetchImpl: async () => new Response('[{"granted":true,"policy_version":"human-coach-ai-v1"}]', { status: 200 })
});
assert.equal(await stalePolicyChecker({ userId, request: request({ message: "x" }, validAuth) }), false,
  "approval for an obsolete policy version must not authorize provider processing");

const unavailableConsentChecker = createSupabaseAiConsentChecker({
  supabaseUrl: "https://project.example.supabase.co",
  publishableKey: "sb_publishable_test",
  requiredPolicyVersion: "human-coach-ai-v1",
  fetchImpl: async () => new Response("unavailable", { status: 503 })
});
await assert.rejects(() => unavailableConsentChecker({ userId, request: request({ message: "x" }, validAuth) }),
  /CONSENT_LOOKUP_FAILED/);

await assert.rejects(() => checker({ userId, request: request({ message: "x" }) }), /MISSING_USER_SESSION/);

const calls = [];
const configured = createHumanCoachHandler({
  allowedOrigins: [origin],
  authenticate: async req => {
    assert.match(req.headers.get("authorization") || "", /^Bearer valid-session$/);
    return { userId };
  },
  checkAiProcessingConsent: async input => {
    assert.equal(input.userId, userId, "consent identity must come from validated authentication");
    return true;
  },
  generateReply: async input => {
    calls.push(input);
    return "Bonjour. Comment puis-je t'aider ?";
  }
});

response = await configured(request({ message: "  Bonjour  " }));
assert.equal(response.status, 401, "invalid or absent session must be rejected");
response = await configured(request({ message: "Bonjour" }, validAuth));
assert.equal(response.status, 200);
assert.deepEqual(await response.json(), { reply: "Bonjour. Comment puis-je t'aider ?" });
assert.deepEqual(calls, [{ userId, message: "Bonjour" }]);

let deniedProviderCalls = 0;
const denied = createHumanCoachHandler({
  allowedOrigins: [origin],
  authenticate: async () => ({ userId }),
  checkAiProcessingConsent: async () => false,
  generateReply: async () => { deniedProviderCalls++; return "must not run"; }
});
response = await denied(request({ message: "test" }, validAuth));
assert.equal(response.status, 403, "missing or revoked AI consent must block the model");
assert.deepEqual(await response.json(), { error: "AI_PROCESSING_CONSENT_REQUIRED" });
assert.equal(deniedProviderCalls, 0, "model/provider must not be called without consent");

const consentUnavailable = createHumanCoachHandler({
  allowedOrigins: [origin],
  authenticate: async () => ({ userId }),
  checkAiProcessingConsent: async () => { throw new Error("database details must not leak"); },
  generateReply: async () => { deniedProviderCalls++; return "must not run"; }
});
response = await consentUnavailable(request({ message: "test" }, validAuth));
assert.equal(response.status, 503, "consent service outage must fail closed");
assert.deepEqual(await response.json(), { error: "CONSENT_CHECK_UNAVAILABLE" });
assert.equal(deniedProviderCalls, 0, "model/provider must not run when consent cannot be checked");

response = await configured(request({ message: "   " }, validAuth));
assert.equal(response.status, 400, "empty messages must be rejected");

const smallLimit = createHumanCoachHandler({
  allowedOrigins: [origin], maxMessageChars: 4,
  authenticate: async () => ({ userId }),
  checkAiProcessingConsent: async () => true,
  generateReply: async () => "ok"
});
response = await smallLimit(request({ message: "bonjour" }, validAuth));
assert.equal(response.status, 413, "oversized messages must be rejected");

const brokenProvider = createHumanCoachHandler({
  allowedOrigins: [origin],
  authenticate: async () => ({ userId }),
  checkAiProcessingConsent: async () => true,
  generateReply: async () => { throw new Error("sensitive provider diagnostic"); }
});
response = await brokenProvider(request({ message: "test" }, validAuth));
assert.equal(response.status, 502);
assert.deepEqual(await response.json(), { error: "COACH_TEMPORARILY_UNAVAILABLE" });

const health = await unconfigured(new Request("https://api.example.test/healthz"));
assert.equal(health.status, 200);
assert.equal((await health.json()).mode, "adapter-dependent");

console.log("Human Coach API + AI consent contract: all assertions passed.");
