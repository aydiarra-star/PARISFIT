# PARISFIT — reconstitution de l'historique SQL

Date : 4 décembre 2026.

## Constat

Le registre de migrations distant du projet PARISFIT indique trois versions appliquées :

- `20261130150505 parisfit_initial_private_user_data`
- `20261130150516 parisfit_latest_consent_enforcement`
- `20261130172254 parisfit_harden_table_privileges_and_consent_history`

Lors de l'audit du dépôt, le fichier SQL de la troisième migration était présent, mais les sources des deux premières migrations étaient absentes. Le projet distant fonctionnait, mais une nouvelle installation ne pouvait donc pas reconstituer fidèlement son schéma à partir du dépôt.

## Mesure corrective

Les deux sources manquantes ont été reconstituées à partir des métadonnées SQL lues sur le projet distant : colonnes, types, valeurs par défaut, contraintes, index, politiques RLS, privilèges et activation RLS. Les deux fichiers sont clairement commentés comme des reconstitutions et non comme les fichiers originaux récupérés.

Fichiers restaurés dans cette branche :

- `supabase/migrations/20261130150505_parisfit_initial_private_user_data.sql`
- `supabase/migrations/20261130150516_parisfit_latest_consent_enforcement.sql`

La troisième migration existante reste inchangée. Les migrations ultérieures du Coach sont ensuite appliquées dans l'ordre chronologique.

## Vérification automatisée ajoutée

Le workflow serveur utilise maintenant un PostgreSQL 17 jetable et applique toute la chaîne de migrations dans l'ordre, puis vérifie :

- présence des sept tables métier et activation de RLS ;
- 26 politiques d'accès et de consentement ;
- absence d'accès anonyme ;
- privilèges restreints sur le registre de consentement ;
- séparation entre deux utilisateurs synthétiques ;
- refus des insertions après révocation du consentement, y compris lorsque grant et revoke sont insérés dans la même transaction ;
- quotas du Coach et test de concurrence.

Les fixtures sont synthétiques et la transaction du test de schéma est annulée. Aucune migration n'a été appliquée au projet Supabase distant.

## Limite

Cette reconstitution améliore la reproductibilité du schéma SQL. Elle ne constitue pas un dump restaurable de la plateforme, ne sauvegarde pas les paramètres Auth/SMTP, les clés, les fonctions Edge distantes ni les objets Storage. Le projet est actuellement au plan Free et le contrôle en lecture seule du 4 décembre a trouvé zéro ligne métier, zéro utilisateur Auth et zéro bucket Storage. Le dump indépendant reste à organiser avant toute opération de production.
