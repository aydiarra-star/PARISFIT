import assert from "node:assert/strict";
import { createHumanCoachHandler } from "../api/human-coach/handler.mjs";

const origin = "https://aydiarra-star.github.io";
const url = "https://api.example.test/v1/chat";
const request = (body, extra = {}) => new Request(url, {
  method: "POST",
  headers: { origin, "content-type": "application/json", ...extra },
  body: JSON.stringify(body)
});

const unconfigured = createHumanCoachHandler({ allowedOrigins: [origin] });
let response = await unconfigured(request({ message: "Bonjour" }));
assert.equal(response.status, 503, "missing auth/provider adapters must fail closed");
assert.equal((await response.json()).error, "COACH_API_NOT_CONFIGURED");

response = await unconfigured(new Request(url, { method: "OPTIONS", headers: { origin, "access-control-request-method": "POST" } }));
assert.equal(response.status, 204, "browser preflight must succeed for an approved origin");
assert.match(response.headers.get("access-control-allow-headers") || "", /apikey/i);
assert.match(response.headers.get("access-control-allow-headers") || "", /x-client-info/i);

response = await unconfigured(request({ message: "Bonjour" }, { origin: "https://evil.example" }));
assert.equal(response.status, 403, "unknown browser origins must be rejected");

const calls = [];
const configured = createHumanCoachHandler({
  allowedOrigins: [origin],
  authenticate: async req => {
    assert.match(req.headers.get("authorization") || "", /^Bearer valid-session$/);
    return { userId: "user-123" };
  },
  generateReply: async input => {
    calls.push(input);
    return "Bonjour. Comment puis-je t'aider ?";
  }
});

response = await configured(request({ message: "  Bonjour  " }));
assert.equal(response.status, 401, "invalid or absent session must be rejected");
response = await configured(request({ message: "Bonjour" }, { authorization: "Bearer valid-session" }));
assert.equal(response.status, 200);
assert.deepEqual(await response.json(), { reply: "Bonjour. Comment puis-je t'aider ?" });
assert.deepEqual(calls, [{ userId: "user-123", message: "Bonjour" }]);

response = await configured(request({ message: "   " }, { authorization: "Bearer valid-session" }));
assert.equal(response.status, 400, "empty messages must be rejected");

const smallLimit = createHumanCoachHandler({
  allowedOrigins: [origin], maxMessageChars: 4,
  authenticate: async () => ({ userId: "u" }),
  generateReply: async () => "ok"
});
response = await smallLimit(request({ message: "bonjour" }, { authorization: "Bearer valid-session" }));
assert.equal(response.status, 413, "oversized messages must be rejected");

const brokenProvider = createHumanCoachHandler({
  allowedOrigins: [origin],
  authenticate: async () => ({ userId: "u" }),
  generateReply: async () => { throw new Error("sensitive provider diagnostic"); }
});
response = await brokenProvider(request({ message: "test" }, { authorization: "Bearer valid-session" }));
assert.equal(response.status, 502);
assert.deepEqual(await response.json(), { error: "COACH_TEMPORARILY_UNAVAILABLE" });

const health = await unconfigured(new Request("https://api.example.test/healthz"));
assert.equal(health.status, 200);
assert.equal((await health.json()).mode, "adapter-dependent");

console.log("Human Coach API contract: all assertions passed.");
