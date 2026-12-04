DO $$
DECLARE
  v_user_a uuid := '11111111-1111-4111-8111-111111111111';
  v_user_b uuid := '22222222-2222-4222-8222-222222222222';
  v_user_c uuid := '33333333-3333-4333-8333-333333333333';
  v_allowed boolean;
  v_hourly integer;
  v_daily integer;
  i integer;
  batch integer;
BEGIN
  IF NOT (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.human_coach_usage'::regclass) THEN
    RAISE EXCEPTION 'RLS is not enabled';
  END IF;
  IF has_table_privilege('authenticated', 'public.human_coach_usage', 'SELECT')
     OR has_table_privilege('authenticated', 'public.human_coach_usage', 'INSERT')
     OR has_table_privilege('authenticated', 'public.human_coach_usage', 'UPDATE')
     OR has_table_privilege('authenticated', 'public.human_coach_usage', 'DELETE')
     OR has_table_privilege('anon', 'public.human_coach_usage', 'SELECT') THEN
    RAISE EXCEPTION 'Direct table privileges were granted unexpectedly';
  END IF;
  IF NOT has_function_privilege('authenticated', 'public.consume_human_coach_quota()', 'EXECUTE')
     OR has_function_privilege('anon', 'public.consume_human_coach_quota()', 'EXECUTE')
      THEN
    RAISE EXCEPTION 'RPC execute privileges are incorrect';
  END IF;

  -- Anonymous invocation must be rejected before any quota row is created.
  PERFORM set_config('request.jwt.claim.sub', '', true);
  BEGIN
    PERFORM public.consume_human_coach_quota();
    RAISE EXCEPTION 'Anonymous quota call should have failed';
  EXCEPTION WHEN SQLSTATE '28000' THEN
    NULL;
  END;

  -- User A: twenty requests allowed in the current hour; request 21 is denied.
  PERFORM set_config('request.jwt.claim.sub', v_user_a::text, true);
  FOR i IN 1..20 LOOP
    SELECT public.consume_human_coach_quota() INTO v_allowed;
    IF v_allowed IS DISTINCT FROM true THEN
      RAISE EXCEPTION 'User A request % should have been allowed', i;
    END IF;
  END LOOP;
  SELECT public.consume_human_coach_quota() INTO v_allowed;
  IF v_allowed IS DISTINCT FROM false THEN
    RAISE EXCEPTION 'User A request 21 should have been denied';
  END IF;

  -- User B: separate quota; simulate five successive hourly windows without changing day.
  PERFORM set_config('request.jwt.claim.sub', v_user_b::text, true);
  FOR batch IN 1..5 LOOP
    FOR i IN 1..20 LOOP
      SELECT public.consume_human_coach_quota() INTO v_allowed;
      IF v_allowed IS DISTINCT FROM true THEN
        RAISE EXCEPTION 'User B daily request % should have been allowed', ((batch - 1) * 20 + i);
      END IF;
    END LOOP;
    UPDATE public.human_coach_usage
      SET hour_window_start = hour_window_start - interval '1 hour'
      WHERE user_id = v_user_b;
  END LOOP;
  SELECT public.consume_human_coach_quota() INTO v_allowed;
  IF v_allowed IS DISTINCT FROM false THEN
    RAISE EXCEPTION 'User B request 101 should have been denied by daily limit';
  END IF;

  SELECT hourly_requests, daily_requests INTO v_hourly, v_daily
    FROM public.human_coach_usage WHERE user_id = v_user_b;
  IF v_daily <> 100 THEN
    RAISE EXCEPTION 'Expected 100 daily requests, got %', v_daily;
  END IF;
  IF (SELECT count(*) FROM public.human_coach_usage) <> 2 THEN
    RAISE EXCEPTION 'Per-user isolation failed';
  END IF;

  -- User C: a new hour and a new UTC day reset both counters independently.
  PERFORM set_config('request.jwt.claim.sub', v_user_c::text, true);
  SELECT public.consume_human_coach_quota() INTO v_allowed;
  IF v_allowed IS DISTINCT FROM true THEN
    RAISE EXCEPTION 'User C first request should be allowed';
  END IF;
  UPDATE public.human_coach_usage
    SET hour_window_start = hour_window_start - interval '1 hour',
        day_window_start = day_window_start - interval '1 day'
    WHERE user_id = v_user_c;
  SELECT public.consume_human_coach_quota() INTO v_allowed;
  IF v_allowed IS DISTINCT FROM true THEN
    RAISE EXCEPTION 'User C request after window rollover should be allowed';
  END IF;
  SELECT hourly_requests, daily_requests INTO v_hourly, v_daily
    FROM public.human_coach_usage WHERE user_id = v_user_c;
  IF v_hourly <> 1 OR v_daily <> 1 THEN
    RAISE EXCEPTION 'Quota windows did not reset: hourly %, daily %', v_hourly, v_daily;
  END IF;
  IF (SELECT count(*) FROM public.human_coach_usage) <> 3 THEN
    RAISE EXCEPTION 'Expected isolated quota rows for three users';
  END IF;
END $$;

SELECT 'HUMAN_COACH_QUOTA_SQL_INTEGRATION_PASS' AS result;
