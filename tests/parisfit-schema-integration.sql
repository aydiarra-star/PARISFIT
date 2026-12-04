-- Integration test for the reconstructed PARISFIT baseline and RLS.
-- Runs only against disposable PostgreSQL in CI and rolls back all fixtures.
BEGIN;

DO $$
DECLARE
  v_table text;
  v_count integer;
  v_rows integer;
BEGIN
  FOREACH v_table IN ARRAY ARRAY[
    'profiles','user_preferences','consent_records','fitness_goals',
    'activity_logs','wellbeing_checkins','coach_memory_items'
  ] LOOP
    IF to_regclass('public.' || v_table) IS NULL THEN
      RAISE EXCEPTION 'Missing expected table: %', v_table;
    END IF;
    IF NOT (SELECT relrowsecurity FROM pg_class WHERE oid = to_regclass('public.' || v_table)) THEN
      RAISE EXCEPTION 'RLS is not enabled on %', v_table;
    END IF;
    IF has_table_privilege('anon', 'public.' || v_table, 'SELECT') THEN
      RAISE EXCEPTION 'anon unexpectedly has SELECT on %', v_table;
    END IF;
    IF NOT has_table_privilege('authenticated', 'public.' || v_table, 'SELECT') THEN
      RAISE EXCEPTION 'authenticated lacks SELECT on %', v_table;
    END IF;
  END LOOP;

  SELECT count(*) INTO v_count
  FROM pg_policies
  WHERE schemaname = 'public'
    AND tablename = ANY (ARRAY[
      'profiles','user_preferences','consent_records','fitness_goals',
      'activity_logs','wellbeing_checkins','coach_memory_items'
    ]);
  IF v_count <> 26 THEN
    RAISE EXCEPTION 'Expected 26 owner/consent policies, got %', v_count;
  END IF;

  IF has_table_privilege('authenticated','public.consent_records','INSERT')
     OR has_table_privilege('authenticated','public.consent_records','UPDATE')
     OR has_table_privilege('authenticated','public.consent_records','DELETE') THEN
    RAISE EXCEPTION 'Consent table-level INSERT/UPDATE/DELETE must be revoked';
  END IF;
  IF NOT has_column_privilege('authenticated','public.consent_records','user_id','INSERT')
     OR NOT has_column_privilege('authenticated','public.consent_records','purpose','INSERT')
     OR NOT has_column_privilege('authenticated','public.consent_records','granted','INSERT')
     OR NOT has_column_privilege('authenticated','public.consent_records','policy_version','INSERT')
     OR has_column_privilege('authenticated','public.consent_records','id','INSERT')
     OR has_column_privilege('authenticated','public.consent_records','decided_at','INSERT') THEN
    RAISE EXCEPTION 'Consent column-level INSERT privileges are incorrect';
  END IF;
END $$;

-- Synthetic fixtures are inserted as the database owner, then tested as authenticated.
INSERT INTO public.profiles (id, display_name) VALUES
 ('11111111-1111-4111-8111-111111111111','User A'),
 ('22222222-2222-4222-8222-222222222222','User B');
INSERT INTO public.user_preferences (user_id) VALUES
 ('11111111-1111-4111-8111-111111111111'),
 ('22222222-2222-4222-8222-222222222222');
INSERT INTO public.consent_records (user_id,purpose,granted,policy_version) VALUES
 ('11111111-1111-4111-8111-111111111111','activity_tracking',true,'schema-test-v1'),
 ('11111111-1111-4111-8111-111111111111','wellbeing_tracking',true,'schema-test-v1'),
 ('11111111-1111-4111-8111-111111111111','coach_memory',true,'schema-test-v1'),
 ('22222222-2222-4222-8222-222222222222','activity_tracking',true,'schema-test-v1'),
 ('22222222-2222-4222-8222-222222222222','wellbeing_tracking',true,'schema-test-v1'),
 ('22222222-2222-4222-8222-222222222222','coach_memory',true,'schema-test-v1');
