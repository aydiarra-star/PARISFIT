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

Le SMTP intégré à Supabase est réservé aux essais : il peut refuser les destinataires qui ne font pas partie de l'équipe de l'organisation et son quota est limité. Pour tester les deux boîtes personnelles et, a fortiori, pour une mise en production, configurer un fournisseur SMTP externe.

Procédure dans Supabase Dashboard :

1. Choisir un fournisseur d'e-mails transactionnels compatible SMTP (par exemple Resend, Brevo, Postmark, Amazon SES ou SendGrid) et créer/configurer son compte.
2. Vérifier un domaine d'expédition que l'on contrôle chez ce fournisseur. Configurer les enregistrements DNS SPF et DKIM recommandés ; ajouter DMARC.
3. Créer ou récupérer les paramètres SMTP fournis : hôte, port, utilisateur, mot de passe et adresse expéditeur vérifiée.
4. Dans le projet PARISFIT, ouvrir Authentication → Emails → SMTP Settings (ou Authentication → SMTP Settings selon la version du Dashboard), activer le SMTP personnalisé et saisir les paramètres.
5. Garder la confirmation d'adresse activée. Ne pas augmenter les limites d'envoi pour un simple test à deux comptes.
6. Faire un essai d'inscription puis vérifier la réception, le lien de confirmation et le retour vers le domaine PARISFIT.

Sécurité : ne jamais transmettre le mot de passe SMTP, une clé API ou un jeton Supabase dans une conversation, un dépôt Git ou le code frontend. Saisir les secrets uniquement dans le Dashboard du fournisseur/Supabase ou dans un gestionnaire de secrets approprié. Désactiver le suivi des liens e-mail si le fournisseur réécrit les URLs de confirmation.

Pour un test strictement local, Supabase CLI avec Mailpit est une alternative sans envoi réel : les e-mails sont capturés localement. Cela ne valide toutefois pas la délivrabilité vers les deux boîtes réelles.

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
