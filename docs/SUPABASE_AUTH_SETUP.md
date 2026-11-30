# Configuration Auth Supabase — PARISFIT

Projet dédié : iscgjhkzzpmrjexwxhpz  
URL : https://iscgjhkzzpmrjexwxhpz.supabase.co  
Région : Paris (eu-west-3)

## Ce que l'application prend en charge

- Création de compte par e-mail et mot de passe.
- Connexion et déconnexion.
- Réinitialisation du mot de passe.
- Session persistante gérée par Supabase Auth.
- La confirmation d'adresse e-mail est attendue sur le projet hébergé.

Le SDK utilise la clé publishable du projet, qui n'est pas un secret. Les clés service_role, sb_secret_* et les clés de fournisseur IA ne doivent jamais être ajoutées au frontend.

## Paramètres à contrôler dans Supabase Dashboard

Dans Authentication → URL Configuration :

- Site URL : https://parisfit.onrender.com
- Additional Redirect URLs : https://parisfit.onrender.com/**
- Pour le développement local seulement, ajouter http://localhost:3000/**.

Si l'application de production est servie depuis un autre domaine, remplacer ces URL par son origine HTTPS exacte avant d'ouvrir l'inscription au public.

Dans Authentication → Providers → Email :

- Vérifier que le fournisseur Email est activé.
- Garder la confirmation d'adresse e-mail activée.
- Vérifier les modèles de confirmation et de récupération.
- Ne pas désactiver la confirmation pour contourner un problème d'envoi.

## Configuration de l'envoi des e-mails (SMTP)

Le SMTP intégré à Supabase est réservé aux essais : il peut refuser les destinataires qui ne font pas partie de l'équipe de l'organisation et son quota est limité à deux e-mails par heure au moment de la rédaction. Pour tester deux boîtes personnelles, configurer un fournisseur SMTP externe.

### Option retenue pour préparer le test : Resend

Resend propose une connexion SMTP standard. Paramètres SMTP documentés par Resend :

- Hôte : `smtp.resend.com`
- Port recommandé : `465` (connexion SSL)
- Identifiant : `resend`
- Mot de passe : une clé API Resend créée pour l'envoi

La clé API est un secret : ne pas la coller dans GitHub, dans le code de PARISFIT ou dans cette conversation. La saisir uniquement dans le champ mot de passe SMTP du Dashboard Supabase.

### Domaine obligatoire

Il faut posséder ou contrôler un nom de domaine et pouvoir modifier ses DNS. Le domaine technique `parisfit.onrender.com` n'est pas un domaine dont PARISFIT contrôle les DNS : ne pas essayer de le vérifier chez Resend.

Recommandation, si un domaine PARISFIT contrôlé est disponible : utiliser un sous-domaine dédié à l'authentification, par exemple `auth.ton-domaine.tld`, et une adresse expéditeur telle que `no-reply@auth.ton-domaine.tld`. Le nom d'exemple doit être remplacé par le véritable domaine détenu. Publier les enregistrements SPF et DKIM fournis par Resend et un enregistrement DMARC adapté avant l'envoi.

### Étapes de configuration

1. Créer le compte Resend et vérifier le domaine d'envoi que l'on contrôle.
2. Publier les enregistrements DNS SPF/DKIM indiqués par Resend ; configurer DMARC.
3. Créer une clé API Resend limitée à l'envoi d'e-mails si cette option est proposée.
4. Dans le projet PARISFIT, ouvrir Authentication → Emails → SMTP Settings (ou Authentication → SMTP Settings selon la version du Dashboard).
5. Activer le SMTP personnalisé et saisir l'hôte, le port, l'identifiant, la clé API comme mot de passe et l'adresse expéditeur vérifiée.
6. Conserver la confirmation d'adresse activée et les limites anti-abus prudentes.
7. Tester successivement l'inscription, la confirmation, la connexion et la récupération de mot de passe sur les deux comptes QA.

Les limites d'envoi personnalisées Supabase commencent à un plafond bas (30 nouveaux utilisateurs par heure selon la documentation actuelle) ; ne pas augmenter ce plafond pour un test de deux comptes. Les quotas Resend dépendent du plan et de l'état du compte : les vérifier dans le Dashboard Resend avant le test.

Sécurité : ne jamais transmettre le mot de passe SMTP, une clé API ou un jeton Supabase dans une conversation, un dépôt Git ou le code frontend. Saisir les secrets uniquement dans le Dashboard du fournisseur/Supabase ou dans un gestionnaire de secrets approprié. Désactiver le suivi des liens e-mail si le fournisseur réécrit les URLs de confirmation.

Pour un test strictement local, Supabase CLI avec Mailpit est une alternative sans envoi réel : les e-mails sont capturés localement. Cela ne valide toutefois pas la délivrabilité vers les deux boîtes réelles.


### Démarrer le mode local sans risque

Le dépôt fournit désormais un sélecteur de cible fermé par défaut :

- sur le site hébergé, le client utilise exclusivement le projet PARISFIT hébergé ;
- sur `localhost`, `127.0.0.1` ou `::1`, le client exige un fichier local séparé ;
- si ce fichier manque ou si son URL n'est pas exactement `http://127.0.0.1:54321`, l'initialisation échoue au lieu de basculer silencieusement vers le projet hébergé.

Procédure (sur un ordinateur avec Docker ou un runtime compatible) :