INSERT INTO public.fitness_goals (user_id,title) VALUES
 ('11111111-1111-4111-8111-111111111111','Goal A'),
 ('22222222-2222-4222-8222-222222222222','Goal B');
INSERT INTO public.activity_logs (user_id,activity_type,occurred_at) VALUES
 ('11111111-1111-4111-8111-111111111111','walk',now()),
 ('22222222-2222-4222-8222-222222222222','walk',now());
INSERT INTO public.wellbeing_checkins (user_id,energy_level) VALUES
 ('11111111-1111-4111-8111-111111111111',3),
 ('22222222-2222-4222-8222-222222222222',3);
INSERT INTO public.coach_memory_items (user_id,category,content) VALUES
 ('11111111-1111-4111-8111-111111111111','routine','Morning walk'),
 ('22222222-2222-4222-8222-222222222222','routine','Morning walk');

SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',true);

DO $$
DECLARE
  v_count integer;
  v_rows integer;
BEGIN
  SELECT count(*) INTO v_count FROM public.profiles;
  IF v_count <> 1 THEN RAISE EXCEPTION 'profiles owner visibility failed: %',v_count; END IF;
  SELECT count(*) INTO v_count FROM public.user_preferences;
  IF v_count <> 1 THEN RAISE EXCEPTION 'preferences owner visibility failed: %',v_count; END IF;
  SELECT count(*) INTO v_count FROM public.consent_records;
  IF v_count <> 3 THEN RAISE EXCEPTION 'consent owner visibility failed: %',v_count; END IF;
  SELECT count(*) INTO v_count FROM public.fitness_goals;
  IF v_count <> 1 THEN RAISE EXCEPTION 'goals owner visibility failed: %',v_count; END IF;
  SELECT count(*) INTO v_count FROM public.activity_logs;
  IF v_count <> 1 THEN RAISE EXCEPTION 'activity owner visibility failed: %',v_count; END IF;
  SELECT count(*) INTO v_count FROM public.wellbeing_checkins;
  IF v_count <> 1 THEN RAISE EXCEPTION 'wellbeing owner visibility failed: %',v_count; END IF;
  SELECT count(*) INTO v_count FROM public.coach_memory_items;
  IF v_count <> 1 THEN RAISE EXCEPTION 'memory owner visibility failed: %',v_count; END IF;

  UPDATE public.profiles SET display_name='cross-user-write' WHERE id='22222222-2222-4222-8222-222222222222';
  GET DIAGNOSTICS v_rows = ROW_COUNT;
  IF v_rows <> 0 THEN RAISE EXCEPTION 'cross-user profile update was not blocked'; END IF;
  DELETE FROM public.profiles WHERE id='22222222-2222-4222-8222-222222222222';
  GET DIAGNOSTICS v_rows = ROW_COUNT;
  IF v_rows <> 0 THEN RAISE EXCEPTION 'cross-user profile delete was not blocked'; END IF;

  UPDATE public.user_preferences SET coach_tone='direct' WHERE user_id='22222222-2222-4222-8222-222222222222';
  GET DIAGNOSTICS v_rows = ROW_COUNT;
  IF v_rows <> 0 THEN RAISE EXCEPTION 'cross-user preference update was not blocked'; END IF;
  DELETE FROM public.user_preferences WHERE user_id='22222222-2222-4222-8222-222222222222';
  GET DIAGNOSTICS v_rows = ROW_COUNT;
  IF v_rows <> 0 THEN RAISE EXCEPTION 'cross-user preference delete was not blocked'; END IF;

  UPDATE public.fitness_goals SET title='cross-user-write' WHERE user_id='22222222-2222-4222-8222-222222222222';
  GET DIAGNOSTICS v_rows = ROW_COUNT;
  IF v_rows <> 0 THEN RAISE EXCEPTION 'cross-user goal update was not blocked'; END IF;
  DELETE FROM public.fitness_goals WHERE user_id='22222222-2222-4222-8222-222222222222';
  GET DIAGNOSTICS v_rows = ROW_COUNT;
  IF v_rows <> 0 THEN RAISE EXCEPTION 'cross-user goal delete was not blocked'; END IF;

  UPDATE public.activity_logs SET activity_type='cross-user-write' WHERE user_id='22222222-2222-4222-8222-222222222222';
  GET DIAGNOSTICS v_rows = ROW_COUNT;
  IF v_rows <> 0 THEN RAISE EXCEPTION 'cross-user activity update was not blocked'; END IF;
  DELETE FROM public.activity_logs WHERE user_id='22222222-2222-4222-8222-222222222222';
  GET DIAGNOSTICS v_rows = ROW_COUNT;
  IF v_rows <> 0 THEN RAISE EXCEPTION 'cross-user activity delete was not blocked'; END IF;

  UPDATE public.wellbeing_checkins SET energy_level=4 WHERE user_id='22222222-2222-4222-8222-222222222222';
  GET DIAGNOSTICS v_rows = ROW_COUNT;
  IF v_rows <> 0 THEN RAISE EXCEPTION 'cross-user wellbeing update was not blocked'; END IF;
  DELETE FROM public.wellbeing_checkins WHERE user_id='22222222-2222-4222-8222-222222222222';
  GET DIAGNOSTICS v_rows = ROW_COUNT;
  IF v_rows <> 0 THEN RAISE EXCEPTION 'cross-user wellbeing delete was not blocked'; END IF;

  UPDATE public.coach_memory_items SET content='cross-user-write' WHERE user_id='22222222-2222-4222-8222-222222222222';
  GET DIAGNOSTICS v_rows = ROW_COUNT;
  IF v_rows <> 0 THEN RAISE EXCEPTION 'cross-user memory update was not blocked'; END IF;
  DELETE FROM public.coach_memory_items WHERE user_id='22222222-2222-4222-8222-222222222222';
  GET DIAGNOSTICS v_rows = ROW_COUNT;
  IF v_rows <> 0 THEN RAISE EXCEPTION 'cross-user memory delete was not blocked'; END IF;

  BEGIN
    INSERT INTO public.consent_records(user_id,purpose,granted,policy_version)
    VALUES ('22222222-2222-4222-8222-222222222222','ai_processing',true,'schema-test-v1');
    RAISE EXCEPTION 'cross-user consent insert unexpectedly succeeded';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;

  -- Revoke in the same transaction after a grant: the newer sequence must win.
  INSERT INTO public.consent_records(user_id,purpose,granted,policy_version)
  VALUES ('11111111-1111-4111-8111-111111111111','activity_tracking',false,'schema-test-v1');
  BEGIN
    INSERT INTO public.activity_logs(user_id,activity_type,occurred_at)
    VALUES ('11111111-1111-4111-8111-111111111111','run',now());
    RAISE EXCEPTION 'activity insert succeeded after latest consent revocation';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;

  INSERT INTO public.consent_records(user_id,purpose,granted,policy_version)
  VALUES ('11111111-1111-4111-8111-111111111111','wellbeing_tracking',false,'schema-test-v1');
  BEGIN
    INSERT INTO public.wellbeing_checkins(user_id,energy_level)
    VALUES ('11111111-1111-4111-8111-111111111111',4);
    RAISE EXCEPTION 'wellbeing insert succeeded after latest consent revocation';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;

  INSERT INTO public.consent_records(user_id,purpose,granted,policy_version)
  VALUES ('11111111-1111-4111-8111-111111111111','coach_memory',false,'schema-test-v1');
  BEGIN
    INSERT INTO public.coach_memory_items(user_id,category,content)
    VALUES ('11111111-1111-4111-8111-111111111111','routine','Should be blocked');
    RAISE EXCEPTION 'memory insert succeeded after latest consent revocation';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
END $$;

RESET ROLE;
ROLLBACK;

SELECT 'PARISFIT_SCHEMA_RLS_INTEGRATION_PASS' AS result;
