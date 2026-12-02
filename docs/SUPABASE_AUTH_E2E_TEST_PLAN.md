# PARISFIT — protocole de validation Auth bout en bout

Statut : protocole préparatoire ; aucun compte de test n'a été créé et aucun test navigateur réel n'a encore été exécuté.

## Objectif

Compléter les tests SQL RLS simulés par une vérification des vrais parcours Supabase Auth dans l'application PARISFIT, sans utiliser le compte personnel du propriétaire et sans synchroniser de données métier.

## Préconditions obligatoires

- Utiliser deux comptes de test dédiés (A et B), contrôlés par l'équipe, avec des adresses e-mail accessibles.
- Les comptes doivent être créés volontairement dans le projet Supabase PARISFIT, puis leur e-mail confirmé si la configuration Auth l'exige.
- Ne jamais demander, copier, journaliser ou committer les mots de passe dans GitHub, les issues, les journaux CI ou les conversations.
- Configurer les URL de redirection Auth pour l'environnement de test. Vérifier la confirmation d'e-mail et le fournisseur SMTP avant d'activer les inscriptions publiques.
- Garder la synchronisation métier désactivée. Le client Auth ne doit envoyer au coach ni journal, ni activité, ni habitudes, ni hydratation, ni ressentis.

## Parcours manuel dans l'application

Exécuter séparément dans deux profils de navigateur isolés (par exemple deux profils distincts, pas deux onglets partageant le même stockage local).

Pour chaque compte A puis B :

1. Ouvrir l'application sur l'origine de test autorisée.
2. Ouvrir « Mon espace » et vérifier que le panneau de compte se charge sans bloquer l'application locale.
3. Se connecter avec le compte de test.
4. Vérifier que l'état connecté est affiché et qu'un rechargement restaure la session.
5. Se déconnecter et vérifier le retour à l'état déconnecté.
6. Se reconnecter et vérifier qu'une session valide est restaurée.
7. Tester la demande de réinitialisation de mot de passe uniquement si l'e-mail de test et le SMTP sont opérationnels ; vérifier la redirection vers l'origine autorisée.
8. Révoquer la session (déconnexion), puis vérifier qu'une page rechargée ne présente pas le compte comme connecté.

## Contrôles de séparation des comptes

- A et B doivent être deux identités Auth distinctes avec deux sessions indépendantes.
- Une session A ne doit jamais être réutilisée dans le profil navigateur de B, ni inversement.
- Vérifier les réponses d'authentification et l'identifiant utilisateur côté client ; ne jamais afficher ni enregistrer le jeton d'accès.
- La vérification complète « A ne lit/modifie/supprime aucune ligne de B » dans le navigateur nécessite des lignes de test créées via les parcours applicatifs authentifiés. À ce stade, le produit ne propose pas encore de CRUD/synchronisation métier ; ne pas prétendre que le test RLS navigateur est effectué.
- Les contrôles SQL transactionnels déjà documentés couvrent les sept tables et les deux identités simulées, mais ne sont pas un test de session navigateur.

## Preuves à consigner

Consigner uniquement :
- date et environnement de test ;
- version/commit de l'application ;
- succès ou échec de chaque étape ;
- identifiants de test pseudonymisés (A/B), jamais les e-mails complets ;
- codes d'erreur non sensibles.

Ne pas conserver les mots de passe, access tokens, refresh tokens, liens de récupération, contenu personnel ou captures contenant des données privées.

## Nettoyage

Après validation, supprimer les comptes de test et leurs données par une procédure administrative contrôlée, ou les conserver explicitement comme comptes QA avec propriétaire et durée de conservation documentés. Ne jamais tenter de supprimer les lignes de consentement depuis le client : le registre est volontairement append-only.

## Critères de sortie

Le parcours Auth peut être déclaré validé uniquement lorsque les deux comptes ont réussi inscription/confirmation (si activée), connexion, restauration de session, déconnexion et récupération de mot de passe (si configurée), sans fuite de session entre profils.

Le test RLS bout en bout reste une étape séparée : il exigera des opérations métier authentifiées et des fixtures de test contrôlées. Aucun transfert de données locales ne peut être activé sur la seule base de ce protocole.
