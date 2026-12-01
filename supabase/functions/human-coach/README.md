# Human Coach — Supabase Edge Function adapter

This is a deployment adapter, not a deployed service. A dedicated PARISFIT Supabase project now exists (iscgjhkzzpmrjexwxhpz, Paris region). The function has not been deployed.

## Required project configuration

Set these as Edge Function secrets; never put them in the PWA or commit them:

- `SUPABASE_URL`: URL of the dedicated PARISFIT project.
- `SUPABASE_PUBLISHABLE_KEY`: publishable key for that project. It is used only server-side here to call Auth's user endpoint.
- `PARISFIT_ALLOWED_ORIGINS`: comma-separated exact HTTPS origins for the production app and approved preview origins. Do not use `*`.
- `AI_GATEWAY_URL`: HTTPS URL of an OpenAI-compatible chat-completions endpoint.
- `AI_GATEWAY_API_KEY`: provider credential.
- `AI_MODEL`: model identifier supported by the selected gateway.

Do not configure a service-role key. The function does not access the database or store conversations.

## Authentication

Keep Supabase Edge Function JWT verification enabled at the gateway. The adapter also calls `/auth/v1/user` with the incoming bearer token and rejects the request unless Supabase Auth returns a user ID. Never authorize from decoded client claims or `user_metadata`.

## Data handling

- Only the current message is sent to the model; no profile, health, mood or activity data is attached.
- No conversation history is persisted.
- The function does not log prompts, responses, tokens or provider errors.
- Provider errors are replaced with a generic unavailable response.
- A missing environment variable makes the function return HTTP 503.
- The first version has no distributed rate limiter. Do not expose it to general users until a per-user quota / abuse control is added and verified.

## Deployment gate

Before deployment, set the exact app origins, configure the AI gateway secrets, add per-user quotas and abuse controls, run integration tests against the dedicated PARISFIT project, and verify JWT enforcement. No function has been deployed.
