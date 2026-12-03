#!/usr/bin/env bash
set -euo pipefail

: "${DATABASE_URL:?DATABASE_URL is required}"
user_id="44444444-4444-4444-8444-444444444444"
parallel_requests=30
tmpdir="$(mktemp -d)"
trap 'rm -rf "$tmpdir"' EXIT

export DATABASE_URL user_id tmpdir
seq 1 "$parallel_requests" | xargs -P "$parallel_requests" -I '{}' sh -c '
  psql "$DATABASE_URL" -X -qAt -v ON_ERROR_STOP=1 \
    -c "SELECT set_config(\$tag\$request.jwt.claim.sub\$tag\$, \$tag\$44444444-4444-4444-8444-444444444444\$tag\$, false); SELECT public.consume_human_coach_quota();" \
    | tail -n 1 > "$tmpdir/{}.result"
'

read -r allowed denied < <(
  cat "$tmpdir"/*.result | awk '$0 == "t" { a++ } $0 == "f" { d++ } END { print a+0, d+0 }'
)
if [[ "$allowed" -ne 20 || "$denied" -ne 10 ]]; then
  printf 'Expected exactly 20 allowed and 10 denied concurrent calls; got %s allowed, %s denied\n' "$allowed" "$denied" >&2
  exit 1
fi

counts="$(psql "$DATABASE_URL" -X -qAt -v ON_ERROR_STOP=1 \
  -c "SELECT hourly_requests::text || ':' || daily_requests::text FROM public.human_coach_usage WHERE user_id = '$user_id'")"
if [[ "$counts" != "20:20" ]]; then
  printf 'Expected persisted counters 20:20 after concurrency race; got %s\n' "$counts" >&2
  exit 1
fi

printf 'HUMAN_COACH_QUOTA_CONCURRENCY_PASS (30 parallel calls, 20 allowed, 10 denied, persisted 20:20)\n'
