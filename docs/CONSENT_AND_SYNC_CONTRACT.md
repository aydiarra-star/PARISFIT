# PARISFIT — contrat de consentement et de synchronisation

Statut : spécification de préparation, non déployée.  
Base de code de référence : branche `feat/parisfit-supabase-auth`.  
Projet Supabase cible : `iscgjhkzzpmrjexwxhpz` (projet dédié PARISFIT).

## 1. Règle fondamentale

Créer un compte PARISFIT ne vaut **jamais** consentement à synchroniser les données de l'application.

Tant que le présent contrat n'est pas implémenté, audité et activé par une version ultérieure :
- les données métier restent dans le stockage local du navigateur ;
- aucune donnée d'activité, de ressenti, de journal ou d'habitude n'est transférée ;
- aucune donnée personnelle n'est ajoutée au contexte du Human Coach ;
- l'authentification Supabase sert uniquement à gérer le compte et la session.

Aucun écran ne doit présenter la synchronisation comme active si aucun transfert réel n'est opérationnel.

## 2. Consentements séparés

Les autorisations doivent être indépendantes, désactivées par défaut et révocables à tout moment.

| Autorisation | Données couvertes | Valeur initiale |
|---|---|---|
| Profil de base | prénom choisi, préférences d'affichage non sensibles | Refus |
| Habitudes | nom, fréquence, état des habitudes | Refus |
| Activité sportive | séances, objectifs et progression réellement saisis | Refus |
| Hydratation | compteurs et objectifs d'hydratation | Refus |
| Bien-être | énergie et ressentis déclarés volontairement | Refus |
| Journal personnel | texte libre du journal | Refus permanent dans le premier périmètre |
| Conversations du coach | messages et réponses du Human Coach | Refus permanent dans le premier périmètre |
| Envoi à un fournisseur IA | données strictement nécessaires à une demande au modèle | Consentement distinct, au moment de l'action |

Le consentement à une catégorie ne doit pas activer les autres catégories. Les données de journal et les conversations ne doivent pas être synchronisées dans la première version, même si les autres catégories sont autorisées.

Le consentement à la synchronisation cloud ne vaut pas consentement à l'envoi de données à un fournisseur IA. Inversement, l'utilisateur peut poser une question au coach sans autoriser la synchronisation de son historique.

## 3. Présentation et preuve du consentement

Avant tout transfert, l'interface doit expliquer clairement :
- quelles données précises seront copiées ;
- la finalité de chaque catégorie ;
- où elles seront stockées (projet Supabase PARISFIT, région Paris) ;
- qui peut y accéder (compte authentifié uniquement) ;
- la durée de conservation et les modalités d'effacement ;
- que le refus ne bloque ni l'application locale ni les fonctions sans rapport avec la synchronisation.

Pour chaque choix, conserver une preuve minimale :
- identifiant de l'utilisateur authentifié ;
- catégorie et finalité ;
- état accordé/refusé/révoqué ;
- version du texte présenté ;
- date UTC du choix ;
- origine du choix (interface PARISFIT).

Ne jamais enregistrer le contenu du journal, des messages ou des données de santé dans le registre de consentement. Ne pas utiliser `user_metadata` pour autoriser l'accès.

Un changement important de finalité ou de catégories exige un nouveau consentement. Une simple mise à jour visuelle ou technique sans changement de finalité ne doit pas être présentée comme une nouvelle autorisation.

## 4. Révocation, export et suppression

- La révocation doit arrêter immédiatement les futurs transferts de la catégorie concernée.
- Elle doit être disponible aussi facilement que l'activation.
- L'écran doit expliquer si les copies déjà synchronisées seront supprimées, conservées sur demande ou exportables.
- Pour le premier lancement, choisir la suppression des copies distantes de la catégorie révoquée après confirmation explicite ; ne pas effacer les données locales.
- La suppression du compte doit proposer l'export préalable, puis supprimer les données métier associées et invalider les sessions selon le processus Auth.
- Une suppression locale et une suppression distante doivent être deux actions distinctes et clairement nommées.
- Ne pas promettre une suppression complète tant que les sauvegardes et délais de rétention du fournisseur ne sont pas documentés.

## 5. Contrat technique de synchronisation

### Identité et autorisation
- Chaque opération serveur exige une session Supabase Auth valide.
- Chaque ligne métier porte un `user_id` lié à `auth.uid()`.
- Toutes les tables exposées ont RLS activée.
- Les politiques SELECT/INSERT/UPDATE/DELETE sont séparées et limitées au propriétaire.
- UPDATE doit comporter `USING` et `WITH CHECK`.
- Aucun secret/service-role dans le navigateur.
- Aucun accès anonyme aux tables métier.
- Ne jamais faire confiance à un `user_id` fourni par le client : le serveur doit le dériver de la session authentifiée.

