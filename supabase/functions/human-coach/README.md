# Human Coach — Supabase Edge Function adapter

This is a deployment adapter, not a deployed service. The dedicated PARISFIT Supabase project exists in the Paris region; this function has not been deployed.

## Required project configuration

Supabase injects `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEYS` automatically. The function reads the `default` publishable key from the injected JSON map; never create a custom secret with a `SUPABASE_` prefix. Set only these custom values as Edge Function secrets; never put them in the PWA or commit them:

- `PARISFIT_ALLOWED_ORIGINS`: comma-separated exact HTTPS origins for the production app and approved preview origins. Do not use `*`.
- `AI_GATEWAY_URL`: HTTPS URL of an OpenAI-compatible chat-completions endpoint.
- `AI_GATEWAY_API_KEY`: provider credential.
- `AI_MODEL`: model identifier supported by the selected gateway.
- `AI_PROCESSING_POLICY_VERSION`: must exactly match the consent policy version shown to the user (currently `human-coach-ai-v1`).
- `AI_PROVIDER_ZDR_VERIFIED`: must be the literal string `true` only after an organization administrator has verified that Global ZDR is active in the actual Groq account. The function remains unavailable when this value is missing or false.

Before enabling the function, apply and verify migration `20261203190000_human_coach_per_user_quota.sql` on the intended Supabase environment. It creates a private per-user quota table and an authenticated RPC; the current limits are 20 requests per hour and 100 per day.

Do not configure a service-role key. The function uses the authenticated user's bearer token to query the latest `ai_processing` consent decision under RLS.

## Request path and authentication

Supabase exposes the function at `/functions/v1/human-coach`; the adapter normalizes this path to the provider-neutral `/v1/chat` handler. Keep Supabase Edge Function JWT verification enabled. The adapter also calls `/auth/v1/user` with the incoming bearer token and rejects the request unless Supabase Auth returns a user ID. Never authorize from decoded client claims or `user_metadata`.

## Consent gate

Every chat request must pass all of these checks before the model is called:

1. Supabase Auth validates the bearer session.
2. The function reads the latest `consent_records` row for the authenticated user and purpose `ai_processing`, ordered by `decided_at` descending.
3. The latest row must be granted and its `policy_version` must exactly equal `AI_PROCESSING_POLICY_VERSION`.
4. Missing, refused, revoked, stale, malformed or unavailable consent data blocks the model call. Lookup outages return a generic HTTP 503; no fail-open fallback exists.
5. The per-user quota RPC consumes one request atomically. The current thresholds are 20/hour and 100/day; exhausted quotas return HTTP 429. A quota lookup outage returns HTTP 503.

The lookup uses the caller's JWT and publishable key. RLS is the authorization boundary; no service-role credential is used.

## Groq privacy gate (before any real user data)

The initial provider candidate is Groq GPT-OSS 20B. Configure `AI_GATEWAY_URL=https://api.groq.com/openai/v1/chat/completions` and `AI_MODEL=openai/gpt-oss-20b`. Confirm the actual account's current limits in Groq Console; provider limits are organization-wide and may differ from published base limits.

Before enabling user traffic, an organization administrator must enable Global Zero Data Retention (ZDR) in [Groq Data Controls](https://console.groq.com/settings/data-controls), verify the setting is active, and disable retention-dependent features such as Batch and fine-tuning. Only then may the administrator set `AI_PROVIDER_ZDR_VERIFIED=true`; the Edge Function checks this flag and stays fail-closed otherwise. Groq states that inference inputs/outputs may otherwise be logged for reliability or abuse investigations for up to 30 days. Review the [Groq data documentation](https://console.groq.com/docs/your-data), Trust Center, Data Processing Addendum and international transfer safeguards before sending personal data. Use synthetic test prompts only until ZDR and the applicable legal terms are verified. Do not send medical records, diagnoses, precise identifiers or other highly sensitive data.

## Data handling

- Only the current message and up to ten bounded previous user/assistant turns are sent to the model.
- Profile, journal, habits, mood, activity and other local app data are not attached automatically.
- Conversation history is held in the browser tab's memory and is not persisted by this function.
- The function does not log prompts, responses, tokens or provider errors.
- Provider errors are replaced with a generic unavailable response.
- A missing environment variable, including the consent policy version, makes the function return HTTP 503.
- Audio, microphone, transcription, durable Coach memory and proactive messages are out of scope and require separate consent and review.

## Deployment gate

Before deployment, set exact app origins, configure all custom secrets, apply and verify the quota migration on a non-production Supabase environment, test the per-user limits and abuse controls, run integration tests against the dedicated PARISFIT project, verify JWT enforcement, enable Groq Global ZDR and record evidence of the active setting. No function has been deployed.
