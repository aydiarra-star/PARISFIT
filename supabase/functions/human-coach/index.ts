import { createHumanCoachHandler } from "../../../api/human-coach/handler.mjs";
import { createSupabaseAiConsentChecker } from "../../../api/human-coach/supabase-consent.mjs";
import { createGroqProvider } from "../../../api/human-coach/groq-provider.mjs";

type CoachIdentity = { userId: string };
type CoachMessage = { role: "user" | "assistant"; content: string };
type CoachInput = { userId: string; message: string; history: CoachMessage[] };
type CoachHandlerOptions = {
  allowedOrigins: string[];
  authenticate: (request: Request) => Promise<CoachIdentity | null>;
  checkAiProcessingConsent: (input: { userId: string; request: Request }) => Promise<boolean>;
  generateReply: (input: CoachInput) => Promise<string>;
  maxBodyBytes: number;
  maxMessageChars: number;
  maxReplyChars: number;
  maxHistoryMessages: number;
  maxHistoryMessageChars: number;
  maxHistoryTotalChars: number;
};
const createTypedHandler = createHumanCoachHandler as unknown as
  (options: CoachHandlerOptions) => (request: Request) => Promise<Response>;

const provider = Deno.env.get("AI_PROVIDER") || "";
const required = ["SUPABASE_URL", "SUPABASE_PUBLISHABLE_KEY", "GROQ_API_KEY", "GROQ_MODEL", "AI_PROCESSING_POLICY_VERSION"];
const missing = required.filter((name) => !Deno.env.get(name));
if (provider !== "groq") missing.push("AI_PROVIDER_UNSUPPORTED");

const allowedOrigins = (Deno.env.get("PARISFIT_ALLOWED_ORIGINS") || "")
  .split(",").map((value) => value.trim()).filter(Boolean);

const checkAiProcessingConsent = missing.length
  ? async (): Promise<boolean> => { throw new Error("CONSENT_ADAPTER_NOT_CONFIGURED"); }
  : createSupabaseAiConsentChecker({
      supabaseUrl: Deno.env.get("SUPABASE_URL")!,
      publishableKey: Deno.env.get("SUPABASE_PUBLISHABLE_KEY")!,
      requiredPolicyVersion: Deno.env.get("AI_PROCESSING_POLICY_VERSION")!,
    });

const generateReply: (input: CoachInput) => Promise<string> = missing.length
  ? async () => { throw new Error("AI_PROVIDER_NOT_CONFIGURED"); }
  : createGroqProvider({
      apiKey: Deno.env.get("GROQ_API_KEY")!,
      model: Deno.env.get("GROQ_MODEL")!,
    });

const handler = createTypedHandler({
  allowedOrigins,
  maxBodyBytes: 16384,
  maxMessageChars: 2000,
  maxReplyChars: 8000,
  maxHistoryMessages: 10,
  maxHistoryMessageChars: 1200,
  maxHistoryTotalChars: 6000,

  // Ask Supabase Auth to validate the access token; never trust a decoded JWT alone.
  authenticate: async (request: Request): Promise<CoachIdentity> => {
    const authorization = request.headers.get("authorization") || "";
    if (!/^Bearer\\s+\\S+$/i.test(authorization)) throw new Error("Missing bearer token");
    const authUrl = new URL("/auth/v1/user", Deno.env.get("SUPABASE_URL")!);
    const response = await fetch(authUrl, {
      method: "GET",
      headers: { apikey: Deno.env.get("SUPABASE_PUBLISHABLE_KEY")!, authorization },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error("Invalid session");
    const user = await response.json();
    if (typeof user?.id !== "string" || !user.id) throw new Error("Invalid user");
    return { userId: user.id };
  },

  // Read the latest ai_processing decision with the caller JWT and RLS.
  checkAiProcessingConsent,
  generateReply,
});

Deno.serve(async (request: Request) => {
  if (missing.length) {
    return new Response(JSON.stringify({ error: "COACH_API_NOT_CONFIGURED" }), {
      status: 503,
      headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
    });
  }
  return handler(request);
});
