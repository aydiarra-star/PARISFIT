# PARISFIT — runbook de mise en service

Dernière vérification documentaire : 4 décembre 2026.

Ce document distingue les validations automatisées des prérequis opérationnels. Un test CI vert ne signifie pas que le fournisseur IA, Supabase distant ou l'envoi d'e-mails sont déjà opérationnels.

## État vérifié

| Élément | État |
| --- | --- |
| PR #27 — interface Coach, consentement et tests navigateur | Ouverte, brouillon ; contrôles applicatifs verts |
| PR #28 — contrôle serveur, quotas, CORS et tests PostgreSQL | Ouverte, brouillon ; contrôles serveur verts |
| Projet Supabase PARISFIT | Actif et sain, région eu-west-3, PostgreSQL 17 |
| Migrations Supabase appliquées | 3 migrations historiques ; les sources des deux premières ont été reconstituées dans la branche d’intégration ; les migrations Coach restent non appliquées à distance |
| Edge Function human-coach distante | Non déployée |
| Secrets du fournisseur IA | Non configurés |
| Appel réel à Groq | Non exécuté |
| Zéro rétention (ZDR) Groq pour le compte utilisé | Non vérifié |
| Sauvegarde restaurable indépendante | Non confirmée |
| SMTP Auth personnalisé | Non configuré |
| Fusion sur main / déploiement de production | Non effectués |

Les contrôles CI connus sur les têtes actuelles de PR #27 et #28 sont verts. Les jobs de qualification conditionnels affichés « skipped » sont ignorés par leurs conditions, pas des tests échoués. Les tests de quota utilisent une base PostgreSQL 17 isolée et des comptes synthétiques ; ils ne constituent pas un test sur la base Supabase distante.

## Blocages obligatoires avant production

### 1. Sauvegarde indépendante et restaurable

Ne pas appliquer de migration distante avant d'avoir une sauvegarde vérifiée et conservée hors du dépôt Git.

Dans le Dashboard Supabase, ouvrir **Database → Backups** et vérifier qu'un point de restauration existe. La documentation Supabase indique que les sauvegardes quotidiennes automatiques sont fournies aux projets Pro, Team et Enterprise ; les projets Free doivent exporter régulièrement leurs données et conserver une copie hors site.

Pour un export logique depuis un ordinateur avec Supabase CLI et Docker installés, récupérer la chaîne de connexion depuis le bouton **Connect** du projet et l'utiliser localement dans la variable d'environnement SUPABASE_DB_URL (ne jamais la coller dans un ticket, un commit ou une conversation). Exemple documenté :

```bash
mkdir -p "$HOME/parisfit-backup"
supabase db dump --db-url "$SUPABASE_DB_URL" -f "$HOME/parisfit-backup/roles.sql" --role-only
supabase db dump --db-url "$SUPABASE_DB_URL" -f "$HOME/parisfit-backup/schema.sql"
supabase db dump --db-url "$SUPABASE_DB_URL" -f "$HOME/parisfit-backup/data.sql" --use-copy --data-only
```

Important : le dump CLI filtre les schémas gérés par Supabase (notamment Auth et Storage). Il ne remplace donc pas à lui seul une sauvegarde complète de la plateforme. Les objets Storage, les paramètres Auth/SMTP, les fonctions Edge et les clés doivent être traités séparément. Ne jamais committer ces fichiers SQL : ils peuvent contenir des données personnelles. Chiffrer la copie et la conserver dans un emplacement indépendant. Avant de déclarer la sauvegarde validée, vérifier les fichiers, leurs tailles et leur intégrité, puis effectuer un essai de restauration sur un environnement jetable autorisé — jamais sur la production.



### Vérification en lecture seule du 4 décembre 2026
Le projet est rattaché à une organisation Supabase **Free** : les sauvegardes quotidiennes automatiques ne sont donc pas incluses. Une requête de comptage en lecture seule exécutée sur le projet distant a confirmé : 0 ligne dans chacune des sept tables métier (`profiles`, `user_preferences`, `consent_records`, `fitness_goals`, `activity_logs`, `wellbeing_checkins`, `coach_memory_items`), 0 utilisateur Auth et 0 bucket Storage. Le risque de perte de données utilisateur est donc actuellement très faible, mais cette vérification n'est **pas** un dump restaurable et ne capture pas les paramètres Auth, les clés ni la configuration de la plateforme. Le point « sauvegarde indépendante » reste ouvert.

