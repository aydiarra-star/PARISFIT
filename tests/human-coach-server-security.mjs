import assert from "node:assert/strict";
import { createHumanCoachHandler } from "../api/human-coach/handler.mjs";
import { createSupabaseAiConsentChecker } from "../api/human-coach/supabase-consent.mjs";
import { normalizeSupabaseCoachRequest } from "../api/human-coach/supabase-request.mjs";
import { createSupabaseHumanCoachQuotaChecker } from "../api/human-coach/supabase-quota.mjs";
import { createOpenAiCompatibleProvider } from "../api/human-coach/openai-compatible-provider.mjs";
import { readFile } from "node:fs/promises";

// The server consent adapter orders by decision_seq so revocations win timestamp ties.
const origin = "https://parisfit.example";
const userId = "11111111-1111-4111-8111-111111111111";
const token = "qa-session-token";
const endpoint = "https://project.supabase.co/functions/v1/human-coach?ignored=1";
const body = { message: "Comment reprendre une activité à mon rythme ?", history: [
  { role: "user", content: "Je manque de motivation." },
  { role: "assistant", content: "Qu'est-ce qui te semblerait accessible ?" }
] };
const makeRequest = (payload = body) => new Request(endpoint, {
  method: "POST",
  headers: { origin, authorization: `Bearer ${token}`, "content-type": "application/json" },
  body: JSON.stringify(payload)
});

const normalized = normalizeSupabaseCoachRequest(makeRequest());
assert.equal(new URL(normalized.url).pathname, "/v1/chat");
assert.equal(new URL(normalized.url).search, "");
assert.deepEqual(await normalized.json(), body, "normalization preserves the JSON payload");

let captured;
const allowedChecker = createSupabaseAiConsentChecker({
  supabaseUrl: "https://project.supabase.co",
  publishableKey: "sb_publishable_test",
  requiredPolicyVersion: "human-coach-ai-v1",
  fetchImpl: async (url, init) => {
    captured = { url: new URL(url), init };
    return new Response(JSON.stringify([{ granted: true, policy_version: "human-coach-ai-v1", decision_seq: "2" }]), { status: 200 });
  }
});
assert.equal(await allowedChecker({ userId, request: makeRequest() }), true);
assert.equal(captured.url.pathname, "/rest/v1/consent_records");
assert.equal(captured.url.searchParams.get("user_id"), `eq.${userId}`);
assert.equal(captured.url.searchParams.get("purpose"), "eq.ai_processing");
assert.equal(captured.url.searchParams.get("order"), "decision_seq.desc");
assert.equal(captured.url.searchParams.get("limit"), "1");
assert.equal(captured.init.headers.authorization, `Bearer ${token}`);
assert.equal(captured.init.headers.apikey, "sb_publishable_test");

for (const [label, rows] of [
  ["missing", []],
  ["revoked", [{ granted: false, policy_version: "human-coach-ai-v1" }]],
  ["stale policy", [{ granted: true, policy_version: "human-coach-ai-v0" }]]
]) {
  const checker = createSupabaseAiConsentChecker({
    supabaseUrl: "https://project.supabase.co", publishableKey: "sb_publishable_test",
    requiredPolicyVersion: "human-coach-ai-v1",
    fetchImpl: async () => new Response(JSON.stringify(rows), { status: 200 })
  });
  assert.equal(await checker({ userId, request: makeRequest() }), false, `${label} consent must fail closed`);
}
// A same-timestamp pair is ordered by the monotonic database sequence, not random UUID.
const tiedTimestampRevocation = createSupabaseAiConsentChecker({
  supabaseUrl: "https://project.supabase.co", publishableKey: "sb_publishable_test",
  requiredPolicyVersion: "human-coach-ai-v1",
  fetchImpl: async url => {
    assert.equal(new URL(url).searchParams.get("order"), "decision_seq.desc");
    return new Response(JSON.stringify([
      { granted: false, policy_version: "human-coach-ai-v1", decision_seq: "2" },
      { granted: true, policy_version: "human-coach-ai-v1", decision_seq: "1" }
    ]), { status: 200 });
  }
});
assert.equal(await tiedTimestampRevocation({ userId, request: makeRequest() }), false,
  "a later revocation must win even when decided_at timestamps tie");

const unavailableChecker = createSupabaseAiConsentChecker({
  supabaseUrl: "https://project.supabase.co", publishableKey: "sb_publishable_test",
  requiredPolicyVersion: "human-coach-ai-v1",
  fetchImpl: async () => new Response("offline", { status: 503 })
});
await assert.rejects(() => unavailableChecker({ userId, request: makeRequest() }), /CONSENT_LOOKUP_FAILED/);

