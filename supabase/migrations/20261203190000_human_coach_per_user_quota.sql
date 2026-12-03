-- PARISFIT Human Coach: per-user request quota without a service-role key.
-- One row per authenticated user; the security-definer RPC derives identity from auth.uid().

BEGIN;

CREATE TABLE IF NOT EXISTS public.human_coach_usage (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  hour_window_start timestamptz NOT NULL,
  hourly_requests integer NOT NULL DEFAULT 0 CHECK (hourly_requests >= 0),
  day_window_start timestamptz NOT NULL,
  daily_requests integer NOT NULL DEFAULT 0 CHECK (daily_requests >= 0),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.human_coach_usage ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.human_coach_usage FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.consume_human_coach_quota()
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_now timestamptz := clock_timestamp();
  v_hour timestamptz := date_trunc('hour', timezone('UTC', v_now)) AT TIME ZONE 'UTC';
  v_day timestamptz := date_trunc('day', timezone('UTC', v_now)) AT TIME ZONE 'UTC';
  v_hourly integer;
  v_daily integer;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'AUTH_REQUIRED' USING ERRCODE = '28000';
  END IF;

  INSERT INTO public.human_coach_usage (
    user_id, hour_window_start, hourly_requests, day_window_start, daily_requests, updated_at
  ) VALUES (v_user_id, v_hour, 1, v_day, 1, v_now)
  ON CONFLICT (user_id) DO UPDATE SET
    hour_window_start = CASE
      WHEN public.human_coach_usage.hour_window_start < EXCLUDED.hour_window_start
      THEN EXCLUDED.hour_window_start ELSE public.human_coach_usage.hour_window_start END,
    hourly_requests = CASE
      WHEN public.human_coach_usage.hour_window_start < EXCLUDED.hour_window_start
      THEN 1 ELSE public.human_coach_usage.hourly_requests + 1 END,
    day_window_start = CASE
      WHEN public.human_coach_usage.day_window_start < EXCLUDED.day_window_start
      THEN EXCLUDED.day_window_start ELSE public.human_coach_usage.day_window_start END,
    daily_requests = CASE
      WHEN public.human_coach_usage.day_window_start < EXCLUDED.day_window_start
      THEN 1 ELSE public.human_coach_usage.daily_requests + 1 END,
    updated_at = EXCLUDED.updated_at
  WHERE
    (public.human_coach_usage.hour_window_start < EXCLUDED.hour_window_start
      OR public.human_coach_usage.hourly_requests < 20)
    AND
    (public.human_coach_usage.day_window_start < EXCLUDED.day_window_start
      OR public.human_coach_usage.daily_requests < 100)
  RETURNING hourly_requests, daily_requests INTO v_hourly, v_daily;

  IF NOT FOUND THEN
    RETURN false;
  END IF;
  RETURN true;
END;
$$;

REVOKE ALL ON FUNCTION public.consume_human_coach_quota() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_human_coach_quota() TO authenticated;

COMMIT;
