# PARISFIT — audit initial de sécurité Supabase

Date : 30 novembre 2026  
Projet : `iscgjhkzzpmrjexwxhpz` — PARISFIT, région `eu-west-3`  
Portée initiale : inspection en lecture seule du schéma, des migrations, des privilèges, des policies RLS, des fonctions, vues et triggers. Un contrôle de remédiation a ensuite été effectué après application de la migration `20261130172254_parisfit_harden_table_privileges_and_consent_history`.

## 1. État de la base

- Projet Supabase : `ACTIVE_HEALTHY`.
- PostgreSQL : version 17.12.
- Deux migrations enregistrées :
  - `20261130150505_parisfit_initial_private_user_data`
  - `20261130150516_parisfit_latest_consent_enforcement`
- Sept tables métier dans `public`, toutes avec RLS activée :
  - `profiles`
  - `user_preferences`
  - `consent_records`
  - `fitness_goals`
  - `activity_logs`
  - `wellbeing_checkins`
  - `coach_memory_items`
- Les sept tables étaient vides lors de l'inspection.
- Aucune vue ni aucun trigger dans `public`.
- Aucune fonction applicative dans `public` ou `private`.
- Aucun accès de table `anon` observé sur les sept tables existantes.
- Les policies SELECT/INSERT/UPDATE/DELETE des tables de données limitent les lignes à `auth.uid()`. Les policies UPDATE observées comportent `USING` et `WITH CHECK`.
- Les insertions/mises à jour de `activity_logs`, `wellbeing_checkins` et `coach_memory_items` vérifient le dernier consentement correspondant.

## 2. Constat critique — privilèges de table trop larges

L'inspection PostgreSQL confirme que le rôle `authenticated` possède, sur chacune des sept tables, les privilèges :
- SELECT, INSERT, UPDATE, DELETE ;
- **TRUNCATE** ;
- REFERENCES ;
- TRIGGER.

Les privilèges TRUNCATE ne sont pas filtrés par RLS. Un utilisateur authentifié pourrait donc tenter de vider une table entière, indépendamment de la propriété des lignes. REFERENCES et TRIGGER ne sont pas nécessaires au client PARISFIT.

La migration initiale a accordé CRUD à `authenticated`, mais les privilèges supplémentaires proviennent des privilèges par défaut préexistants.

## 3. Constat critique — privilèges par défaut trop permissifs

Lors de l'audit initial, les privilèges par défaut du schéma `public` accordaient à `anon` et `authenticated` des droits excessifs sur les futurs objets créés sous `postgres` et `supabase_admin`.

Les tables métier actuelles ont été explicitement nettoyées pour `anon`, mais cette configuration par défaut pourrait réintroduire des droits trop larges lors d'une future migration.

## 4. Constat — registre de consentement modifiable

La table `consent_records` autorise actuellement SELECT, INSERT, UPDATE et DELETE aux utilisateurs authentifiés sur leurs propres lignes.

Deux problèmes :
- un utilisateur peut modifier ou supprimer une ancienne décision, ce qui affaiblit la traçabilité du consentement ;
- une contrainte UNIQUE sur `(user_id, purpose, policy_version)` empêche un utilisateur de donner plusieurs décisions successives pour la même finalité et la même version de politique (par exemple accepter, révoquer, puis accepter à nouveau).

De plus, l'INSERT au niveau de la table permet au client de fournir `decided_at` et `id`. Pour un journal append-only fiable, l'identifiant et l'heure doivent être générés par la base, et le client ne doit pouvoir fournir que l'utilisateur, la finalité, la décision et la version présentée.

## 5. Écart entre le schéma et l'application

Le modèle local actuel de l'application comprend notamment :
- habitudes ;
- compteur d'hydratation ;
- niveau d'énergie ;
- journal personnel ;
- prénom facultatif.

Le schéma Supabase ne contient pas encore de tables pour les habitudes ou l'hydratation. Il ne contient pas non plus de table de journal — ce qui est cohérent avec son exclusion du premier périmètre.

La table `activity_logs` est un journal d'activité simplifié (type, date, durée, effort perçu) ; elle ne correspond pas encore à un modèle complet de séances, programmes, séries, exercices ou progression.

Les finalités actuellement autorisées dans `consent_records.purpose` sont : `activity_tracking`, `wellbeing_tracking`, `coach_context`, `coach_memory`, `proactive_messages`, `voice_input`, `speech_transcription`, `ai_processing`. Il n'existe pas encore de finalités explicites pour le profil, les habitudes ou l'hydratation.

Les tables `profiles`, `user_preferences` et `fitness_goals` ont des policies de propriété, mais pas de contrôle de consentement métier dédié. Cela doit être défini avant toute synchronisation correspondante.

## 6. Contrôles automatisés Supabase

Le contrôle de projet a terminé les catégories security, performance et health. Aucun finding de sécurité ou de santé n'a été retourné par cet outil. Six index inutilisés sont signalés en information seulement.

Ce résultat automatisé ne neutralise pas les constats de privilèges ci-dessus : le contrôle manuel des ACL a identifié des droits TRUNCATE et des privilèges par défaut que le rapport d'advisors n'a pas signalés.

