# Dossier d'examen indépendant — Coach 3D PARISFIT

Statut : **EN ATTENTE D'UN EXAMEN PROFESSIONNEL — AUCUNE AUTORISATION DE PUBLICATION**

## Objet et version exacte à examiner

- Dépôt : `aydiarra-star/PARISFIT`
- Branche de référence : `arena/5aa3aaf8-parisfit`
- Source d'animation : `assets/coach/coach.glb`
- Version déclarée dans le registre : `5379624-source-unchanged`
- SHA-256 source : `1fc67dc3453d6c0eae589ef3203923f52b4db303c0c9e73714e174cba5d398bb`
- Les huit clips du registre pointent actuellement vers ce même fichier source.
- Ce dossier ne vaut ni avis professionnel, ni validation biomécanique, ni accord de mise en production.

## Profil exigé du relecteur

Le relecteur doit documenter son identité, son titre, son diplôme/qualification, son numéro professionnel ou organisme de rattachement lorsqu'applicable, son expérience pertinente en biomécanique/kinésithérapie du sport/sciences du mouvement, et les limites de son examen. Une revue de développeur, un test automatisé ou un avis non qualifié ne remplace pas cet examen.

## Consignes de revue

Pour chaque exercice, examiner le cycle complet et les poses critiques en vues face, profil et trois-quarts. Contrôler la cohérence du geste avec sa consigne, l'alignement segmentaire, les amplitudes, les compensations, les contacts/appuis, les déformations du modèle, la continuité temporelle et le retour à la pose de départ. Distinguer systématiquement ce qui est visible sur le rendu de ce qui ne peut pas être déduit d'un modèle 3D (forces, pression, douleur, charge réelle).

| Exercice | Points à examiner obligatoirement | Réserve technique connue |
|---|---|---|
| Squat | Pose initiale/finale, flexion hanche-genou-cheville, alignement genoux-pieds, stabilité des appuis, tronc, position des bras | Placement genoux/bassin et consigne de bras à examiner ; pas de correction autorisée sans référence |
| Pompes | Alignement tête-tronc-bassin, amplitude, coudes/poignets, appuis mains/pieds, symétrie, retour | Forme des mains/poignets, profondeur et répartition de charge non approuvées |
| Gainage | Alignement global, bassin, épaules, appuis, stabilité sur tout le maintien, respiration/consigne | Clip quasi statique ; ne représente pas à lui seul la dynamique de charge ou la respiration |
| Fentes | Pas, écartement, flexion des deux genoux, stabilité, transfert apparent, retour et alternance | Déplacement de pied mesuré ; les données géométriques ne prouvent pas le transfert de poids |
| Jumping jacks | Synchronisation bras-jambes, phases d'ouverture/fermeture, décollage, réception, genoux/chevilles, cadence | Pic d'accélération articulaire précédemment relevé ; aucune force d'impact mesurée |
| Mountain climbers | Position de planche, appuis des mains, alternance des genoux, bassin/tronc, cadence et continuité | Candidat de reparamétrage antérieur non retenu ; l'original reste la référence |
| Étirement du dos | Identification précise de la variante, amplitude, rachis/bassin, hanches, épaules, respiration et consigne | La consigne et la variante doivent être confirmées ; ne pas extrapoler à une autre posture |
| Mobilité des épaules | Geste exact attendu, amplitude, symétrie, articulation gléno-humérale, ceinture scapulaire, tronc, retour | Clavicules et tronc statiques ; pas de scapula dédiée identifiée dans le rig |

## Transitions et poses

Examiner les raccords depuis et vers la pose neutre, les poses de début/fin de chaque exercice et les changements d'exercice. Pour chaque raccord, relever les poses d'entrée/sortie, l'écart de position et d'orientation, la vitesse d'entrée, les appuis requis, la continuité et la stratégie de récupération après interruption. Si un raccord n'a pas de données de pose et d'appui validées, le classer **BLOQUÉ** et conserver une pause/coupure contrôlée plutôt qu'une interpolation non vérifiée.

## Matrice de décision par clip

Le professionnel doit remplir une ligne indépendante par exercice :

| Champ | Valeur à renseigner |
|---|---|
| Clip ID / SHA-256 exact | |
| Avis | APPROUVÉ / APPROUVÉ AVEC LIMITES / REFUSÉ |
| Consigne fidèle | Oui / Non / À préciser |
| Poses initiale, critique, finale | Conforme / Non conforme / À préciser |
| Alignement et amplitude | Conforme / Non conforme / Non évaluable |
| Appuis / contacts | Conforme / Non conforme / Non évaluable |
| Déformations / intersections | Conforme / Non conforme |
| Transitions examinées | Liste + avis |
| Corrections demandées | |
| Limites et population concernée | |
| Nom, qualification, signature, date | |

## Tests techniques exigés après correction

1. Rejouer les huit clips sources et candidats sur leur cycle complet ; vérifier chargement, lecture, pause, reprise, remise à zéro et absence d'erreur console.
2. Capturer les phases critiques à 60 images/s minimum en vues synchronisées face/profil/trois-quarts.
3. Vérifier les trajectoires et quaternions, les discontinuités, les poses de boucle, les contacts géométriques et les intersections ; ne jamais présenter les marqueurs géométriques comme des forces.
4. Rejouer les tests de sécurité et de verrouillage fail-closed, y compris interruption, reduced motion, asset hash mismatch, absence de route approuvée et récupération.
5. Tester sur appareils physiques : iPhone Safari et Android Chrome, avec tailles d'écran, orientation, tactile, réseau dégradé, reprise après arrière-plan et consommation mémoire.
6. Lier chaque résultat au commit, au hash des assets, au rapport et à l'appareil/navigateur utilisés.

## Conditions impératives de déverrouillage

- Chaque clip est explicitement `validée` dans le registre avec identité/qualification du relecteur, date, rapport, périmètre, conditions et limites.
- Chaque transition activée possède ses poses, contacts requis, récupération approuvée et hashes exacts du modèle/clip.
- Tous les contrôles CI requis sont `success`; aucun contrôle spécialisé `skipped` ne compte comme réussi.
- Les tests mobiles physiques sont documentés et réussis.
- Le verrouillage public ne peut être retiré qu'après satisfaction de toutes ces conditions.

## État de départ constaté

À la création de ce dossier, le registre `animation-validation-registry.json` indique les huit clips à `non évaluée`, sans relecteur, date, rapport, périmètre, conditions ni limites. Le dossier sert à obtenir les attestations réelles ; il ne remplit aucun champ de validation à la place du professionnel.

## Historique de revue

| Date | Commit / asset hash | Relecteur | Résultat | Rapport |
|---|---|---|---|---|
| À compléter | | | | |
