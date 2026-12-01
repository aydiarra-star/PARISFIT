import { createHumanCoachHandler } from "../../../api/human-coach/handler.mjs";
import { createSupabaseAiConsentChecker } from "../../../api/human-coach/supabase-consent.mjs";

type CoachIdentity = { userId: string };
type CoachInput = { userId: string; message: string };
type CoachHandlerOptions = {
  allowedOrigins: string[];
  authenticate: (request: Request) => Promise<CoachIdentity | null>;
  checkAiProcessingConsent: (input: { userId: string; request: Request }) => Promise<boolean>;
  generateReply: (input: CoachInput) => Promise<string>;
  maxBodyBytes: number;
  maxMessageChars: number;
  maxReplyChars: number;
};
const createTypedHandler = createHumanCoachHandler as unknown as
  (options: CoachHandlerOptions) => (request: Request) => Promise<Response>;

const required = ["SUPABASE_URL", "SUPABASE_PUBLISHABLE_KEY", "AI_GATEWAY_URL", "AI_GATEWAY_API_KEY", "AI_MODEL", "AI_PROCESSING_POLICY_VERSION"];
const missing = required.filter((name) => !Deno.env.get(name));
const allowedOrigins = (Deno.env.get("PARISFIT_ALLOWED_ORIGINS") || "")
  .split(",")
  .map((value) => value.trim())
  .filter(Boolean);

const checkAiProcessingConsent = missing.length
  ? async (): Promise<boolean> => { throw new Error("CONSENT_ADAPTER_NOT_CONFIGURED"); }
  : createSupabaseAiConsentChecker({
      supabaseUrl: Deno.env.get("SUPABASE_URL")!,
      publishableKey: Deno.env.get("SUPABASE_PUBLISHABLE_KEY")!,
      requiredPolicyVersion: Deno.env.get("AI_PROCESSING_POLICY_VERSION")!,
    });

const handler = createTypedHandler({
  allowedOrigins,
  maxBodyBytes: 8192,
  maxMessageChars: 2000,
  maxReplyChars: 8000,

  // Ask Supabase Auth to validate the access token; never trust a decoded JWT alone.
  authenticate: async (request: Request): Promise<CoachIdentity> => {
    const authorization = request.headers.get("authorization") || "";
    if (!/^Bearer\s+\S+$/i.test(authorization)) throw new Error("Missing bearer token");

    const authUrl = new URL("/auth/v1/user", Deno.env.get("SUPABASE_URL")!);
    const response = await fetch(authUrl, {
      method: "GET",
      headers: {
        apikey: Deno.env.get("SUPABASE_PUBLISHABLE_KEY")!,
        authorization,
      },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error("Invalid session");
    const user = await response.json();
    if (typeof user?.id !== "string" || !user.id) throw new Error("Invalid user");
    return { userId: user.id };
  },

  // Query the latest ai_processing decision with the caller's JWT. Postgres RLS
  // restricts this read to the authenticated owner; no service-role key exists here.
  checkAiProcessingConsent,

  // OpenAI-compatible gateway contract. The provider key stays in Edge Function secrets.
  generateReply: async ({ message }: CoachInput): Promise<string> => {
    const response = await fetch(Deno.env.get("AI_GATEWAY_URL")!, {
      method: "POST",
      headers: {
        authorization: `Bearer ${Deno.env.get("AI_GATEWAY_API_KEY")!}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: Deno.env.get("AI_MODEL")!,
        messages: [
          {
            role: "system",
            content: "Tu es PARISFIT Human Coach, un accompagnateur de bien-être chaleureux et respectueux. Donne des informations générales, encourage l'autonomie et ne culpabilise jamais. Ne pose aucun diagnostic médical ou psychologique, ne prescris pas de traitement et ne prétends pas remplacer un professionnel. Si la demande décrit une urgence ou un danger immédiat, encourage à contacter les services d'urgence locaux ou une personne de confiance. Réponds en français, clairement et sans inventer de données personnelles.",
          },
          { role: "user", content: message },
        ],
        temperature: 0.6,
        max_tokens: 700,
      }),
      signal: AbortSignal.timeout(25000),
    });
    if (!response.ok) throw new Error("AI gateway unavailable");
    const result = await response.json();
    const reply = result?.choices?.[0]?.message?.content;
    if (typeof reply !== "string" || !reply.trim()) throw new Error("Empty model response");
    return reply.trim();
  },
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
