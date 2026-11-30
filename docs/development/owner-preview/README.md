# Prévisualisation interne du Coach humain

## Audit de reprise
- main distant vérifié via GitHub : 644508d1568bccfb737e1fd0ccd0a821b2caf1c9, identique au HEAD initial.
- PR12 ouverte et en brouillon, a3b21cb333962d17e014a0da92bc2f491b663232, récupéré via refs/pull/12/head et comparé : 20 fichiers de ressentis datés et preuves. Lot laissé intact dans sa PR, non réappliqué et non intégré ici.
- GLB existant : un skin, huit clips avec 82 canaux chacun. Aucun fichier original modifié.
- SHA256 original : 1fc67dc3453d6c0eae589ef3203923f52b4db303c0c9e73714e174cba5d398bb.

## Accès à la démo Render isolée
- Service distinct : `parisfit-coach-review-nihw`, URL https://parisfit-coach-review-nihw.onrender.com.
- Le déploiement de sécurité du 30 novembre 2026 est terminé avec statut Render `live` : `dep-dc6ftq4ipgvc73cr615g`.
- Configuration Render appliquée : `PARISFIT_DEMO_OPEN=0`, nouveau secret `PARISFIT_DEMO_PASSWORD` généré hors du dépôt, `COOKIE_SECURE=1`. Le secret n'est ni consigné dans Git ni reproduit dans ce rapport.
- Le service utilise le mode authentifié du serveur : formulaire de connexion, session aléatoire en cookie HttpOnly/Secure/SameSite=Strict, limitation des tentatives et liste blanche des ressources.
- Le mode ouvert est désactivé sur le service déployé. L'accès à la page et aux ressources du modèle doit être refusé sans session valide.
- Le déploiement automatique reste désactivé. Ne jamais utiliser ce service comme déploiement public de PARISFIT.
- Blueprint `render-coach-demo.yaml` explicite désormais le mode fermé par défaut et génère un secret distinct lors d'une future création de service.

Pour un aperçu local : lancer `python3 tools/owner-preview/serve.py`. Port 3012, utilisateur HTTP Basic `owner`. Mot de passe aléatoire dans `.cache/owner-preview-access.txt` (ignoré par Git, permissions 0600). Ne pas publier ce fichier. Le proxy externe doit être HTTPS. Ne pas exposer directement le port HTTP sur un réseau non fiable. Arrêter le serveur révoque l'accès ; supprimer le fichier d'accès puis redémarrer permet de renouveler le code. L'authentification protège chaque ressource, y compris le GLB. Liste blanche de sept routes uniquement. Aucun serveur de fichiers du dépôt, aucun paramètre URL de déverrouillage. Aucun service worker, réponses no-store. Un utilisateur autorisé peut toujours copier les ressources : ce n'est pas un DRM.

## Fonctionnalités
Personnage humain Rocketbox, huit clips originaux effectivement joués par AnimationMixer. Lecture/pause, retour au début, timeline, ×0,25/×0,5/×1/×1,5/×1,75/×2, face/profil/trois-quarts, rotation OrbitControls et zoom. Arrêt de la lecture quand la page devient cachée.
Retours visuels datés et liés à l'exercice, texte libre guidé, stockage local séparé de l'application, export et effacement avec confirmation. Une erreur de stockage conserve le texte saisi ; des données illisibles ne sont pas écrasées. Aucun retour transmis au serveur.

## Preuves réellement exécutées avant ce correctif de déploiement
- `npm ci --ignore-scripts` : succès, audit npm 0 vulnérabilité signalée.
- `npm test` : succès (unit.txt).
- `npm run build:public` : succès (public-build.txt), outils internes et GLB animé absents de la liste publique.
- `tests/owner-preview.cjs` : succès sous Chromium headless/SwiftShader ; huit clips avec mouvement d'os mesuré, pause stable et reset ; largeurs 320/375/390/430 sans débordement ; vues, zoom, vitesse ×0,25 ; retours enregistrés/rechargés/exportés/effacés ; 401 sans authentification et 404 hors liste blanche.
- `tests/coach-animation-lock-browser.cjs` : succès, huit exercices publics verrouillés, pas de mixer/action, tests hors ligne et tentatives de contournement.
- `tests/owner-demo-isolated.py` vérifie le runtime isolé : refus sans cookie, refus du mauvais mot de passe, refus cross-origin, cookie sécurisé, accès authentifié, liste blanche, absence de fuite du secret dans les fichiers/logs, échec fermé si le secret Render manque. Ce test est désormais ajouté au workflow de validation du socle ; son résultat CI sur le nouveau commit reste à obtenir.
- Diff des ressources/app/Coach public : aucun changement. Archives historiques non modifiées.

Les échecs initiaux restent dans browser-log.txt (libnspr4 absent) et browser-retry.txt (échantillon à 650 ms dans la pose initiale). Bibliothèques Chromium extraites, échantillon porté à 1,8 s ; suite rejouée avec succès. Dépendance navigateur uniquement dans le cache, aucun changement de package-lock.

## Limites et statut du Coach
Tests Chromium aux dimensions mobiles, pas Safari ni iPhone physique. Rotation tactile et pincement non vérifiés sur matériel réel. La capture 390 px montre le personnage humain texturé et les contrôles accessibles. Aucun jugement global sur la qualité anatomique : huit clips observables, pas huit mouvements professionnellement validés.
Aucune modification/amélioration des mouvements, aucune nouvelle motion capture, aucune instruction biomécanique synchronisée ajoutée. Les captures fixes ne prouvent pas à elles seules la fluidité.
Le paquet public reste verrouillé. La PR12 reste séparée. Le service Render est une démo de revue isolée, pas une mise en production du Coach animé.