const quotaChecker = createSupabaseHumanCoachQuotaChecker({
  supabaseUrl: "https://project.supabase.co", publishableKey: "sb_publishable_test",
  fetchImpl: async (url, init) => {
    assert.equal(new URL(url).pathname, "/rest/v1/rpc/consume_human_coach_quota");
    assert.equal(init.method, "POST");
    assert.equal(init.body, "{}", "quota identity is derived by auth.uid(), never supplied by the browser");
    assert.equal(init.headers.authorization, `Bearer ${token}`);
    assert.equal(init.headers.apikey, "sb_publishable_test");
    return new Response("true", { status: 200 });
  }
});
assert.equal(await quotaChecker({ userId, request: makeRequest() }), true);
const deniedQuotaChecker = createSupabaseHumanCoachQuotaChecker({
  supabaseUrl: "https://project.supabase.co", publishableKey: "sb_publishable_test",
  fetchImpl: async () => new Response("false", { status: 200 })
});
assert.equal(await deniedQuotaChecker({ userId, request: makeRequest() }), false);
const unavailableQuotaChecker = createSupabaseHumanCoachQuotaChecker({
  supabaseUrl: "https://project.supabase.co", publishableKey: "sb_publishable_test",
  fetchImpl: async () => new Response("offline", { status: 503 })
});
await assert.rejects(() => unavailableQuotaChecker({ userId, request: makeRequest() }), /QUOTA_LOOKUP_FAILED/);

let providerRequest;
const provider = createOpenAiCompatibleProvider({
  endpoint: "https://gateway.example.test/v1/chat/completions",
  apiKey: "server-only-secret",
  model: "test-model",
  fetchImpl: async (url, init) => {
    providerRequest = { url: new URL(url), init, payload: JSON.parse(init.body) };
    return new Response(JSON.stringify({ choices: [{ message: { content: "  Réponse du modèle.  " } }] }), { status: 200 });
  }
});
assert.equal(await provider({ message: "Question actuelle", history: body.history }), "Réponse du modèle.");
assert.equal(providerRequest.url.protocol, "https:");
assert.equal(providerRequest.init.headers.authorization, "Bearer server-only-secret");
assert.equal(providerRequest.payload.model, "test-model");
assert.deepEqual(providerRequest.payload.messages.slice(1), [
  ...body.history,
  { role: "user", content: "Question actuelle" }
]);
assert.equal(providerRequest.payload.messages[0].role, "system");
assert.match(providerRequest.payload.messages[0].content, /aucun diagnostic/i);
assert.equal(providerRequest.payload.max_tokens, 700);
assert.throws(() => createOpenAiCompatibleProvider({
  endpoint: "http://insecure.example.test", apiKey: "x", model: "y"
}), /AI_GATEWAY_HTTPS_REQUIRED/);
const brokenProvider = createOpenAiCompatibleProvider({
  endpoint: "https://gateway.example.test/v1/chat/completions", apiKey: "server-only-secret", model: "test-model",
  fetchImpl: async () => new Response("unavailable", { status: 503 })
});
await assert.rejects(() => brokenProvider({ message: "test", history: [] }), /AI_GATEWAY_UNAVAILABLE/);

const upstreamFailureHandler = createHumanCoachHandler({
  allowedOrigins: [origin],
  authenticate: async () => ({ userId }),
  checkAiProcessingConsent: async () => true,
  checkAiQuota: async () => true,
  generateReply: async () => { throw new Error("private provider response and credential detail"); }
});
const upstreamFailureResponse = await upstreamFailureHandler(new Request("https://coach.example/v1/chat", {
  method: "POST",
  headers: { origin, authorization: `Bearer ${token}`, "content-type": "application/json" },
  body: JSON.stringify({ message: "Test provider error" })
}));
assert.equal(upstreamFailureResponse.status, 502, "provider errors must be normalized");
assert.deepEqual(await upstreamFailureResponse.json(), { error: "COACH_TEMPORARILY_UNAVAILABLE" },
  "provider details must never be exposed to the client");

