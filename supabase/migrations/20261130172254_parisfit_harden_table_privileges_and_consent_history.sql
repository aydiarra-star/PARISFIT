-- PARISFIT: harden existing table privileges and preserve consent history.
-- Applied to project iscgjhkzzpmrjexwxhpz on 2026-11-30.
-- This migration intentionally does not alter supabase_admin default ACLs:
-- Supabase manages that internal role and does not permit postgres to change them.

BEGIN;

REVOKE TRUNCATE, REFERENCES, TRIGGER
ON ALL TABLES IN SCHEMA public
FROM authenticated;

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE ALL ON TABLES FROM anon, authenticated;

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE ALL ON SEQUENCES FROM anon, authenticated;

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE ALL ON FUNCTIONS FROM anon, authenticated;

ALTER DEFAULT PRIVILEGES FOR ROLE postgres
  REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC;

REVOKE UPDATE, DELETE, INSERT
ON TABLE public.consent_records
FROM authenticated;

DROP POLICY IF EXISTS consents_update_own
ON public.consent_records;

DROP POLICY IF EXISTS consents_delete_own
ON public.consent_records;

GRANT INSERT (user_id, purpose, granted, policy_version)
ON TABLE public.consent_records
TO authenticated;

ALTER TABLE public.consent_records
  DROP CONSTRAINT IF EXISTS consent_records_user_id_purpose_policy_version_key;

COMMIT;
