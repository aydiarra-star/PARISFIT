-- PARISFIT: initial private per-user data schema.
-- Reconstructed on 2026-12-04 from the live project catalog because the
-- original migration source file was absent from the repository.
-- The remote migration history already records this version as applied.
BEGIN;

CREATE TABLE public.profiles (
  id uuid NOT NULL,
  display_name text,
  preferred_language text NOT NULL DEFAULT 'fr',
  timezone text NOT NULL DEFAULT 'Europe/Paris',
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT profiles_pkey PRIMARY KEY (id),
  CONSTRAINT profiles_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE,
  CONSTRAINT profiles_display_name_check CHECK (char_length(display_name) <= 80),
  CONSTRAINT profiles_preferred_language_check CHECK (preferred_language = ANY (ARRAY['fr'::text, 'en'::text, 'wo'::text, 'snk'::text]))
);

CREATE TABLE public.user_preferences (
  user_id uuid NOT NULL,
  coach_tone text NOT NULL DEFAULT 'encouraging',
  reminders_enabled boolean NOT NULL DEFAULT false,
  voice_enabled boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT user_preferences_pkey PRIMARY KEY (user_id),
  CONSTRAINT user_preferences_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE,
  CONSTRAINT user_preferences_coach_tone_check CHECK (coach_tone = ANY (ARRAY['encouraging'::text, 'direct'::text, 'calm'::text, 'energetic'::text]))
);

CREATE TABLE public.consent_records (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  purpose text NOT NULL,
  granted boolean NOT NULL,
  policy_version text NOT NULL,
  decided_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT consent_records_pkey PRIMARY KEY (id),
  CONSTRAINT consent_records_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE,
  CONSTRAINT consent_records_policy_version_check CHECK (char_length(policy_version) >= 1 AND char_length(policy_version) <= 40),
  CONSTRAINT consent_records_purpose_check CHECK (purpose = ANY (ARRAY['activity_tracking'::text, 'wellbeing_tracking'::text, 'coach_context'::text, 'coach_memory'::text, 'proactive_messages'::text, 'voice_input'::text, 'speech_transcription'::text, 'ai_processing'::text]))
);

CREATE TABLE public.fitness_goals (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  title text NOT NULL,
  description text,
  target_value numeric(10,2),
  target_unit text,
  target_date date,
  status text NOT NULL DEFAULT 'active',
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT fitness_goals_pkey PRIMARY KEY (id),
  CONSTRAINT fitness_goals_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE,
  CONSTRAINT fitness_goals_description_check CHECK (char_length(description) <= 500),
  CONSTRAINT fitness_goals_status_check CHECK (status = ANY (ARRAY['active'::text, 'paused'::text, 'completed'::text, 'cancelled'::text])),
  CONSTRAINT fitness_goals_target_unit_check CHECK (target_unit IS NULL OR char_length(target_unit) <= 24),
  CONSTRAINT fitness_goals_target_value_check CHECK (target_value IS NULL OR target_value >= 0::numeric),
  CONSTRAINT fitness_goals_title_check CHECK (char_length(title) >= 1 AND char_length(title) <= 120)
);

CREATE TABLE public.activity_logs (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  activity_type text NOT NULL,
  occurred_at timestamptz NOT NULL,
  duration_minutes integer,
  perceived_effort smallint,
  source text NOT NULL DEFAULT 'manual',
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT activity_logs_pkey PRIMARY KEY (id),
  CONSTRAINT activity_logs_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE,
  CONSTRAINT activity_logs_activity_type_check CHECK (char_length(activity_type) >= 1 AND char_length(activity_type) <= 60),
  CONSTRAINT activity_logs_duration_minutes_check CHECK (duration_minutes IS NULL OR (duration_minutes >= 1 AND duration_minutes <= 1440)),
  CONSTRAINT activity_logs_perceived_effort_check CHECK (perceived_effort IS NULL OR (perceived_effort >= 1 AND perceived_effort <= 10)),
  CONSTRAINT activity_logs_source_check CHECK (source = ANY (ARRAY['manual'::text, 'connected_device'::text]))
);

CREATE TABLE public.wellbeing_checkins (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  checkin_date date NOT NULL DEFAULT CURRENT_DATE,
  energy_level smallint,
  mood_level smallint,
  stress_level smallint,
  sleep_hours numeric(4,2),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT wellbeing_checkins_pkey PRIMARY KEY (id),
  CONSTRAINT wellbeing_checkins_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE,
  CONSTRAINT wellbeing_checkins_energy_level_check CHECK (energy_level IS NULL OR (energy_level >= 1 AND energy_level <= 5)),
  CONSTRAINT wellbeing_checkins_mood_level_check CHECK (mood_level IS NULL OR (mood_level >= 1 AND mood_level <= 5)),
  CONSTRAINT wellbeing_checkins_sleep_hours_check CHECK (sleep_hours IS NULL OR (sleep_hours >= 0::numeric AND sleep_hours <= 24::numeric)),
  CONSTRAINT wellbeing_checkins_stress_level_check CHECK (stress_level IS NULL OR (stress_level >= 1 AND stress_level <= 5)),
  CONSTRAINT wellbeing_checkins_user_id_checkin_date_key UNIQUE (user_id, checkin_date)
);

