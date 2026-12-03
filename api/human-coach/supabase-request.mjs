/** Normalize Supabase Edge Function URLs to the provider-neutral chat route. */
export function normalizeSupabaseCoachRequest(request) {
  const url = new URL(request.url);
  url.pathname = "/v1/chat";
  url.search = "";
  return new Request(url, request);
}