1. Installer Supabase CLI et Docker Desktop/OrbStack/Podman.
2. À la racine du dépôt, exécuter `supabase --workdir ./local-dev start`.
3. Exécuter `supabase --workdir ./local-dev status` et relever l'API URL locale et la clé publishable/anon locale (jamais une clé `service_role` ou `sb_secret_*`).
4. Copier `supabase-auth.local.example.mjs` en `supabase-auth.local.mjs`, puis y reporter les valeurs locales. Le fichier réel est ignoré par Git.
5. Dans un terminal, lancer `python3 -m http.server 8000`, puis ouvrir `http://127.0.0.1:8000`.
6. Ouvrir Mailpit à `http://127.0.0.1:54324`. Les confirmations et récupérations sont capturées localement et ne sont pas envoyées.
7. Tester les deux adresses QA, les liens de confirmation, la connexion, la restauration de session, la déconnexion et la récupération du mot de passe.

La configuration locale active `auth.email.enable_confirmations = true` et Mailpit. Elle se trouve dans `local-dev/supabase/`, un dossier de travail distinct qui ne contient aucun fichier de migration. La CLI est lancée avec `--workdir ./local-dev` : elle ne voit donc pas les migrations de la branche principale, dont la migration corrective suppose les tables métier déjà créées sur le projet hébergé. Ainsi, les essais actuels couvrent **les flux Supabase Auth uniquement**, pas les tables métier ni les règles RLS locales. Ne pas lancer `supabase db push --remote`, `supabase config push` ni aucune commande distante dans le cadre de ce test. Garder systématiquement `--workdir ./local-dev` pour `start`, `status` et `stop`.

Pour revenir à la production, il suffit d'ouvrir le site hébergé : le fichier local est ignoré et n'est jamais chargé hors de localhost. Aucun changement de cible n'est enregistré dans le compte utilisateur ni dans le stockage du navigateur.

### Parcours temporaire sans nom de domaine : Supabase local + Mailpit

Tant qu'aucun domaine expéditeur n'est contrôlé, ne pas configurer Resend et ne pas acheter de domaine uniquement pour débloquer les tests.

Le test sans domaine se fait sur une instance Supabase locale, séparée du projet hébergé PARISFIT :

1. Installer la Supabase CLI et un moteur de conteneurs compatible (Docker Desktop, OrbStack ou équivalent).
2. Dans une copie de travail locale du dépôt, initialiser/configurer Supabase CLI puis lancer `supabase --workdir ./local-dev start`.
3. Récupérer l'URL locale et la clé publishable/anon affichées par `supabase --workdir ./local-dev status`.
4. Activer les confirmations e-mail dans la configuration Auth locale (`auth.email.enable_confirmations = true`), puis redémarrer la stack.
5. Pour cette session locale uniquement, faire pointer le client PARISFIT vers l'URL et la clé locales. **Le fichier actuellement livré dans la branche Auth pointe en dur vers le projet hébergé** : ce basculement local nécessite donc une adaptation de développement séparée, non committée et non déployée. Ne jamais remplacer la configuration de production par les valeurs locales.
6. Ouvrir Mailpit sur `http://127.0.0.1:54324`, créer deux comptes de test avec les deux adresses QA, puis ouvrir les liens de confirmation/récupération capturés dans Mailpit.
7. Vérifier inscription, confirmation, connexion, restauration de session, déconnexion et récupération de mot de passe. Réinitialiser ensuite la base locale si nécessaire.

Les messages capturés par Mailpit ne quittent pas la machine : ce parcours valide les flux Auth et les modèles/liens, **pas** la réception dans les vraies boîtes Gmail, la réputation de l'expéditeur ni la délivrabilité externe. La documentation Supabase indique que le SMTP local est disponible par défaut après `supabase --workdir ./local-dev start` sur le port 54324 et que les e-mails sont capturés localement.

### Passage ultérieur aux deux vraies boîtes QA

Pour envoyer des messages aux deux adresses Gmail réelles, il faudra ensuite soit :
- contrôler un domaine et configurer un SMTP personnalisé (par exemple Resend), après validation DNS SPF/DKIM/DMARC ; soit
- utiliser temporairement le SMTP intégré Supabase uniquement si les adresses destinataires sont des membres autorisés de l'organisation Supabase, en tenant compte de la limite globale de deux e-mails par heure.

Ne pas ajouter les comptes QA comme membres de l'organisation sans décision explicite : cela leur donnerait un accès d'équipe au projet, ce qui n'est pas nécessaire pour les tests locaux.

**État actuel :** aucun domaine n'est déclaré disponible ; aucun SMTP externe n'est configuré ; aucune inscription réelle n'a été envoyée ; aucun compte QA n'a été créé dans le projet hébergé ; aucun déploiement n'est autorisé par cette procédure.

## Protection des données

La présence du projet Supabase ne prouve pas que des tables métier sont créées ou correctement protégées. Leur inventaire, les grants, la RLS, les policies, les vues et les fonctions doivent être inspectés avant toute synchronisation. Cette vérification n'a pas encore pu être effectuée.

Les données existantes du navigateur ne sont pas transférées au moment de la connexion. Le profil, les habitudes, l'hydratation, le journal et le ressenti restent locaux tant qu'un chantier de synchronisation séparé, avec consentements explicites, n'est pas implémenté et vérifié.

Aucune donnée santé, activité, humeur ou conversation n'est envoyée à un modèle IA par cette intégration d'authentification.

## Limites de cet incrément

- Le SDK JavaScript est importé depuis esm.sh (connexion Internet requise pour le compte).
- Aucun compte utilisateur n'est créé automatiquement.
- Aucun déploiement n'est effectué par cette branche.
- Le chat reste local ; l'Edge Function Human Coach n'est pas déployée et aucun fournisseur IA n'est configuré.
- Les URL de redirection et le SMTP doivent être vérifiés dans le Dashboard avant de tester les liens e-mail.
