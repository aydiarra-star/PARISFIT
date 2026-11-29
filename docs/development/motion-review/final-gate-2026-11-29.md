# Revue ciblée du coach 3D — 29 novembre 2026

## Périmètre et preuve

- Branche examinée : `arena/5aa3aaf8-parisfit`.
- Commit de la campagne initiale : `d5057e535ce3fd7a58a9f135fe2612f41e928e32`.
- Campagne initiale `Coach motion candidate review` : run `46208158582`, terminée avec succès (14 étapes réussies).
- Artefact initial : `parisfit-motion-candidate-comparison` (artifact `15288733066`, SHA-256 `06c3888a9ecd22f5fc1ca35311b4f5d98ce78daca85644fb402679a93c5aaf0d`).
- Diagnostics articulaires : run `46208158536`, terminé avec succès.
- Validation du socle : run `46208158607`, terminée avec succès.
- Contrats passifs : run `46208158530`, terminés avec succès.
- Renforcement de la capture des fentes : commit `acb967a7ef2230771b9b30e86ef93e2f97316faa`.
- Nouvelle campagne : run `46210491169`, terminée avec succès (14 étapes réussies).
- Nouvel artefact : `parisfit-motion-candidate-comparison` (artifact `15289821411`, SHA-256 `917556fc211b551c66b379b9ef43152cf814afc037c2664713db7d6dc09a3a33`).

## Vérification de la fréquence réelle des captures

La première campagne confirmait :
- jumping jacks : 25 images à 60 i/s entre 0,8 et 1,2 s ;
- mountain climbers : 56 images à 60 i/s sur les fenêtres 0–0,3 s et 1,7–2,3 s ;
- mobilité des épaules : 61 images à 20 i/s ;
- squat : 81 images à 20 i/s ;
- pompes : 81 images à 20 i/s ;
- fentes : 41 images à 20 i/s.

La seconde campagne confirme une capture complète des fentes de 10 secondes à 30 i/s : **301 images horodatées de 0 à 10 secondes**, avec trois vues synchronisées (face, profil, trois-quarts) et trajectoires articulaires exportées. La fréquence annoncée est cohérente avec les horodatages et le nombre d'images.

## Observations visuelles et cinématiques

- Fentes : les vues du cycle complet montrent une alternance reconnaissable des jambes, une flexion des deux genoux et un retour debout entre les phases. Dans les images examinées, aucune déformation évidente du maillage ni glissement manifeste pendant les phases de maintien n'est visible. La posture des bras reste assez fixe devant le buste ; elle n'est pas retouchée faute de référence d'exécution permettant d'établir une correction sûre.
- Fentes — contact géométrique : l'analyse à 120 i/s identifie des fenêtres candidates de proximité du sol. Les dérives horizontales mesurées sur les fenêtres longues et stables sont d'environ 0,26 mm ; les fenêtres aux transitions donnent environ 1,9 à 2,3 mm. Ce sont des déplacements géométriques de surface, non des mesures de force, de pression ou de transfert de charge. Le seuil de 6 mm et quatre échantillons consécutifs ne prouvent pas qu'un pied porte le poids du corps.
- Mountain climbers : les captures montrent l'avancée alternée des genoux et la conservation des appuis des mains. Aucune déformation évidente du maillage n'a été identifiée dans les vues frontale, de profil et trois-quarts. Les captures restent une revue visuelle d'images échantillonnées ; elles ne certifient ni la qualité biomécanique, ni la répartition des charges.
- Le candidat de reparamétrage temporel du mountain climber a été comparé à l'original à intervalles de 50 ms sur le cycle. Les planches examinées ne montrent pas d'amélioration visuelle suffisamment nette pour justifier son adoption. L'original reste la référence.
- Jumping jacks : la fenêtre 0,8–1,2 s a été capturée à 60 i/s. Les transitions du haut du corps sont progressives dans les images consultées ; aucun défaut visuel suffisamment établi pour justifier une retouche n'a été relevé.
- Mobilité des épaules : les diagnostics précédents montrent que les clavicules et le tronc sont statiques dans ce clip ; les bras et avant-bras portent l'animation. Aucun mouvement de clavicule/scapula ne doit être inventé sans rig et référence anatomique appropriés.
- Les cycles des huit exercices ont été capturés. Les images automatisées ne remplacent pas une validation humaine continue, une revue par personne qualifiée ou des essais sur appareils physiques.

## Décision

**Aucune animation n'est promue et aucune modification de mouvement n'est fusionnée.** Le candidat de reparamétrage temporel du mountain climber n'a pas montré de gain visuel convaincant ; l'original reste la référence. La capture renforcée des fentes apporte une meilleure couverture temporelle et ne révèle pas, dans les éléments examinés, de défaut manifeste qui justifierait une retouche au jugé.

Les contrôles `compare`, `diagnose`, `validate` et `passive-contracts` sont réussis sur le commit `d5057e5`. Les checks `model-qualification`, `blender-control`, `source-qualification` et `michaud-qualification` restent marqués `skipped`, pas `success` : ils ne constituent donc pas une validation positive. Aucune qualification professionnelle ou validation sur appareil physique n'est revendiquée.

La PR #13 reste en brouillon et isolée. Elle contient l'aperçu du coach et des outils de revue ; l'aperçu direct n'est pas protégé par une authentification. **Ne pas fusionner cette PR dans `main` en l'état.** L'application publique et son verrouillage du coach animé restent inchangés.

## Suite nécessaire avant toute promotion

1. Faire examiner les mouvements par une personne qualifiée, avec les consignes et les variantes adaptées.
2. Tester le rendu sur iPhone Safari et Android Chrome réels.
3. Si une correction est proposée, la conserver en candidat séparé, puis comparer l'original et le candidat sur tout le cycle.
4. Séparer le code de prévisualisation interne de toute livraison destinée à `main`.
5. Relancer les contrôles requis sur le commit exact destiné à la fusion.
