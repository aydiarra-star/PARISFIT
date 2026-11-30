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
- Configurer un SMTP fiable avant un lancement public : le service d'e-mail par défaut peut être soumis à des limites d'envoi.

## Protection des données

La présence du projet Supabase ne prouve pas que des tables métier sont créées ou correctement protégées. Leur inventaire, les grants, la RLS, les policies, les vues et les fonctions doivent être inspectés avant toute synchronisation. Cette vérification n'a pas encore pu être effectuée.

Les données existantes du navigateur ne sont pas transférées au moment de la connexion. Le profil, les habitudes, l'hydratation, le journal et le ressenti restent locaux tant qu'un chantier de synchronisation séparé, avec consentements explicites, n'est pas implémenté et vérifié.

Aucune donnée santé, activité, humeur ou conversation n'est envoyée à un modèle IA par cette intégration d'authentification.

## Limites de cet incrément

- Le SDK JavaScript est importé depuis esm.sh (connexion Internet requise pour le compte).
- Aucun compte utilisateur n'est créé automatiquement.
- Aucun déploiement n'est effectué par cette branche.
- Le chat reste local ; l'Edge Function Human Coach n'est pas déployée et aucun fournisseur IA n'est configuré.
- Les URL de redirection doivent être vérifiées dans le Dashboard avant de tester les liens e-mail.