## 7. Remédiations et suivi du 30 novembre 2026

La migration `20261130172254_parisfit_harden_table_privileges_and_consent_history` est enregistrée dans l'historique Supabase et son SQL est versionné dans `supabase/migrations/`.

Résultats vérifiés après application :
- sur les sept tables métier, `authenticated` ne peut plus exécuter TRUNCATE, REFERENCES ou TRIGGER ; RLS reste activée partout ;
- le registre de consentement n'autorise plus UPDATE ni DELETE pour `authenticated` ;
- `authenticated` peut insérer uniquement `user_id`, `purpose`, `granted`, `policy_version`, pas `id` ni `decided_at` ;
- l'unicité empêchant les décisions successives a été retirée ;
- l'advisor Supabase de sécurité a retourné zéro finding.

### Privilèges par défaut de `supabase_admin`

Les ACL par défaut de `supabase_admin` dans `public` restent visibles et ne sont **pas** un correctif manquant à exécuter manuellement. La documentation officielle Supabase précise que `supabase_admin` est un rôle interne réservé, que `postgres` ne peut pas modifier ses privilèges par défaut et qu'il ne faut pas essayer de s'octroyer son appartenance. Le contrôle de ce projet n'a trouvé aucun objet appartenant à `supabase_admin` dans `public`; les extensions installées sont dans `extensions`, `vault` ou `pg_catalog`. Les nouveaux objets applicatifs doivent être créés par `postgres` via les migrations, et les extensions doivent être installées hors de `public` lorsque leur documentation le permet.

Référence : [Supabase KB — Can't change the default privileges of supabase_admin in the public schema](https://supabase.com/kb/troubleshooting/cant-change-the-default-privileges-of-supabase_admin-in-the-public-schema-448af9).

## 8. Points restant à faire

- Tests d'accès avec deux vrais comptes distincts et vérification des révocations/réaccords en conditions réelles ;
- revoir le modèle métier et les consentements avant toute synchronisation ;
- vérifier les privilèges de chaque nouvel objet créé par les migrations.

## 9. Limites

Avant d'exposer ces tables à l'application :
1. Révoquer `TRUNCATE`, `REFERENCES` et `TRIGGER` à `authenticated` sur les tables métier existantes.
2. Corriger les privilèges par défaut de `postgres` et `supabase_admin` dans `public` : aucun droit automatique pour `anon` et `authenticated` sur tables/séquences ; aucun EXECUTE automatique sur fonctions. Accorder ensuite explicitement les seuls droits nécessaires par table/fonction.
3. Rendre `consent_records` append-only pour le client : SELECT et INSERT seulement, sans UPDATE ni DELETE.
4. Remplacer l'INSERT général sur `consent_records` par un droit d'insertion limité aux colonnes `user_id`, `purpose`, `granted`, `policy_version`, en laissant `id` et `decided_at` générés par la base.
5. Supprimer l'unicité `(user_id, purpose, policy_version)` afin de permettre l'historique de décisions successives, tout en conservant l'index de recherche du dernier consentement.
6. Ajouter les finalités et tables manquantes uniquement après décision produit sur les catégories et après tests.
7. Tester les policies avec deux comptes distincts et vérifier qu'un compte ne peut ni lire, ni modifier, ni supprimer les données de l'autre.

L'audit initial était en lecture seule. La migration corrective a depuis été appliquée et contrôlée. Les tests avec deux sessions utilisateurs distinctes restent à réaliser avant toute synchronisation.

## 8. Limites

- Inspection SQL en lecture seule ; aucun test d'intrusion ni test avec deux sessions utilisateurs réelles.
- Aucune vérification du paramétrage SMTP ou des URL Auth dans le Dashboard.
- Aucune donnée utilisateur métier n'était présente dans les tables au moment de l'inspection.
- Cet audit ne constitue pas une certification juridique, un audit de conformité RGPD ou un audit externe.


## 10. Tests d'isolation RLS — 30 novembre 2026

Des tests SQL temporaires ont été exécutés sur le projet PARISFIT en simulant deux identités distinctes sous le rôle PostgreSQL `authenticated`, avec les claims JWT `request.jwt.claim.sub`. Les comptes et données de test ont été créés dans une transaction explicitement annulée.

Résultats :
- Identité A : 19 contrôles négatifs réussis ; aucune lecture, modification ou suppression des lignes de B dans les sept tables.
- Identité B : 26 contrôles réussis ; accès à ses propres lignes dans les sept tables, aucune lecture des lignes de A, aucune modification/suppression des lignes de A dans les six tables CRUD.
- Registre de consentement : UPDATE/DELETE et insertion des colonnes `id`/`decided_at` refusés par privilèges ; insertion de `granted` autorisée.
- Après rollback, aucun des deux utilisateurs de test ne subsiste dans `auth.users`.

Ces tests simulent les rôles et claims PostgreSQL comme dans une requête Supabase ; ils ne remplacent pas encore un test bout en bout avec deux comptes réels, deux sessions Auth et le client PARISFIT.
