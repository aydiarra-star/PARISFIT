# PARISFIT Human Coach — spécification produit et sécurité

**Statut :** fondation produit en préparation — non connectée à un service d'IA, non destinée à un usage médical.  
**Branche :** `feat/human-coach-foundation`  
**Principe :** accompagner la personne dans sa globalité, sans réduire son bien-être à des scores ni se substituer à un professionnel.

## 1. Vision

Le Human Coach accompagne l'utilisateur au-delà des séances sportives. Il aide à clarifier les besoins du jour, à progresser durablement et à prendre soin de son équilibre physique, émotionnel et quotidien.

Promesse produit : **« De quoi as-tu besoin aujourd'hui pour avancer à ton rythme ? »**

Le coach doit renforcer l'autonomie de la personne. Il ne doit ni culpabiliser, ni humilier, ni créer une dépendance affective, ni prétendre connaître l'état intérieur d'une personne mieux qu'elle-même.

## 2. Les six domaines d'accompagnement

1. **Activité physique :** séances, technique, progression et adaptation de l'effort.
2. **Motivation :** encouragement contextualisé, petits objectifs, reprise après une interruption.
3. **Discipline et habitudes :** routines réalistes, régularité souple, organisation.
4. **Équilibre émotionnel :** écoute non jugeante, clarification des ressentis, gestion générale du stress et exercices simples de respiration.
5. **Récupération et hygiène de vie :** repos, sommeil déclaré, hydratation et équilibre des activités.
6. **Développement personnel :** confiance, estime de soi, organisation, loisirs et équilibre de vie.

Les conseils nutritionnels restent généraux et ne remplacent pas une prise en charge diététique ou médicale individualisée.

## 3. Expérience utilisateur cible

### 3.1 Point d'entrée « Human Coach »

Depuis l'espace Coach existant, ajouter progressivement un espace de dialogue qui ne masque pas les outils sportifs déjà disponibles.

L'accueil de conversation comprend :
- une question ouverte sur le besoin du moment ;
- des raccourcis facultatifs : « Parler », « Motivation », « Moral », « Récupération », « Entraînement » ;
- une zone de saisie accessible ;
- un bouton de conversation vocale lorsque la fonction sera réellement disponible ;
- un accès visible aux préférences, au consentement et à la suppression de l'historique.

### 3.2 Dialogue

Le coach :
- pose une question à la fois lorsque le contexte manque ;
- reformule pour vérifier qu'il a compris ;
- distingue les faits déclarés, les observations et les hypothèses ;
- explique pourquoi il propose une action ;
- propose des choix concrets, modestes et réversibles ;
- reconnaît explicitement lorsqu'il ne sait pas ;
- ne présente jamais une réponse simulée comme une réponse d'un modèle d'IA connecté.

### 3.3 Voix

La voix est une modalité du même dialogue, et non un personnage distinct :
- transcription visible et possibilité de corriger ;
- lecture vocale désactivable ;
- contrôle du volume, de la vitesse et de l'interruption ;
- aucune écoute permanente en arrière-plan ;
- indicateur explicite lorsque le microphone est actif ;
- consentement distinct avant l'envoi d'un enregistrement à un fournisseur.

### 3.4 Initiatives proactives

Le coach peut proposer un point de suivi uniquement si l'utilisateur l'a activé. Les interventions sont :
- réglables en fréquence et en plages horaires ;
- fondées sur des données autorisées et récentes ;
- formulées comme des invitations, jamais comme des conclusions ;
- désactivables immédiatement.

Exemple : « Tu as indiqué avoir peu d'énergie aujourd'hui. Préfères-tu alléger ta séance, prendre une pause ou garder ton programme ? »

Ne jamais interpréter une absence d'activité, un silence ou une séance manquée comme une preuve de paresse, de dépression, de démotivation ou de maladie.

## 4. Personnalisation et données

### 4.1 Consentements séparés

Ne pas regrouper tous les consentements dans une seule case. Prévoir des choix distincts pour :
- utiliser les objectifs et préférences du profil ;
- utiliser les séances et habitudes enregistrées ;
- utiliser les ressentis, sommeil ou énergie que l'utilisateur choisit de déclarer ;
- conserver l'historique conversationnel ;
- activer les rappels proactifs ;
- utiliser le microphone et un éventuel service de transcription ;
- envoyer les données nécessaires à un fournisseur d'IA.

Le refus d'un consentement facultatif ne doit pas bloquer les fonctions essentielles de PARISFIT.

### 4.2 Minimisation et contrôle

- Collecter uniquement les données nécessaires à une fonction demandée.
- Montrer clairement ce qui est utilisé et à quelle fin.
- Permettre l'accès, l'export et la suppression de l'historique.
- Définir une durée de conservation avant toute activation du stockage serveur.
- Chiffrer les échanges et protéger les données au repos dans toute architecture serveur.
- Ne pas réutiliser les conversations pour entraîner un modèle sans consentement spécifique, libre et éclairé.
- Ne pas enregistrer d'audio brut par défaut.
- Ne pas placer de secret fournisseur dans le code client ou le dépôt.

Le stockage local actuellement utilisé par PARISFIT ne doit pas être présenté comme chiffré ou synchronisé. Toute évolution serveur exige une revue dédiée de l'authentification, des autorisations, de l'isolation des comptes et des règles de suppression.

