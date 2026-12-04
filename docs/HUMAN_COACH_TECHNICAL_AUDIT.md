# PARISFIT Human Coach — audit technique initial

**Date :** 2026-11-30  
**Périmètre :** dépôt `aydiarra-star/PARISFIT`, branche `main`, inspection en lecture seule.  
**Objectif :** préparer une première conversation réellement connectée sans fragiliser l'application existante.

## 1. État constaté

| Élément | Constat | Conséquence |
|---|---|---|
| Application | PWA statique HTML/CSS/JavaScript | Le navigateur ne peut pas protéger un secret fournisseur. |
| Chat actuel | `coachChatSend()` appelle `coachChatReply()` après un délai local | Les réponses sont déterministes et ne proviennent pas d'un modèle distant. |
| Présentation | L'écran indique « COACH • ASSISTANT LOCAL » et précise que les réponses sont prédéfinies | Cette transparence doit être conservée tant qu'aucun moteur réel n'est raccordé. |
| Données | `app.js` utilise `localStorage` via `PARISFIT_STATE` | Aucun historique serveur ni identité utilisateur vérifiée n'est disponible dans ce flux. |
| Backend | Aucun `server.js`, `render.yaml` ou dossier backend/API n'a été trouvé à la racine et dans l'arborescence inspectée | Il faut créer et héberger un service distinct avant de connecter le chat. |
| Authentification | Aucun mécanisme d'identité utilisateur n'a été identifié dans les fichiers inspectés | Un endpoint public ne doit pas recevoir de conversations personnelles sans authentification et autorisations. |
| Déploiement | Le workflow principal publie une application statique sur GitHub Pages | Une API serveur doit avoir son propre déploiement ; GitHub Pages ne l'héberge pas. |

## 2. Parcours actuel du message

1. L'utilisateur saisit un texte dans `#coach-chat-input`.
2. `coachChatSend()` ajoute le message dans le DOM.
3. Un `setTimeout(..., 500)` appelle `coachChatReply()`.
4. `coachChatReply()` choisit une réponse dans une série de conditions lexicales.
5. Le résultat est affiché comme réponse du coach.

Aucun appel réseau n'est effectué par ce parcours. Le délai de 500 ms ne constitue ni une génération ni une latence de modèle.

## 3. Blocages avant une vraie IA

Ne pas connecter un fournisseur directement depuis `app.js`. Cela exposerait toute clé intégrée au JavaScript, au bundle ou aux requêtes du navigateur.

Les prérequis obligatoires sont :

- un service backend séparé, avec secrets uniquement dans ses variables d'environnement ;
- une authentification réelle et une autorisation vérifiée côté serveur pour chaque conversation ;
- une politique CORS limitée aux origines exactes de l'application ;
- des limites de taille, de fréquence et de coût par utilisateur authentifié ;
- des délais d'attente, une gestion des erreurs et une réponse de secours honnête ;
- un filtrage des données transmises au fournisseur, avec consentements distincts ;
- aucune journalisation du texte sensible par défaut ;
- une politique de conservation et une suppression effectivement implémentées avant d'annoncer ces fonctions.

**Décision de sécurité :** tant que l'authentification n'existe pas, ne pas exposer un endpoint conversationnel public qui accepterait ou stockerait des messages personnels. Un jeton partagé embarqué dans une PWA n'est pas une authentification.

## 4. Architecture recommandée

```text
PWA PARISFIT (GitHub Pages)
        |
        | HTTPS + session utilisateur vérifiée
        v
API Human Coach (service séparé)
        |
        +--> vérification identité / droits / consentements
        |
        +--> garde-fous et limites d'usage
        |
        +--> adaptateur fournisseur IA (secret serveur)
        |
        +--> réponse structurée et minimisée
```

Le fournisseur doit rester interchangeable. Les données de profil, ressentis, habitudes et conversations ne sont ajoutées au contexte que si l'utilisateur a donné le consentement correspondant.

## 5. Étapes techniques dans l'ordre

1. **Authentification et autorisations :** choisir et intégrer un système d'identité compatible avec la PWA ; définir les sessions et les droits côté serveur.
2. **API isolée :** créer un service séparé avec endpoint de santé et endpoint de message protégé ; aucune persistance conversationnelle au premier incrément.
3. **Adaptateur IA :** appeler le fournisseur uniquement depuis le serveur ; vérifier les secrets manquants, erreurs, délais et réponses vides.
4. **Raccordement UI :** remplacer le moteur local seulement lorsque l'API authentifiée est déployée et testée ; conserver un état explicite « hors ligne / indisponible ».
5. **Mémoire et voix :** seulement après consentements, suppression, contrôles d'accès et tests dédiés.

## 6. Tests de sécurité et d'acceptation à prévoir

- requête sans session : refus ;
- session invalide ou expirée : refus ;
- utilisateur A tentant de lire ou supprimer une conversation de B : refus ;
- absence de secret fournisseur : service indisponible sans fuite d'information ;
- origine non autorisée : refus CORS ;
- corps vide, trop long, malformé ou type inattendu : rejet contrôlé ;
- dépassement de fréquence : limitation ;
- timeout, erreur fournisseur, réponse vide : message d'erreur compréhensible, sans faux message du coach ;
- retrait du consentement : aucune nouvelle donnée concernée transmise ;
- suppression : aucune copie persistante résiduelle dans le périmètre annoncé ;
- vérification mobile et tests de non-régression de la PWA, du Coach 3D et des huit exercices.

## 7. Périmètre de cette étape

Cet audit ne connecte pas encore de fournisseur, ne crée aucun stockage de conversation et ne modifie aucun déploiement. Il évite de choisir prématurément une authentification ou un hébergeur sans vérifier les contraintes du projet. La PR reste en brouillon jusqu'à ce que l'implémentation et ses tests soient disponibles.

