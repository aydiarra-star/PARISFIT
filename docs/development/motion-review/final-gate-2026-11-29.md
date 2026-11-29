# Revue ciblée du coach 3D — 29 novembre 2026

## Périmètre et preuve

- Branche examinée : `arena/5aa3aaf8-parisfit`.
- Commit examiné : `9f5db0b1d0c12c8f401036ff50e4ca6aea60b05b`.
- Campagne `Coach motion candidate review` : run `46207368821`, terminée avec succès.
- Artefact de captures : `parisfit-motion-candidate-comparison` (artifact `15288397895`).
- Diagnostics articulaires : run `46207368828`, terminé avec succès.
- Validation du socle : run `46207368805`, terminée avec succès.
- Contrats passifs : run `46207368826`, terminés avec succès.

## Vérification de la fréquence réelle des captures

Le fichier `targeted-motion-review.json` confirme les fréquences réellement utilisées :
- jumping jacks : 25 images à 60 i/s entre 0,8 et 1,2 s ;
- mountain climbers : 56 images à 60 i/s sur les fenêtres 0–0,3 s et 1,7–2,3 s ;
- mobilité des épaules, squat, pompes et fentes : captures ciblées à 20 i/s.

La fréquence annoncée est donc cohérente avec les horodatages et le nombre d'images.

## Observations visuelles et cinématiques

- Mountain climbers : les captures montrent l'avancée alternée des genoux et la conservation des appuis des mains. Aucune déformation évidente du maillage n'a été identifiée dans les vues frontale, de profil et trois-quarts. Les captures restent une revue visuelle d'images échantillonnées ; elles ne certifient ni la qualité biomécanique, ni la répartition des charges.
- Jumping jacks : la fenêtre 0,8–1,2 s a été capturée à 60 i/s. Les transitions du haut du corps sont progressives dans les images consultées ; aucun défaut visuel suffisamment établi pour justifier une retouche n'a été relevé.
- Fentes : les données de contact sont des heuristiques géométriques de proximité du sol (seuil de 6 mm et quatre échantillons consécutifs). Elles ne prouvent pas qu'un pied porte le poids du corps et ne permettent pas, seules, de conclure à un glissement.
- Mobilité des épaules : les diagnostics précédents montrent que les clavicules et le tronc sont statiques dans ce clip ; les bras et avant-bras portent l'animation. Aucun mouvement de clavicule/scapula ne doit être inventé sans rig et référence anatomique appropriés.
- Les autres exercices restent reconnaissables dans les cycles capturés ; les images automatisées ne remplacent pas une validation humaine sur appareil réel.

## Décision

**Aucune animation n'est promue et aucune modification de mouvement n'est fusionnée.** Le candidat de reparamétrage temporel du mountain climber n'a pas montré de gain visuel convaincant ; l'original reste la référence.

Les contrôles `compare`, `diagnose`, `validate` et `passive-contracts` sont réussis. Les checks `model-qualification`, `blender-control`, `source-qualification` et `michaud-qualification` sont marqués `skipped`, pas `success` : ils ne constituent donc pas une validation positive. Aucune qualification professionnelle ou validation sur appareil physique n'est revendiquée.

La PR #13 reste en brouillon et isolée. Elle contient l'aperçu du coach et des outils de revue ; l'aperçu direct n'est pas protégé par une authentification. **Ne pas fusionner cette PR dans `main` en l'état.** L'application publique et son verrouillage du coach animé restent inchangés.

## Suite nécessaire avant toute promotion

1. Faire examiner les mouvements par une personne qualifiée, avec les consignes et les variantes adaptées.
2. Tester le rendu sur iPhone Safari et Android Chrome réels.
3. Si une correction est proposée, la conserver en candidat séparé, puis comparer l'original et le candidat sur tout le cycle.
4. Séparer le code de prévisualisation interne de toute livraison destinée à `main`.
5. Relancer les contrôles requis sur le commit exact destiné à la fusion.
