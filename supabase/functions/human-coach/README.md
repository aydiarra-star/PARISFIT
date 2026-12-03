# Human Coach — Supabase Edge Function adapter

This is a deployment adapter, not a deployed service. The dedicated PARISFIT Supabase project exists in the Paris region, but this function has not been deployed.

## Required project configuration

Set these as Edge Function secrets; never put them in the PWA or mobile application:

- `SUPABASE_URL`: URL of the dedicated PARISFIT project.
- `SUPABASE_PUBLISHABLE_KEY`: publishable key for Auth validation and the RLS-scoped consent read.
- `PARISFIT_ALLOWED_ORIGINS`: comma-separated exact HTTPS origins for production and approved previews. Never use `*`.
- `AI_PROVIDER`: must be `groq` for this adapter version. Other providers fail closed.
- `GROQ_API_KEY`: Groq API credential, stored only as an Edge Function secret.
- `GROQ_MODEL`: model identifier currently enabled for the account on Groq.
- `AI_PROCESSING_POLICY_VERSION`: exact version of the AI-processing consent notice shown to the user.

Apply the migration `20261203190000_human_coach_per_user_quota.sql` before enabling the function. It creates a private usage table and an authenticated-only RPC. The RPC derives identity from `auth.uid()` and enforces 20 requests/hour and 100 requests/day per user. The function calls it with the caller JWT; no service-role key or client-supplied user ID is used. A quota denial returns HTTP 429; a quota-store outage fails closed with HTTP 503.

The adapter uses the fixed official endpoint `https://api.groq.com/openai/v1/chat/completions`. It does not accept a client-supplied endpoint or fall back to another provider. Never configure a service-role key.

## Authentication and consent

The Supabase function URL is `/functions/v1/human-coach`; the adapter normalizes that incoming path to the provider-neutral `/v1/chat` route before dispatch. This route mapping is covered by a unit test. Keep Supabase Edge Function JWT verification enabled. The adapter also validates the incoming bearer token with Supabase Auth `/auth/v1/user`. It then reads the latest `ai_processing` decision with the caller's token so owner-only RLS applies. Missing, denied/revoked, stale-policy or unavailable consent blocks model access. Consent is rechecked on every request immediately before generation.

## Conversation context

The request accepts:
- `message`: current user message, required, maximum 2,000 characters.
- `history`: optional preceding conversation turns, each containing only `role` (`user` or `assistant`) and `content`.

History is limited to 10 messages, 1,200 characters per message and 6,000 characters total. It must start with a user message, alternate user/assistant, and end with an assistant message. The current message is appended by the provider adapter. System/developer roles and malformed sequences are rejected.

History is supplied by the client and is therefore untrusted context, not verified memory or identity evidence. It is not persisted. Do not send profile, mood, journal, health or activity data unless a separate approved data-minimization design and consent explicitly allow it.

## Safety and privacy

- The system instruction covers fitness, motivation, habits, emotional balance, recovery/sleep/lifestyle and personal development.
- It prohibits diagnosis and treatment, encourages qualified professional support for clinical concerns, and directs immediate-danger situations to local emergency services and a trusted person.
- The provider key stays server-side. No prompts, responses, tokens or provider diagnostics are logged by this adapter.
- Provider errors, including rate limiting, are normalized to a generic temporary-unavailability response.
- Do not use real personal data for initial provider tests. Verify the current Groq account's retention and Zero Data Retention settings before any real user data is sent. The code does not itself prove or enable ZDR.
- A per-user distributed quota / abuse control is not yet implemented. Do not open the service to general users until this control and production privacy review are complete.

## Deployment gate

No secrets are configured and no function has been deployed as part of this change. Before deployment: verify the provider account's actual quotas, retention and ZDR settings; confirm the selected model is available; configure exact origins and secrets; run tests; test the deployed function with synthetic accounts; verify auth, consent revocation, provider failure, rate limits and data handling. No production rollout is authorized by this PR.
