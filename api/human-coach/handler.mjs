const JSON_HEADERS = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" };

function json(body, status = 200, headers = {}) {
  return new Response(JSON.stringify(body), { status, headers: { ...JSON_HEADERS, ...headers } });
}
function corsHeaders(origin, allowedOrigins) {
  if (!origin || !allowedOrigins.has(origin)) return null;
  return {
    "access-control-allow-origin": origin,
    "access-control-allow-methods": "POST, OPTIONS",
    "access-control-allow-headers": "authorization, apikey, x-client-info, content-type",
    "vary": "Origin"
  };
}
async function readJsonLimited(request, maxBytes) {
  const declared = Number(request.headers.get("content-length") || 0);
  if (declared > maxBytes) throw new RangeError("BODY_TOO_LARGE");
  if (!request.body) throw new SyntaxError("EMPTY_BODY");
  const reader = request.body.getReader(), chunks = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) { await reader.cancel(); throw new RangeError("BODY_TOO_LARGE"); }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
  return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
}
function validateHistory(value) {
  if (value === undefined) return [];
  if (!Array.isArray(value) || value.length > 10) throw new TypeError("INVALID_HISTORY");
  let previousRole = "assistant", total = 0;
  const history = value.map(item => {
    if (!item || (item.role !== "user" && item.role !== "assistant") || typeof item.content !== "string") {
      throw new TypeError("INVALID_HISTORY");
    }
    const content = item.content.trim();
    if (!content || content.length > 1200 || item.role === previousRole) throw new TypeError("INVALID_HISTORY");
    previousRole = item.role;
    total += content.length;
    if (total > 6000) throw new TypeError("INVALID_HISTORY");
    return { role: item.role, content };
  });
  if (history.length && (history[0].role !== "user" || history.at(-1).role !== "assistant")) {
    throw new TypeError("INVALID_HISTORY");
  }
  return history;
}

/**
 * Provider-neutral handler. Authentication and consent are server adapters.
 * No conversation content is stored or logged by this module.
 */
export function createHumanCoachHandler(options = {}) {
  const {
    allowedOrigins = [], configured = true, authenticate, checkAiProcessingConsent, checkAiQuota, generateReply,
    maxBodyBytes = 16384, maxMessageChars = 2000, maxReplyChars = 8000
  } = options;
  const origins = new Set(allowedOrigins);
  return async function humanCoachHandler(request) {
    const url = new URL(request.url);
    if (url.pathname === "/healthz" && request.method === "GET") {
      return json({ status: "ok", service: "parisfit-human-coach-api", mode: "adapter-dependent" });
    }
    if (url.pathname !== "/v1/chat") return json({ error: "NOT_FOUND" }, 404);
    const headers = corsHeaders(request.headers.get("origin"), origins);
    if (!headers) return json({ error: "ORIGIN_NOT_ALLOWED" }, 403);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
    if (request.method !== "POST") return json({ error: "METHOD_NOT_ALLOWED" }, 405, headers);
    if (!configured || typeof authenticate !== "function" ||
        typeof checkAiProcessingConsent !== "function" || typeof checkAiQuota !== "function" || typeof generateReply !== "function") {
      return json({ error: "COACH_API_NOT_CONFIGURED" }, 503, headers);
    }
    if (!(request.headers.get("content-type") || "").toLowerCase().startsWith("application/json")) {
      return json({ error: "UNSUPPORTED_MEDIA_TYPE" }, 415, headers);
    }
    let payload;
    try { payload = await readJsonLimited(request, maxBodyBytes); }
    catch (error) {
      if (error instanceof RangeError) return json({ error: "PAYLOAD_TOO_LARGE" }, 413, headers);
      return json({ error: "INVALID_JSON" }, 400, headers);
    }
    const message = typeof payload?.message === "string" ? payload.message.trim() : "";
    if (!message) return json({ error: "MESSAGE_REQUIRED" }, 400, headers);
    if (message.length > maxMessageChars) return json({ error: "MESSAGE_TOO_LONG" }, 413, headers);
    let history;
    try { history = validateHistory(payload?.history); }
    catch { return json({ error: "INVALID_CONVERSATION_HISTORY" }, 400, headers); }

    let identity;
    try { identity = await authenticate(request); }
    catch { return json({ error: "UNAUTHORIZED" }, 401, headers); }
    if (!identity || typeof identity.userId !== "string" || !identity.userId) {
      return json({ error: "UNAUTHORIZED" }, 401, headers);
    }

    // Mandatory fail-closed gate: no provider call before latest consent is verified.
    try {
      const granted = await checkAiProcessingConsent({ userId: identity.userId, request });
      if (granted !== true) return json({ error: "AI_PROCESSING_CONSENT_REQUIRED" }, 403, headers);
    } catch {
      return json({ error: "CONSENT_CHECK_UNAVAILABLE" }, 503, headers);
    }

    // Consume a server-side per-user quota only after consent has been verified.
    try {
      const allowed = await checkAiQuota({ userId: identity.userId, request });
      if (allowed !== true) return json({ error: "AI_QUOTA_EXCEEDED" }, 429, headers);
    } catch {
      return json({ error: "AI_QUOTA_CHECK_UNAVAILABLE" }, 503, headers);
    }

    try {
      const reply = await generateReply({ userId: identity.userId, message, history });
      if (typeof reply !== "string" || !reply.trim() || reply.length > maxReplyChars) {
        return json({ error: "COACH_UPSTREAM_INVALID_RESPONSE" }, 502, headers);
      }
      return json({ reply: reply.trim() }, 200, headers);
    } catch {
      return json({ error: "COACH_TEMPORARILY_UNAVAILABLE" }, 502, headers);
    }
  };
}
