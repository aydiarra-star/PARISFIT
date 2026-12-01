const JSON_HEADERS = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" };

/**
 * @typedef {Object} HumanCoachOptions
 * @property {string[]} [allowedOrigins]
 * @property {(request: Request) => Promise<{userId: string} | null>} [authenticate]
 * @property {(input: {userId: string, request: Request}) => Promise<boolean>} [checkAiProcessingConsent]
 * @property {(input: {userId: string, message: string}) => Promise<string>} [generateReply]
 * @property {number} [maxBodyBytes]
 * @property {number} [maxMessageChars]
 * @property {number} [maxReplyChars]
 */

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
  const reader = request.body.getReader();
  const chunks = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel();
        throw new RangeError("BODY_TOO_LARGE");
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
  return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
}

/**
 * Provider-neutral HTTP handler. Authentication, consent verification and model
 * access are injected by the deployment adapter; absent adapters fail closed.
 * This module deliberately stores and logs no conversation content.
 * @param {HumanCoachOptions} options
 */
export function createHumanCoachHandler(options = {}) {
  const {
    allowedOrigins = [],
    authenticate,
    checkAiProcessingConsent,
    generateReply,
    maxBodyBytes = 8192,
    maxMessageChars = 2000,
    maxReplyChars = 8000
  } = options;
  const origins = new Set(allowedOrigins);

  return async function humanCoachHandler(request) {
    const url = new URL(request.url);
    if (url.pathname === "/healthz" && request.method === "GET") {
      return json({ status: "ok", service: "parisfit-human-coach-api", mode: "adapter-dependent" });
    }
    if (url.pathname !== "/v1/chat") return json({ error: "NOT_FOUND" }, 404);

    const origin = request.headers.get("origin");
    const headers = corsHeaders(origin, origins);
    if (!headers) return json({ error: "ORIGIN_NOT_ALLOWED" }, 403);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
    if (request.method !== "POST") return json({ error: "METHOD_NOT_ALLOWED" }, 405, headers);

    if (typeof authenticate !== "function" ||
        typeof checkAiProcessingConsent !== "function" ||
        typeof generateReply !== "function") {
      return json({ error: "COACH_API_NOT_CONFIGURED" }, 503, headers);
    }
    if (!(request.headers.get("content-type") || "").toLowerCase().startsWith("application/json")) {
      return json({ error: "UNSUPPORTED_MEDIA_TYPE" }, 415, headers);
    }

    let payload;
    try {
      payload = await readJsonLimited(request, maxBodyBytes);
    } catch (error) {
      if (error instanceof RangeError) return json({ error: "PAYLOAD_TOO_LARGE" }, 413, headers);
      return json({ error: "INVALID_JSON" }, 400, headers);
    }

    const message = typeof payload?.message === "string" ? payload.message.trim() : "";
    if (!message) return json({ error: "MESSAGE_REQUIRED" }, 400, headers);
    if (message.length > maxMessageChars) return json({ error: "MESSAGE_TOO_LONG" }, 413, headers);

    let identity;
    try {
      identity = await authenticate(request);
    } catch {
      return json({ error: "UNAUTHORIZED" }, 401, headers);
    }
    if (!identity || typeof identity.userId !== "string" || !identity.userId) {
      return json({ error: "UNAUTHORIZED" }, 401, headers);
    }

    // Consent is checked for every request, after deriving identity from the
    // validated session and immediately before any provider/model processing.
    try {
      const consentGranted = await checkAiProcessingConsent({ userId: identity.userId, request });
      if (consentGranted !== true) {
        return json({ error: "AI_PROCESSING_CONSENT_REQUIRED" }, 403, headers);
      }
    } catch {
      // Consent infrastructure failures must never be interpreted as approval.
      return json({ error: "CONSENT_CHECK_UNAVAILABLE" }, 503, headers);
    }

    try {
      const reply = await generateReply({ userId: identity.userId, message });
      if (typeof reply !== "string" || !reply.trim() || reply.length > maxReplyChars) {
        return json({ error: "COACH_UPSTREAM_INVALID_RESPONSE" }, 502, headers);
      }
      return json({ reply: reply.trim() }, 200, headers);
    } catch {
      return json({ error: "COACH_TEMPORARILY_UNAVAILABLE" }, 502, headers);
    }
  };
}
