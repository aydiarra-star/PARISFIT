import { createHumanCoachHandler } from "../../../api/human-coach/handler.mjs";
import { createSupabaseAiConsentChecker } from "../../../api/human-coach/supabase-consent.mjs";
import { createSupabaseHumanCoachQuotaChecker } from "../../../api/human-coach/supabase-quota.mjs";
import { normalizeSupabaseCoachRequest } from "../../../api/human-coach/supabase-request.mjs";
import { createOpenAiCompatibleProvider } from "../../../api/human-coach/openai-compatible-provider.mjs";

type CoachIdentity = { userId: string };
type CoachMessage = { role: "user" | "assistant"; content: string };
type CoachInput = { userId: string; message: string; history: CoachMessage[] };
type CoachHandlerOptions = {
  allowedOrigins: string[];
  configured: boolean;
  authenticate: (request: Request) => Promise<CoachIdentity | null>;
  checkAiProcessingConsent: (input: { userId: string; request: Request }) => Promise<boolean>;
  checkAiQuota: (input: { userId: string; request: Request }) => Promise<boolean>;
  generateReply: (input: CoachInput) => Promise<string>;
  maxBodyBytes: number;
  maxMessageChars: number;
  maxReplyChars: number;
};
const createTypedHandler = createHumanCoachHandler as unknown as
  (options: CoachHandlerOptions) => (request: Request) => Promise<Response>;

// Supabase injects SUPABASE_URL and SUPABASE_PUBLISHABLE_KEYS automatically.
// The latter is a JSON map of publishable keys; "default" is the project's default key.
const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
let publishableKey = "";
try {
  const keys = JSON.parse(Deno.env.get("SUPABASE_PUBLISHABLE_KEYS") || "{}");
  publishableKey = typeof keys?.default === "string" ? keys.default : "";
} catch {
  publishableKey = "";
}
const required = ["AI_GATEWAY_URL", "AI_GATEWAY_API_KEY", "AI_MODEL", "AI_PROCESSING_POLICY_VERSION"];
const missing = required.filter((name) => !Deno.env.get(name));
// Human data stays blocked until an administrator verifies Global ZDR in the provider console.
const zdrVerified = Deno.env.get("AI_PROVIDER_ZDR_VERIFIED") === "true";
if (!zdrVerified) missing.push("AI_PROVIDER_ZDR_VERIFIED=true");
if (!supabaseUrl) missing.push("SUPABASE_URL");
if (!publishableKey) missing.push("SUPABASE_PUBLISHABLE_KEYS.default");
const allowedOrigins = (Deno.env.get("PARISFIT_ALLOWED_ORIGINS") || "")
  .split(",").map((value) => value.trim()).filter(Boolean);
if (!allowedOrigins.length) missing.push("PARISFIT_ALLOWED_ORIGINS");

const checkAiProcessingConsent = missing.length
  ? async (): Promise<boolean> => { throw new Error("CONSENT_ADAPTER_NOT_CONFIGURED"); }
  : createSupabaseAiConsentChecker({
      supabaseUrl,
      publishableKey,
      requiredPolicyVersion: Deno.env.get("AI_PROCESSING_POLICY_VERSION")!
    });

const checkAiQuota = missing.length
  ? async (): Promise<boolean> => { throw new Error("QUOTA_ADAPTER_NOT_CONFIGURED"); }
  : createSupabaseHumanCoachQuotaChecker({
      supabaseUrl,
      publishableKey
    });

const handler = createTypedHandler({
  allowedOrigins,
  configured: missing.length === 0,
  maxBodyBytes: 16384,
  maxMessageChars: 2000,
  maxReplyChars: 8000,

  // Validate the bearer token with Supabase Auth; never trust decoded client claims.
  authenticate: async (request: Request): Promise<CoachIdentity> => {
    const authorization = request.headers.get("authorization") || "";
    if (!/^Bearer\s+\S+$/i.test(authorization)) throw new Error("Missing bearer token");
    const authUrl = new URL("/auth/v1/user", Deno.env.get("SUPABASE_URL")!);
    const response = await fetch(authUrl, {
      method: "GET",
      headers: { apikey: publishableKey, authorization },
      signal: AbortSignal.timeout(8000)
    });
    if (!response.ok) throw new Error("Invalid session");
    const user = await response.json();
    if (typeof user?.id !== "string" || !user.id) throw new Error("Invalid user");
    return { userId: user.id };
  },

  // The consent adapter queries only the latest ai_processing decision with this user's JWT.
  checkAiProcessingConsent,
  checkAiQuota,

  // OpenAI-compatible gateway. Credentials remain in Edge Function secrets.
  generateReply: missing.length
    ? async (): Promise<string> => { throw new Error("AI_PROVIDER_NOT_CONFIGURED"); }
    : createOpenAiCompatibleProvider({
        endpoint: Deno.env.get("AI_GATEWAY_URL")!,
        apiKey: Deno.env.get("AI_GATEWAY_API_KEY")!,
        model: Deno.env.get("AI_MODEL")!
      })
});

Deno.serve(async (request: Request) => handler(normalizeSupabaseCoachRequest(request)));