CREATE TABLE public.coach_memory_items (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  category text NOT NULL,
  content text NOT NULL,
  expires_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT coach_memory_items_pkey PRIMARY KEY (id),
  CONSTRAINT coach_memory_items_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE,
  CONSTRAINT coach_memory_items_category_check CHECK (category = ANY (ARRAY['preference'::text, 'coaching_style'::text, 'routine'::text, 'non_medical_goal'::text])),
  CONSTRAINT coach_memory_items_content_check CHECK (char_length(content) >= 1 AND char_length(content) <= 500)
);

CREATE INDEX activity_logs_user_occurred_idx ON public.activity_logs USING btree (user_id, occurred_at DESC);
CREATE INDEX coach_memory_items_user_id_idx ON public.coach_memory_items USING btree (user_id);
CREATE INDEX consent_records_latest_idx ON public.consent_records USING btree (user_id, purpose, decided_at DESC, id DESC);
CREATE INDEX consent_records_user_purpose_idx ON public.consent_records USING btree (user_id, purpose);
CREATE INDEX fitness_goals_user_id_idx ON public.fitness_goals USING btree (user_id);
CREATE INDEX wellbeing_checkins_user_date_idx ON public.wellbeing_checkins USING btree (user_id, checkin_date DESC);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consent_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fitness_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wellbeing_checkins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coach_memory_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY profiles_select_own ON public.profiles FOR SELECT TO authenticated USING ((SELECT auth.uid()) = id);
CREATE POLICY profiles_insert_own ON public.profiles FOR INSERT TO authenticated WITH CHECK ((SELECT auth.uid()) = id);
CREATE POLICY profiles_update_own ON public.profiles FOR UPDATE TO authenticated USING ((SELECT auth.uid()) = id) WITH CHECK ((SELECT auth.uid()) = id);
CREATE POLICY profiles_delete_own ON public.profiles FOR DELETE TO authenticated USING ((SELECT auth.uid()) = id);

CREATE POLICY preferences_select_own ON public.user_preferences FOR SELECT TO authenticated USING ((SELECT auth.uid()) = user_id);
CREATE POLICY preferences_insert_own ON public.user_preferences FOR INSERT TO authenticated WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE POLICY preferences_update_own ON public.user_preferences FOR UPDATE TO authenticated USING ((SELECT auth.uid()) = user_id) WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE POLICY preferences_delete_own ON public.user_preferences FOR DELETE TO authenticated USING ((SELECT auth.uid()) = user_id);

CREATE POLICY consents_select_own ON public.consent_records FOR SELECT TO authenticated USING ((SELECT auth.uid()) = user_id);
CREATE POLICY consents_insert_own ON public.consent_records FOR INSERT TO authenticated WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY goals_select_own ON public.fitness_goals FOR SELECT TO authenticated USING ((SELECT auth.uid()) = user_id);
CREATE POLICY goals_insert_own ON public.fitness_goals FOR INSERT TO authenticated WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE POLICY goals_update_own ON public.fitness_goals FOR UPDATE TO authenticated USING ((SELECT auth.uid()) = user_id) WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE POLICY goals_delete_own ON public.fitness_goals FOR DELETE TO authenticated USING ((SELECT auth.uid()) = user_id);

CREATE POLICY activities_select_own ON public.activity_logs FOR SELECT TO authenticated USING ((SELECT auth.uid()) = user_id);
CREATE POLICY activities_insert_own ON public.activity_logs FOR INSERT TO authenticated WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE POLICY activities_update_own ON public.activity_logs FOR UPDATE TO authenticated USING ((SELECT auth.uid()) = user_id) WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE POLICY activities_delete_own ON public.activity_logs FOR DELETE TO authenticated USING ((SELECT auth.uid()) = user_id);

CREATE POLICY checkins_select_own ON public.wellbeing_checkins FOR SELECT TO authenticated USING ((SELECT auth.uid()) = user_id);
CREATE POLICY checkins_insert_own ON public.wellbeing_checkins FOR INSERT TO authenticated WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE POLICY checkins_update_own ON public.wellbeing_checkins FOR UPDATE TO authenticated USING ((SELECT auth.uid()) = user_id) WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE POLICY checkins_delete_own ON public.wellbeing_checkins FOR DELETE TO authenticated USING ((SELECT auth.uid()) = user_id);

CREATE POLICY memory_select_own ON public.coach_memory_items FOR SELECT TO authenticated USING ((SELECT auth.uid()) = user_id);
CREATE POLICY memory_insert_own ON public.coach_memory_items FOR INSERT TO authenticated WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE POLICY memory_update_own ON public.coach_memory_items FOR UPDATE TO authenticated USING ((SELECT auth.uid()) = user_id) WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE POLICY memory_delete_own ON public.coach_memory_items FOR DELETE TO authenticated USING ((SELECT auth.uid()) = user_id);

GRANT USAGE ON SCHEMA public TO authenticated, service_role;
REVOKE ALL ON TABLE public.profiles, public.user_preferences, public.consent_records,
  public.fitness_goals, public.activity_logs, public.wellbeing_checkins,
  public.coach_memory_items FROM anon, PUBLIC;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.profiles, public.user_preferences,
  public.consent_records, public.fitness_goals, public.activity_logs,
  public.wellbeing_checkins, public.coach_memory_items TO authenticated;
GRANT ALL ON TABLE public.profiles, public.user_preferences, public.consent_records,
  public.fitness_goals, public.activity_logs, public.wellbeing_checkins,
  public.coach_memory_items TO service_role;

COMMIT;
