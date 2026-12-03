/**
 * Supabase Edge Functions expose the function name as the URL path. Normalize
 * it to the provider-neutral handler route without changing method or headers.
 */
export function normalizeSupabaseCoachRequest(request) {
  const url = new URL(request.url);
  url.pathname = "/v1/chat";
  url.search = "";
  return new Request(url, request);
}