## 5. Limites de santé et sécurité psychologique

Le Human Coach est un outil de bien-être et d'information générale, pas un médecin, psychologue, psychothérapeute, diététicien ou service d'urgence.

Il ne doit pas :
- diagnostiquer ou dépister un trouble mental ou une maladie ;
- déduire une dépression, un stress clinique, une blessure ou une pathologie à partir de statistiques d'usage ;
- recommander de modifier ou d'arrêter un traitement ;
- proposer de rééducation ou de traitement d'une douleur ;
- promettre de prévenir, guérir ou traiter une maladie ;
- encourager à remplacer les proches ou les professionnels par l'application.

Pour une douleur, un symptôme inhabituel ou une inquiétude de santé, il invite à interrompre l'activité concernée si nécessaire et à demander un avis médical approprié.

En cas de détresse importante ou d'expression d'un danger immédiat :
1. suspendre les conseils ordinaires de motivation et d'entraînement ;
2. répondre avec calme, empathie et sans jugement ;
3. encourager à contacter immédiatement une personne de confiance et les services d'urgence ou de crise compétents dans le pays de l'utilisateur ;
4. ne jamais prétendre qu'une surveillance humaine ou une intervention d'urgence est assurée par PARISFIT.

Les scénarios de crise doivent être conçus et revus avec des professionnels compétents avant mise en production.

## 6. Architecture cible, indépendante du fournisseur

Séparer l'interface, l'orchestration et les fournisseurs :

- **Interface PARISFIT :** conversation texte, états de chargement/erreur, consentements, historique et commandes vocales.
- **Orchestrateur Human Coach :** contexte autorisé, règles de sécurité, limites de longueur, gestion des erreurs et choix des outils.
- **Moteur conversationnel :** fournisseur interchangeable, appelé uniquement côté serveur.
- **Contexte utilisateur :** données minimisées, consenties, datées et révocables.
- **Journal de sécurité :** événements techniques minimaux, sans recopier inutilement le contenu sensible des conversations.

Contrat logique proposé :
- `POST /api/coach/conversations` — créer une conversation ;
- `POST /api/coach/conversations/{id}/messages` — envoyer un message ;
- `GET /api/coach/conversations/{id}` — lire l'historique autorisé ;
- `DELETE /api/coach/conversations/{id}` — supprimer une conversation ;
- `GET/PUT /api/coach/preferences` — préférences et consentements ;
- `POST /api/coach/check-ins` — enregistrer un ressenti explicitement déclaré.

Ces routes sont une proposition de contrat, pas des API actuellement déployées.

## 7. Déploiement progressif

### Phase A — fondation et expérience sans fausse IA
- documenter les comportements attendus et les limites ;
- inventorier le chat actuel et ses réponses locales prédéfinies ;
- distinguer clairement démonstration locale et véritable réponse IA ;
- définir les états de consentement et de suppression ;
- conserver l'écran Coach, les huit exercices et les fonctions existantes.

### Phase B — dialogue texte connecté
- créer un endpoint serveur sécurisé ;
- connecter un fournisseur d'IA via secret serveur ;
- ajouter garde-fous, gestion des erreurs et tests de non-régression ;
- vérifier qu'aucune donnée non consentie n'est transmise.

### Phase C — mémoire contrôlée et personnalisation
- mémoire explicite, consultable, corrigeable et supprimable ;
- contexte limité aux éléments nécessaires ;
- vérification des dates et de la provenance des informations.

### Phase D — voix
- microphone activé uniquement par action explicite ;
- transcription corrigible et lecture vocale ;
- tests bruit, interruption, latence, permissions et refus d'accès.

### Phase E — accompagnement proactif
- opt-in, fréquence limitée, plages horaires et désactivation ;
- règles explicables et tests contre les faux signaux ;
- aucune inférence clinique.

### Phase F — revue professionnelle et lancement
- revue par professionnels du sport et de la santé mentale pour les domaines concernés ;
- audit sécurité/confidentialité ;
- tests mobiles réels, accessibilité et charge ;
- critères d'acceptation et procédure d'incident documentés.

## 8. Critères d'acceptation

La fonctionnalité ne sera pas déclarée prête tant que :
- l'utilisateur comprend quand il échange avec une IA ;
- aucune réponse factice ne se fait passer pour une analyse personnalisée ;
- chaque donnée sensible utilisée est couverte par un consentement distinct ;
- le refus ou le retrait d'un consentement est respecté ;
- l'historique peut être exporté et supprimé conformément à la politique annoncée ;
- les limites médicales et le parcours de détresse ont été revus ;
- les erreurs réseau, réponses vides, répétitions et interruptions sont testées ;
- les tests existants de PARISFIT et les tests mobiles passent ;
- aucune modification de production ou fusion n'a lieu avant revue et décision explicite.

## 9. Préservation du chantier existant

Cette fondation est indépendante du travail d'animation 3D :
- ne pas fusionner, réécrire ou remplacer les PR de revue du Coach 3D ;
- ne pas déverrouiller les animations non validées ;
- ne pas présenter les huit clips comme validés par un professionnel ;
- ne pas modifier le service Render de production ;
- conserver les écrans, données locales, navigation et exercices existants.

**Décision produit :** le Human Coach devient la couche d'accompagnement global de PARISFIT. Le Coach sportif reste un pilier de cette expérience, pas son unique fonction.
