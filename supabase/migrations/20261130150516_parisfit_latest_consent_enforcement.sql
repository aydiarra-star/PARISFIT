-- PARISFIT: require the latest explicit consent before storing activity,
-- wellbeing check-ins, or coach memory. Reconstructed on 2026-12-04 from the
-- live project's pg_policies catalog; the remote version is already applied.
BEGIN;

DROP POLICY IF EXISTS activities_insert_own ON public.activity_logs;
DROP POLICY IF EXISTS activities_insert_with_latest_consent ON public.activity_logs;
CREATE POLICY activities_insert_with_latest_consent
  ON public.activity_logs FOR INSERT TO authenticated
  WITH CHECK (
    (SELECT auth.uid()) = user_id
    AND EXISTS (
      SELECT 1
      FROM public.consent_records c
      WHERE c.user_id = (SELECT auth.uid())
        AND c.purpose = 'activity_tracking'
        AND c.granted = true
        AND NOT EXISTS (
          SELECT 1
          FROM public.consent_records newer
          WHERE newer.user_id = c.user_id
            AND newer.purpose = c.purpose
            AND ROW(newer.decided_at, newer.id) > ROW(c.decided_at, c.id)
        )
    )
  );

DROP POLICY IF EXISTS activities_update_own ON public.activity_logs;
DROP POLICY IF EXISTS activities_update_with_latest_consent ON public.activity_logs;
CREATE POLICY activities_update_with_latest_consent
  ON public.activity_logs FOR UPDATE TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK (
    (SELECT auth.uid()) = user_id
    AND EXISTS (
      SELECT 1
      FROM public.consent_records c
      WHERE c.user_id = (SELECT auth.uid())
        AND c.purpose = 'activity_tracking'
        AND c.granted = true
        AND NOT EXISTS (
          SELECT 1
          FROM public.consent_records newer
          WHERE newer.user_id = c.user_id
            AND newer.purpose = c.purpose
            AND ROW(newer.decided_at, newer.id) > ROW(c.decided_at, c.id)
        )
    )
  );

DROP POLICY IF EXISTS checkins_insert_own ON public.wellbeing_checkins;
DROP POLICY IF EXISTS checkins_insert_with_latest_consent ON public.wellbeing_checkins;
CREATE POLICY checkins_insert_with_latest_consent
  ON public.wellbeing_checkins FOR INSERT TO authenticated
  WITH CHECK (
    (SELECT auth.uid()) = user_id
    AND EXISTS (
      SELECT 1
      FROM public.consent_records c
      WHERE c.user_id = (SELECT auth.uid())
        AND c.purpose = 'wellbeing_tracking'
        AND c.granted = true
        AND NOT EXISTS (
          SELECT 1
          FROM public.consent_records newer
          WHERE newer.user_id = c.user_id
            AND newer.purpose = c.purpose
            AND ROW(newer.decided_at, newer.id) > ROW(c.decided_at, c.id)
        )
    )
  );

DROP POLICY IF EXISTS checkins_update_own ON public.wellbeing_checkins;
DROP POLICY IF EXISTS checkins_update_with_latest_consent ON public.wellbeing_checkins;
CREATE POLICY checkins_update_with_latest_consent
  ON public.wellbeing_checkins FOR UPDATE TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK (
    (SELECT auth.uid()) = user_id
    AND EXISTS (
      SELECT 1
      FROM public.consent_records c
      WHERE c.user_id = (SELECT auth.uid())
        AND c.purpose = 'wellbeing_tracking'
        AND c.granted = true
        AND NOT EXISTS (
          SELECT 1
          FROM public.consent_records newer
          WHERE newer.user_id = c.user_id
            AND newer.purpose = c.purpose
            AND ROW(newer.decided_at, newer.id) > ROW(c.decided_at, c.id)
        )
    )
  );

DROP POLICY IF EXISTS memory_insert_own ON public.coach_memory_items;
DROP POLICY IF EXISTS memory_insert_with_latest_consent ON public.coach_memory_items;
CREATE POLICY memory_insert_with_latest_consent
  ON public.coach_memory_items FOR INSERT TO authenticated
  WITH CHECK (
    (SELECT auth.uid()) = user_id
    AND EXISTS (
      SELECT 1
      FROM public.consent_records c
      WHERE c.user_id = (SELECT auth.uid())
        AND c.purpose = 'coach_memory'
        AND c.granted = true
        AND NOT EXISTS (
          SELECT 1
          FROM public.consent_records newer
          WHERE newer.user_id = c.user_id
            AND newer.purpose = c.purpose
            AND ROW(newer.decided_at, newer.id) > ROW(c.decided_at, c.id)
        )
    )
  );

DROP POLICY IF EXISTS memory_update_own ON public.coach_memory_items;
DROP POLICY IF EXISTS memory_update_with_latest_consent ON public.coach_memory_items;
CREATE POLICY memory_update_with_latest_consent
  ON public.coach_memory_items FOR UPDATE TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK (
    (SELECT auth.uid()) = user_id
    AND EXISTS (
      SELECT 1
      FROM public.consent_records c
      WHERE c.user_id = (SELECT auth.uid())
        AND c.purpose = 'coach_memory'
        AND c.granted = true
        AND NOT EXISTS (
          SELECT 1
          FROM public.consent_records newer
          WHERE newer.user_id = c.user_id
            AND newer.purpose = c.purpose
            AND ROW(newer.decided_at, newer.id) > ROW(c.decided_at, c.id)
        )
    )
  );

COMMIT;