### 2. Réconcilier les branches Git avant toute fusion

Les PR #23 et #24 restent historiquement divergentes (PR #23 : 107 commits en avance et 13 en retard sur sa base ; PR #24 : 35 en avance et 90 en retard). Elles n'ont pas été réécrites ni fusionnées.

Pour éviter un rebase risqué, une branche d'intégration indépendante a été créée : [PR #29](https://github.com/aydiarra-star/PARISFIT/pull/29). Son commit source est un descendant direct de `main` (220 commits en avance, zéro en retard lors de sa création). Elle rassemble le socle Auth/Coach et conserve les documents de gouvernance de l'ancienne PR #24 sans reprendre son ancien service worker ni son ancien client Auth.

Les deux sources de migrations historiques manquantes ont également été reconstituées depuis les métadonnées du projet distant et ajoutées à cette branche. Le workflow PostgreSQL 17 teste maintenant la chaîne complète. Les PR historiques restent intactes ; aucune fusion ni aucun force push n'a été effectué.

### 3. Fournisseur IA et confidentialité

Après sauvegarde et validation de la branche :

1. Activer et vérifier explicitement ZDR dans les contrôles de données du compte Groq qui sera utilisé. Ne pas déduire ZDR du seul fait qu'une clé API existe.
2. Examiner les conditions contractuelles et les transferts de données applicables avant tout message personnel.
3. Créer la clé API Groq dans le tableau de bord Groq, puis la saisir directement dans **Supabase → Edge Functions → Secrets**. Ne jamais la transmettre dans le dépôt ou le chat.
4. Configurer uniquement les secrets applicatifs suivants :
   - AI_GATEWAY_URL
   - AI_GATEWAY_API_KEY
   - AI_MODEL
   - AI_PROCESSING_POLICY_VERSION
   - PARISFIT_ALLOWED_ORIGINS
   - AI_PROVIDER_ZDR_VERIFIED (mettre `true` uniquement après vérification effective du ZDR global dans le compte Groq)

Supabase injecte déjà SUPABASE_URL et SUPABASE_PUBLISHABLE_KEYS dans les Edge Functions. Ne pas créer de secret personnalisé commençant par SUPABASE_.

Tant que ZDR et la politique de traitement ne sont pas vérifiés, n'utiliser que des messages synthétiques de test ; aucune donnée de santé, émotionnelle ou confidentielle.

### 4. Authentification par e-mail

Configurer un fournisseur SMTP fiable, puis tester réellement inscription, confirmation, connexion, réinitialisation du mot de passe et déconnexion avec une boîte de test. Sans SMTP configuré, ne pas annoncer l'inscription par e-mail comme prête pour les utilisateurs.

## Séquence de recette de mise en service

- [ ] Sauvegarde complète/complémentaire obtenue, copiée hors du dépôt et restauration testée.
- [ ] Divergences des PR #23 et #24 résolues dans une branche d'intégration sans perte de changements.
- [ ] Suite CI complète verte sur le commit d'intégration.
- [ ] ZDR Groq vérifié dans le compte réellement utilisé et politique de confidentialité validée.
- [ ] Secrets renseignés directement dans Supabase, jamais dans le code.
- [ ] SMTP configuré et parcours Auth testés de bout en bout.
- [ ] Migration distante examinée, prévisualisée et appliquée seulement après autorisation explicite.
- [ ] Edge Function déployée seulement après autorisation explicite.
- [ ] Test réel authentifié : refus sans consentement, accord explicite, réponse du modèle, révocation bloquante, quota, CORS et erreurs non bavardes.
- [ ] Contrôle final des journaux, absence de secrets/données sensibles, et procédure de retour arrière documentée.
- [ ] Fusion et publication effectuées après validation de tous les points précédents.

## Règles de sécurité

- Aucun secret dans le frontend, Git, les journaux ou les messages.
- Aucun envoi automatique du journal, des habitudes, de l'activité ou des ressentis au modèle.
- Aucun stockage persistant des conversations dans la première version.
- Consentement IA séparé, révocable et vérifié côté serveur à chaque requête.
- Quotas et contrôle de consentement en échec fermé : si le service de contrôle est indisponible, la requête IA est refusée.
- Aucun déploiement, achat ou changement de production sans autorisation explicite.