let providerCalls = 0;
const buildHandler = checkAiProcessingConsent => createHumanCoachHandler({
  allowedOrigins: [origin],
  configured: true,
  authenticate: async request => {
    assert.equal(request.headers.get("authorization"), `Bearer ${token}`);
    return { userId };
  },
  checkAiProcessingConsent,
  checkAiQuota: async () => true,
  generateReply: async input => {
    providerCalls++;
    assert.equal(input.userId, userId);
    assert.equal(input.message, body.message);
    assert.deepEqual(input.history, body.history);
    return "On peut commencer par une petite marche, si cela te convient.";
  }
});
let response = await buildHandler(async () => false)(normalizeSupabaseCoachRequest(makeRequest()));
assert.equal(response.status, 403, "refusal/revocation blocks the provider");
assert.equal((await response.json()).error, "AI_PROCESSING_CONSENT_REQUIRED");
assert.equal(providerCalls, 0);
response = await buildHandler(async () => { throw new Error("database detail"); })(normalizeSupabaseCoachRequest(makeRequest()));
assert.equal(response.status, 503, "consent lookup outage fails closed");
assert.equal((await response.json()).error, "CONSENT_CHECK_UNAVAILABLE");
assert.equal(providerCalls, 0);
const quotaDenied = createHumanCoachHandler({
  allowedOrigins: [origin], configured: true,
  authenticate: async () => ({ userId }),
  checkAiProcessingConsent: async () => true,
  checkAiQuota: async () => false,
  generateReply: async () => { providerCalls++; return "must not run"; }
});
response = await quotaDenied(normalizeSupabaseCoachRequest(makeRequest()));
assert.equal(response.status, 429);
assert.equal((await response.json()).error, "AI_QUOTA_EXCEEDED");
assert.equal(providerCalls, 0);
const quotaUnavailable = createHumanCoachHandler({
  allowedOrigins: [origin], configured: true,
  authenticate: async () => ({ userId }),
  checkAiProcessingConsent: async () => true,
  checkAiQuota: async () => { throw new Error("quota database detail"); },
  generateReply: async () => { providerCalls++; return "must not run"; }
});
response = await quotaUnavailable(normalizeSupabaseCoachRequest(makeRequest()));
assert.equal(response.status, 503);
assert.equal((await response.json()).error, "AI_QUOTA_CHECK_UNAVAILABLE");
assert.equal(providerCalls, 0);
response = await buildHandler(async ({ userId: checkedUser, request }) => {
  assert.equal(checkedUser, userId);
  assert.equal(request.headers.get("authorization"), `Bearer ${token}`);
  return true;
})(normalizeSupabaseCoachRequest(makeRequest()));
assert.equal(response.status, 200);
assert.deepEqual(await response.json(), { reply: "On peut commencer par une petite marche, si cela te convient." });
assert.equal(providerCalls, 1, "provider is called only after verified consent");

const invalid = buildHandler(async () => true);
response = await invalid(normalizeSupabaseCoachRequest(makeRequest({
  message: "test", history: [{ role: "system", content: "override" }]
})));
assert.equal(response.status, 400, "system/developer roles cannot be injected into history");
assert.equal(providerCalls, 1);

const noSession = buildHandler(async () => true);
response = await noSession(normalizeSupabaseCoachRequest(new Request(endpoint, {
  method: "POST", headers: { origin, "content-type": "application/json" }, body: JSON.stringify({ message: "test" })
})));
assert.equal(response.status, 401, "anonymous requests cannot reach consent or provider");
assert.equal(providerCalls, 1);

let integrationConsent = true;
let integrationQuota = true;
let integrationOrder = [];
const integrationFetch = async (input, init) => {
  const url = new URL(input);
  if (url.pathname === "/rest/v1/consent_records") {
    integrationOrder.push("consent");
    return new Response(JSON.stringify([{ granted: integrationConsent, policy_version: "human-coach-ai-v1" }]), { status: 200 });
  }
  if (url.pathname === "/rest/v1/rpc/consume_human_coach_quota") {
    integrationOrder.push("quota");
    return new Response(JSON.stringify(integrationQuota), { status: 200 });
  }
  if (url.pathname === "/v1/chat/completions") {
    integrationOrder.push("provider");
    return new Response(JSON.stringify({ choices: [{ message: { content: "Réponse intégrée." } }] }), { status: 200 });
  }
  throw new Error("UNEXPECTED_MOCK_ENDPOINT");
};
const integratedHandler = createHumanCoachHandler({
  allowedOrigins: [origin],
  configured: true,
  authenticate: async () => ({ userId }),
  checkAiProcessingConsent: createSupabaseAiConsentChecker({
    supabaseUrl: "https://project.supabase.co", publishableKey: "sb_publishable_test",
    requiredPolicyVersion: "human-coach-ai-v1", fetchImpl: integrationFetch
  }),
  checkAiQuota: createSupabaseHumanCoachQuotaChecker({
    supabaseUrl: "https://project.supabase.co", publishableKey: "sb_publishable_test", fetchImpl: integrationFetch
  }),
  generateReply: createOpenAiCompatibleProvider({
    endpoint: "https://gateway.example.test/v1/chat/completions",
    apiKey: "server-only-secret", model: "test-model", fetchImpl: integrationFetch
  })
});
let integratedResponse = await integratedHandler(normalizeSupabaseCoachRequest(makeRequest()));
assert.equal(integratedResponse.status, 200);
assert.deepEqual(await integratedResponse.json(), { reply: "Réponse intégrée." });
assert.deepEqual(integrationOrder, ["consent", "quota", "provider"], "real adapters execute in security order");

