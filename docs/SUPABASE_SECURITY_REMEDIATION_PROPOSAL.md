# PARISFIT — proposition de remédiation SQL Supabase

**Statut : proposition non exécutée. Ne pas copier dans SQL Editor ni appliquer en production sans revue et validation explicite.**

Projet visé : `iscgjhkzzpmrjexwxhpz`.

Cette proposition répond aux constats de `SUPABASE_SECURITY_AUDIT_2026-11-30.md`. Elle ne crée aucune table et ne transfère aucune donnée.

## 1. Privilèges superflus sur les tables existantes

RLS ne filtre pas les opérations TRUNCATE. Le client n'a pas besoin de TRUNCATE, REFERENCES ou TRIGGER.

```sql
REVOKE TRUNCATE, REFERENCES, TRIGGER
ON ALL TABLES IN SCHEMA public
FROM authenticated;
```

## 2. Privilèges par défaut pour les futurs objets

La documentation Supabase recommande de retirer les grants automatiques dans les projets existants et d'accorder explicitement les droits nécessaires. L'audit a constaté des ACL par défaut permissives pour `postgres` et `supabase_admin`. Cette proposition cible le rôle de migration `postgres`; les objets créés sous `supabase_admin` doivent être traités séparément seulement après confirmation de leur mode de création et de la possibilité de gérer ses ACL par défaut.

```sql
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE ALL ON TABLES FROM anon, authenticated;

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE ALL ON SEQUENCES FROM anon, authenticated;

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE EXECUTE ON FUNCTIONS FROM anon, authenticated, PUBLIC;
```

Après ce changement, chaque nouvelle table, séquence ou fonction destinée à être utilisée via l'API devra recevoir uniquement les grants nécessaires dans sa propre migration. RLS devra être activée avant toute exposition d'une nouvelle table.

## 3. Registre de consentement append-only

Le client doit pouvoir lire les décisions et ajouter une nouvelle décision, mais pas modifier ou supprimer les anciennes décisions. Le client ne doit pas fournir lui-même l'identifiant ni l'horodatage.

```sql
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
```

La policy `consents_insert_own` existante doit rester en place : elle vérifie `auth.uid() = user_id`. L'identifiant `id` et l'heure `decided_at` utilisent leurs valeurs par défaut côté base. L'index `consent_records_latest_idx` reste nécessaire pour retrouver la dernière décision.

L'unicité sur `(user_id, purpose, policy_version)` est retirée pour permettre plusieurs décisions successives sur une même version de texte. Une éventuelle protection contre les doublons de clic doit être gérée par l'interface ou par une clé d'idempotence distincte, sans bloquer une révocation puis un nouvel accord.

## 4. Contrôles de vérification après application

Exécuter ces contrôles après la migration :

```sql
-- Les rôles client ne doivent plus pouvoir TRUNCATE les tables métier.
SELECT c.relname,
       has_table_privilege('authenticated', c.oid, 'TRUNCATE') AS can_truncate,
       has_table_privilege('authenticated', c.oid, 'REFERENCES') AS can_reference,
       has_table_privilege('authenticated', c.oid, 'TRIGGER') AS can_create_trigger
FROM pg_class c
JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'public' AND c.relkind = 'r'
ORDER BY c.relname;

-- Le client ne doit plus pouvoir modifier/supprimer le registre.
SELECT has_table_privilege('authenticated', 'public.consent_records', 'UPDATE') AS can_update,
       has_table_privilege('authenticated', 'public.consent_records', 'DELETE') AS can_delete,
       has_column_privilege('authenticated', 'public.consent_records', 'decided_at', 'INSERT') AS can_set_decided_at,
       has_column_privilege('authenticated', 'public.consent_records', 'id', 'INSERT') AS can_set_id;

-- Vérifier que la RLS reste activée sur toutes les tables métier.
SELECT relname, relrowsecurity
FROM pg_class c
JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'public' AND c.relkind = 'r'
ORDER BY relname;
```

Attendus :
- `can_truncate`, `can_reference`, `can_create_trigger` = false pour les tables métier ;
- `can_update`, `can_delete`, `can_set_decided_at`, `can_set_id` = false ;
- RLS = true sur toutes les tables métier.

Compléter ensuite par des tests avec deux vrais comptes distincts et vérifier les accès croisés, l'insertion d'un accord, la révocation, puis un nouvel accord avec la même version de politique.

## 5. Références Supabase

- [Securing your API — grants, RLS et privilèges par défaut](https://supabase.com/docs/guides/api/securing-your-api)
- [Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security)

La documentation actuelle distingue bien les GRANT (accès à l'objet) des policies RLS (accès aux lignes). Les deux couches doivent être vérifiées.
