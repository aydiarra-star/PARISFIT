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

Avant de créer des tables, inspecter le schéma réel du projet Supabase et vérifier les migrations, les grants, les policies, les vues, les fonctions et les paramètres Data API. La présence d'un projet actif ne prouve pas que ses tables sont correctement protégées.

Un schéma initial possible, à valider après audit, séparerait au minimum :
- registre de consentements ;
- préférences de profil ;
- habitudes ;
- hydratation ;
- ressentis.

Journal et conversations exclus du premier schéma. Les données de séance ne seront ajoutées qu'après définition d'un modèle produit réel.

## 6. Garde-fous de mise en production

Aucune migration ni synchronisation ne doit être activée avant :
1. accès de lecture autorisé au projet Supabase PARISFIT ;
2. inventaire des tables, migrations, grants, RLS, policies, vues et fonctions existantes ;
3. vérification de la configuration Auth et des origines ;
4. schéma validé et migrations versionnées ;
5. tests RLS avec deux comptes distincts (A ne lit/modifie/supprime jamais les données de B) ;
6. tests de consentement refusé, accordé, révocation, reprise réseau, doublons et conflits ;
7. tests export/suppression et contrôle des sauvegardes ;
8. revue sécurité et confidentialité avant activation publique.

## 7. État constaté au 30 novembre 2026

- Le projet Supabase dédié PARISFIT a été créé et son URL est configurée dans le client Auth.
- La PR d'authentification ajoute les flux de compte mais ne synchronise aucune donnée métier.
- L'accès MCP au projet a renvoyé un refus d'autorisation pendant la préparation de cette spécification ; son schéma et ses policies n'ont donc pas pu être inspectés dans ce chantier.
- Aucune migration métier n'est exécutée par cette spécification.
- Aucun transfert de données locales n'est activé.
- Aucun merge ni déploiement n'est effectué.

Cette spécification est un garde-fou de conception, pas une preuve de conformité juridique ni un audit de sécurité final.