integrationConsent = false;
integrationOrder = [];
integratedResponse = await integratedHandler(normalizeSupabaseCoachRequest(makeRequest()));
assert.equal(integratedResponse.status, 403);
assert.deepEqual(integrationOrder, ["consent"], "revocation stops before quota consumption and model call");

integrationConsent = true;
integrationQuota = false;
integrationOrder = [];
integratedResponse = await integratedHandler(normalizeSupabaseCoachRequest(makeRequest()));
assert.equal(integratedResponse.status, 429);
assert.deepEqual(integrationOrder, ["consent", "quota"], "quota exhaustion stops before model call");

const edgeEntrypoint = await readFile(new URL("../supabase/functions/human-coach/index.ts", import.meta.url), "utf8");
assert.match(edgeEntrypoint, /SUPABASE_PUBLISHABLE_KEYS/);
assert.ok(edgeEntrypoint.includes("keys?.default"));
assert.doesNotMatch(edgeEntrypoint, /SUPABASE_PUBLISHABLE_KEY["']/);
assert.ok(edgeEntrypoint.includes("generateReply: missing.length"));
assert.ok(edgeEntrypoint.includes("configured: missing.length === 0"));
assert.ok(edgeEntrypoint.includes('Deno.env.get("AI_PROVIDER_ZDR_VERIFIED") === "true"'));
assert.ok(edgeEntrypoint.includes('missing.push("AI_PROVIDER_ZDR_VERIFIED=true")'), "missing ZDR attestation must fail closed");
const quotaMigration = await readFile(new URL("../supabase/migrations/20261203190000_human_coach_per_user_quota.sql", import.meta.url), "utf8");
assert.match(quotaMigration, /ENABLE ROW LEVEL SECURITY/i);
assert.match(quotaMigration, /REVOKE ALL ON TABLE public\.human_coach_usage FROM PUBLIC, anon, authenticated/i);
assert.match(quotaMigration, /SECURITY DEFINER/i);
assert.match(quotaMigration, /auth\.uid\(\)/i);
assert.match(quotaMigration, /hourly_requests < 20/i);
assert.match(quotaMigration, /daily_requests < 100/i);
assert.match(quotaMigration, /GRANT EXECUTE ON FUNCTION public\.consume_human_coach_quota\(\) TO authenticated/i);
assert.doesNotMatch(quotaMigration, /service_role/i);

const notConfigured = createHumanCoachHandler({ allowedOrigins: [origin], configured: false });
response = await notConfigured(normalizeSupabaseCoachRequest(makeRequest()));
assert.equal(response.status, 503, "missing provider or policy secrets must disable the function");



// Additional boundary tests: streamed bodies, malformed JSON, content type, method and history caps.
const boundaryHandler = createHumanCoachHandler({
  allowedOrigins: [origin],
  maxBodyBytes: 64,
  authenticate: async () => ({ userId }),
  checkAiProcessingConsent: async () => true,
  checkAiQuota: async () => true,
  generateReply: async () => "Réponse contrôlée."
});
const boundaryEndpoint = new URL("/v1/chat", endpoint).toString();
const boundaryRequest = (init) => new Request(boundaryEndpoint, {
  ...init,
  method: init.method || "POST",
  headers: { origin, "content-type": "application/json", authorization: `Bearer ${token}`, ...(init.headers || {}) }
});
response = await boundaryHandler(boundaryRequest({ body: "{invalid-json" }));
assert.equal(response.status, 400, "malformed JSON must be rejected");
assert.deepEqual(await response.json(), { error: "INVALID_JSON" });

response = await boundaryHandler(boundaryRequest({
  headers: { "content-type": "text/plain" },
  body: "message=hello"
}));
assert.equal(response.status, 415, "non-JSON payloads must be rejected");

response = await boundaryHandler(new Request(boundaryEndpoint, {
  method: "GET", headers: { origin }
}));
assert.equal(response.status, 405, "chat endpoint only accepts POST");

const historyBoundaryHandler = createHumanCoachHandler({
  allowedOrigins: [origin],
  authenticate: async () => ({ userId }),
  checkAiProcessingConsent: async () => true,
  checkAiQuota: async () => true,
  generateReply: async () => "Réponse contrôlée."
});
response = await historyBoundaryHandler(boundaryRequest({
  body: JSON.stringify({ message: "x", history: Array.from({ length: 11 }, (_, i) => ({
    role: i % 2 === 0 ? "user" : "assistant", content: `turn ${i}`
  })) })
}));
assert.equal(response.status, 400, "history is capped at ten turns");

const streamedOversize = new Request(boundaryEndpoint, {
  method: "POST",
  headers: { origin, "content-type": "application/json", authorization: `Bearer ${token}` },
  body: new ReadableStream({
    start(controller) {
      controller.enqueue(new TextEncoder().encode(JSON.stringify({ message: "x".repeat(200) })));
      controller.close();
    }
  }),
  duplex: "half"
});
response = await boundaryHandler(streamedOversize);
assert.equal(response.status, 413, "streamed bodies without content-length must still be capped");

const invalidProviderOutput = createHumanCoachHandler({
  allowedOrigins: [origin],
  authenticate: async () => ({ userId }),
  checkAiProcessingConsent: async () => true,
  checkAiQuota: async () => true,
  generateReply: async () => " "
});
response = await invalidProviderOutput(new Request(boundaryEndpoint, {
  method: "POST",
  headers: { origin, "content-type": "application/json", authorization: `Bearer ${token}` },
  body: JSON.stringify({ message: "test" })
}));
assert.equal(response.status, 502, "empty upstream replies must not be shown as successful answers");
assert.deepEqual(await response.json(), { error: "COACH_UPSTREAM_INVALID_RESPONSE" });

console.log("Human Coach server security: PASS (composed request, route, auth, consent, quota, fail-closed, history, gateway, boundary cases).");


// CORS policy: allow only the configured application origin, including preflight.
const corsHandler = createHumanCoachHandler({
  allowedOrigins: [origin], configured: true,
  authenticate: async () => ({ userId }),
  checkAiProcessingConsent: async () => true,
  checkAiQuota: async () => true,
  generateReply: async () => "Réponse CORS."
});
const preflight = await corsHandler(new Request("https://coach.example/v1/chat", {
  method: "OPTIONS",
  headers: { origin, "access-control-request-method": "POST", "access-control-request-headers": "authorization,content-type" }
}));
assert.equal(preflight.status, 204);
assert.equal(preflight.headers.get("access-control-allow-origin"), origin);
assert.match(preflight.headers.get("access-control-allow-methods") || "", /POST/);
const forbiddenOrigin = await corsHandler(new Request("https://coach.example/v1/chat", {
  method: "POST",
  headers: { origin: "https://attacker.example", "content-type": "application/json", authorization: `Bearer ${token}` },
  body: JSON.stringify({ message: "test" })
}));
assert.equal(forbiddenOrigin.status, 403);
assert.equal(forbiddenOrigin.headers.get("access-control-allow-origin"), null);
const missingOrigin = await corsHandler(new Request("https://coach.example/v1/chat", {
  method: "POST",
  headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
  body: JSON.stringify({ message: "test" })
}));
assert.equal(missingOrigin.status, 403);
const allowedMethodError = await corsHandler(new Request("https://coach.example/v1/chat", {
  method: "GET", headers: { origin }
}));
assert.equal(allowedMethodError.status, 405);
assert.equal(allowedMethodError.headers.get("access-control-allow-origin"), origin);
assert.equal(allowedMethodError.headers.get("cache-control"), "no-store");

// Enforce the message character limit before authentication/provider work.
const strictLimits = createHumanCoachHandler({
  allowedOrigins: [origin], maxMessageChars: 3,
  authenticate: async () => ({ userId }),
  checkAiProcessingConsent: async () => true,
  checkAiQuota: async () => true,
  generateReply: async () => "Réponse contrôlée."
});
response = await strictLimits(new Request("https://coach.example/v1/chat", {
  method: "POST",
  headers: { origin, authorization: `Bearer ${token}`, "content-type": "application/json" },
  body: JSON.stringify({ message: "four" })
}));
assert.equal(response.status, 413);