### Transfert
- Pas de synchronisation automatique au simple login.
- Présenter un récapitulatif avant le premier import depuis l'appareil.
- Import idempotent avec identifiants stables et détection de doublons.
- Ne pas écraser silencieusement une version distante plus récente.
- En cas de conflit, conserver les deux versions ou demander à l'utilisateur ; ne pas arbitrer des données personnelles par « dernier écrit gagne » sans règle visible.
- Indiquer l'état réel : local uniquement, synchronisation en cours, synchronisé, erreur.
- Réessayer sans dupliquer les entrées.
- Minimiser les données et éviter les journaux techniques contenant des valeurs personnelles.

### Modèle de données à confirmer
Le modèle local actuellement observé est limité à :
- `habits[]` : `id`, `title`, `frequency?`, `done` ;
- `water` : compteur entier de 0 à 8 ;
- `energy` : `null | low | medium | high` ;
- `journal` : texte libre ;
- `name` : prénom facultatif.

Le code actuel ne contient pas encore de modèle de séances sportives structuré. Ne pas inventer une table d'entraînement ni une progression fictive.

Le schéma Supabase actuellement inspecté contient sept tables : `profiles`, `user_preferences`, `consent_records`, `fitness_goals`, `activity_logs`, `wellbeing_checkins`, `coach_memory_items`. Il ne contient pas encore de tables d'habitudes ou d'hydratation. Le journal personnel et les conversations restent exclus du premier périmètre.

Les finalités actuellement admises dans `consent_records` sont `activity_tracking`, `wellbeing_tracking`, `coach_context`, `coach_memory`, `proactive_messages`, `voice_input`, `speech_transcription`, `ai_processing`. Les finalités explicites pour le profil, les habitudes et l'hydratation doivent être définies avant tout transfert correspondant.

### Audit et remédiation obligatoires
L'audit initial du 30 novembre 2026 a confirmé RLS sur les sept tables, mais a également trouvé des privilèges `TRUNCATE`/ `REFERENCES`/ `TRIGGER` trop larges pour `authenticated`, des privilèges par défaut trop permissifs pour les futurs objets du schéma `public`, ainsi qu'un registre de consentement modifiable et une contrainte unique empêchant les décisions successives. Voir `docs/SUPABASE_SECURITY_AUDIT_2026-11-30.md`.

Les privilèges de table et le registre de consentement ont été corrigés par la migration `20261130172254_parisfit_harden_table_privileges_and_consent_history`, puis vérifiés. Les privilèges par défaut de `postgres` ont également été restreints. Les ACL par défaut internes de `supabase_admin` ne sont pas modifiables par le rôle `postgres` selon la documentation Supabase; aucun objet appartenant à ce rôle n'a été trouvé dans `public` et les extensions du projet sont installées hors de `public`.

## 6. Garde-fous de mise en production

Aucune migration métier ni synchronisation ne doit être activée avant :
1. correction des privilèges excessifs sur les tables et des privilèges par défaut du rôle `postgres` ;
2. protection append-only du registre de consentement et test des révocations successives ;
3. vérification de la configuration Auth et des origines ;
4. schéma validé et migrations versionnées ;
5. tests RLS avec deux comptes distincts (A ne lit/modifie/supprime jamais les données de B) — simulation SQL réalisée le 30 novembre 2026 sur les sept tables, avec résultats positifs et rollback des fixtures ; compléter par un test bout en bout avec deux vrais comptes Auth ;
6. tests de consentement refusé, accordé, révocation, reprise réseau, doublons et conflits ;
7. tests export/suppression et contrôle des sauvegardes ;
8. revue sécurité et confidentialité avant activation publique.

## 7. État constaté au 30 novembre 2026

- Le projet Supabase PARISFIT est actif et son URL est configurée dans le client Auth.
- L'accès en lecture au bon projet a été rétabli en utilisant le compte Supabase auquel le projet appartient.
- Deux migrations initiales sont présentes et sept tables métier ont été inspectées ; les tables étaient vides lors de l'audit.
- Toutes les tables métier ont RLS activée et les policies observées limitent les lignes à l'utilisateur propriétaire.
- Des privilèges SQL excessifs ont toutefois été constatés et sont documentés dans l'audit dédié.
- La PR d'authentification ne synchronise aucune donnée métier.
- La migration corrective `20261130172254_parisfit_harden_table_privileges_and_consent_history` est appliquée et vérifiée. Aucun transfert de données locales n'est activé.
- Aucun merge ni déploiement n'est effectué.

Cette spécification est un garde-fou de conception, pas une preuve de conformité juridique ni un audit externe.


## 8. Résultats des tests d'isolation — 30 novembre 2026

Les tests SQL temporaires sur le projet PARISFIT ont simulé deux identités `authenticated` distinctes. Les résultats confirment l'isolation des sept tables : chaque identité voit ses propres lignes et ne peut pas lire, modifier ou supprimer celles de l'autre. Le registre de consentement reste append-only pour le client. Les utilisateurs et données fictifs ont été créés puis annulés dans une transaction ; aucun utilisateur de test ne subsiste dans `auth.users`.

Limite : il s'agit d'une simulation des claims JWT et du rôle PostgreSQL, pas encore d'un test bout en bout avec deux vrais comptes et deux sessions Auth.
