# Human Coach — Supabase Edge Function adapter

This is a deployment adapter, not a deployed service. The dedicated PARISFIT Supabase project exists in the Paris region, but this function has not been deployed.

## Required project configuration

Set these as Edge Function secrets; never put them in the PWA or commit them:

- `SUPABASE_URL`: URL of the dedicated PARISFIT project.
- `SUPABASE_PUBLISHABLE_KEY`: publishable key for that project. It is used only server-side for Auth validation and the RLS-scoped consent read.
- `PARISFIT_ALLOWED_ORIGINS`: comma-separated exact HTTPS origins for the production app and approved preview origins. Do not use `*`.
- `AI_GATEWAY_URL`: HTTPS URL of an OpenAI-compatible chat-completions endpoint.
- `AI_GATEWAY_API_KEY`: provider credential.
- `AI_MODEL`: model identifier supported by the selected gateway.
- `AI_PROCESSING_POLICY_VERSION`: exact version identifier of the AI-processing consent notice presented to the user. An older version, missing decision or denied/revoked decision blocks provider access.

Do not configure a service-role key. The function reads only the caller's latest `ai_processing` decision from `public.consent_records`, forwarding the verified user's bearer token so the table's owner-only RLS policy applies. A missing decision, non-granted decision, outdated policy version, or database error blocks the model call. No conversation is stored.

## Authentication

Keep Supabase Edge Function JWT verification enabled at the gateway. The adapter also calls `/auth/v1/user` with the incoming bearer token and rejects the request unless Supabase Auth returns a user ID. Never authorize from decoded client claims or `user_metadata`.

## Data handling

- Only the current message is sent to the model; no profile, health, mood or activity data is attached.
- No conversation history is persisted.
- The function does not log prompts, responses, tokens or provider errors.
- Provider errors are replaced with a generic unavailable response.
- A missing environment variable makes the function return HTTP 503.
- `AI_PROCESSING_POLICY_VERSION` must match the `policy_version` of the latest granted `ai_processing` decision; do not reuse an old approval after changing the consent notice.
- The first version has no distributed rate limiter. Do not expose it to general users until a per-user quota / abuse control is added and verified.

## Deployment gate

Before deployment, create or designate a dedicated PARISFIT project, verify the project region and pricing, set the exact app origins, configure secrets, run the function tests against that project, and verify JWT enforcement. No project has been created and no function has been deployed as part of this PR.
