-- PARISFIT: make consent decision ordering deterministic, including same-transaction writes.
-- The UUID primary key is random and cannot safely break decided_at ties.
BEGIN;

ALTER TABLE public.consent_records
  ADD COLUMN decision_seq bigint GENERATED ALWAYS AS IDENTITY;

CREATE INDEX consent_records_user_purpose_decision_seq_idx
  ON public.consent_records (user_id, purpose, decision_seq DESC);

DROP POLICY IF EXISTS activities_insert_with_latest_consent ON public.activity_logs;
CREATE POLICY activities_insert_with_latest_consent
  ON public.activity_logs FOR INSERT TO authenticated
  WITH CHECK (
    (SELECT auth.uid()) = user_id
    AND EXISTS (
      SELECT 1 FROM public.consent_records c
      WHERE c.user_id = (SELECT auth.uid())
        AND c.purpose = 'activity_tracking'
        AND c.granted = true
        AND c.decision_seq = (
          SELECT max(latest.decision_seq)
          FROM public.consent_records latest
          WHERE latest.user_id = (SELECT auth.uid())
            AND latest.purpose = 'activity_tracking'
        )
    )
  );

DROP POLICY IF EXISTS activities_update_with_latest_consent ON public.activity_logs;
CREATE POLICY activities_update_with_latest_consent
  ON public.activity_logs FOR UPDATE TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK (
    (SELECT auth.uid()) = user_id
    AND EXISTS (
      SELECT 1 FROM public.consent_records c
      WHERE c.user_id = (SELECT auth.uid())
        AND c.purpose = 'activity_tracking'
        AND c.granted = true
        AND c.decision_seq = (
          SELECT max(latest.decision_seq)
          FROM public.consent_records latest
          WHERE latest.user_id = (SELECT auth.uid())
            AND latest.purpose = 'activity_tracking'
        )
    )
  );

DROP POLICY IF EXISTS checkins_insert_with_latest_consent ON public.wellbeing_checkins;
CREATE POLICY checkins_insert_with_latest_consent
  ON public.wellbeing_checkins FOR INSERT TO authenticated
  WITH CHECK (
    (SELECT auth.uid()) = user_id
    AND EXISTS (
      SELECT 1 FROM public.consent_records c
      WHERE c.user_id = (SELECT auth.uid())
        AND c.purpose = 'wellbeing_tracking'
        AND c.granted = true
        AND c.decision_seq = (
          SELECT max(latest.decision_seq)
          FROM public.consent_records latest
          WHERE latest.user_id = (SELECT auth.uid())
            AND latest.purpose = 'wellbeing_tracking'
        )
    )
  );

DROP POLICY IF EXISTS checkins_update_with_latest_consent ON public.wellbeing_checkins;
CREATE POLICY checkins_update_with_latest_consent
  ON public.wellbeing_checkins FOR UPDATE TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK (
    (SELECT auth.uid()) = user_id
    AND EXISTS (
      SELECT 1 FROM public.consent_records c
      WHERE c.user_id = (SELECT auth.uid())
        AND c.purpose = 'wellbeing_tracking'
        AND c.granted = true
        AND c.decision_seq = (
          SELECT max(latest.decision_seq)
          FROM public.consent_records latest
          WHERE latest.user_id = (SELECT auth.uid())
            AND latest.purpose = 'wellbeing_tracking'
        )
    )
  );

DROP POLICY IF EXISTS memory_insert_with_latest_consent ON public.coach_memory_items;
CREATE POLICY memory_insert_with_latest_consent
  ON public.coach_memory_items FOR INSERT TO authenticated
  WITH CHECK (
    (SELECT auth.uid()) = user_id
    AND EXISTS (
      SELECT 1 FROM public.consent_records c
      WHERE c.user_id = (SELECT auth.uid())
        AND c.purpose = 'coach_memory'
        AND c.granted = true
        AND c.decision_seq = (
          SELECT max(latest.decision_seq)
          FROM public.consent_records latest
          WHERE latest.user_id = (SELECT auth.uid())
            AND latest.purpose = 'coach_memory'
        )
    )
  );

DROP POLICY IF EXISTS memory_update_with_latest_consent ON public.coach_memory_items;
CREATE POLICY memory_update_with_latest_consent
  ON public.coach_memory_items FOR UPDATE TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK (
    (SELECT auth.uid()) = user_id
    AND EXISTS (
      SELECT 1 FROM public.consent_records c
      WHERE c.user_id = (SELECT auth.uid())
        AND c.purpose = 'coach_memory'
        AND c.granted = true
        AND c.decision_seq = (
          SELECT max(latest.decision_seq)
          FROM public.consent_records latest
          WHERE latest.user_id = (SELECT auth.uid())
            AND latest.purpose = 'coach_memory'
        )
    )
  );

COMMIT;
