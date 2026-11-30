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
- Campagne fentes : run `46210491169`, terminée avec succès (14 étapes réussies).
- Artefact fentes : `parisfit-motion-candidate-comparison` (artifact `15289821411`, SHA-256 `917556fc211b551c66b379b9ef43152cf814afc037c2664713db7d6dc09a3a33`).
- Correction du script de revue ciblée : commit `a98fb245e8a1cacd757e8aec19dc81f6ff19677e`.
- Campagne ciblée corrigée : run `46211881550`, terminée avec succès (14 étapes réussies).
- Artefact ciblé : `parisfit-motion-candidate-comparison` (artifact `15289264993`, SHA-256 `580591e702c26afe55ed2ec38eb38b4b4f4cd3e3dba2557686cd143ad39185cb`).
- Sur le commit `a98fb245e8a1cacd757e8aec19dc81f6ff19677e`, les workflows indépendants diagnostics articulaires (`46211881559`), contrats passifs (`46211881609`) et validation du socle (`46211881561`) sont également terminés avec succès.

## Vérification de la fréquence réelle des captures

La première campagne confirmait :
- jumping jacks : 25 images à 60 i/s entre 0,8 et 1,2 s ;
- mountain climbers : 56 images à 60 i/s sur les fenêtres 0–0,3 s et 1,7–2,3 s ;
- mobilité des épaules : 61 images à 20 i/s ;
- squat : 81 images à 20 i/s ;
- pompes : 81 images à 20 i/s ;
- fentes : 41 images à 20 i/s.

La campagne fentes confirme une capture complète de 10 secondes à 30 i/s : **301 images horodatées de 0 à 10 secondes**, avec trois vues synchronisées (face, profil, trois-quarts) et trajectoires articulaires exportées.

La campagne ciblée corrigée confirme, à partir de `targeted-motion-review.json` :
- pompes : **301 images à 60 i/s**, de 0 à 5 s ;
- squat : 81 images à 20 i/s, de 0,5 à 4,5 s ;
- mobilité des épaules : 61 images à 20 i/s, de 0,5 à 3,5 s ;
- jumping jacks : 25 images à 60 i/s, de 0,8 à 1,2 s ;
- fentes : 41 images à 20 i/s, de 4,5 à 6,5 s ;
- mountain climbers : 56 images à 60 i/s sur les fenêtres 0–0,3 s et 1,7–2,3 s.

Les captures ciblées sont des triptyques synchronisés face/profil/trois-quarts. Les nombres d'images et horodatages du JSON concordent avec les fréquences annoncées.

## Observations visuelles et cinématiques

- Fentes : les vues du cycle complet montrent une alternance reconnaissable des jambes, une flexion des deux genoux et un retour debout entre les phases. Dans les images examinées, aucune déformation évidente du maillage ni glissement manifeste pendant les phases de maintien n'est visible. La posture des bras reste assez fixe devant le buste ; elle n'est pas retouchée faute de référence d'exécution permettant d'établir une correction sûre.
- Fentes — contact géométrique : l'analyse à 120 i/s identifie des fenêtres candidates de proximité du sol. Les dérives horizontales mesurées sur les fenêtres longues et stables sont d'environ 0,26 mm ; les fenêtres aux transitions donnent environ 1,9 à 2,3 mm. Ce sont des déplacements géométriques de surface, non des mesures de force, de pression ou de transfert de charge. Le seuil de 6 mm et quatre échantillons consécutifs ne prouvent pas qu'un pied porte le poids du corps.
- Mountain climbers : les captures montrent l'avancée alternée des genoux et la conservation des appuis des mains. Aucune déformation évidente du maillage n'a été identifiée dans les vues frontale, de profil et trois-quarts. Les captures restent une revue visuelle d'images échantillonnées ; elles ne certifient ni la qualité biomécanique, ni la répartition des charges.
- Le candidat de reparamétrage temporel du mountain climber a été comparé à l'original à intervalles de 50 ms sur le cycle. Les planches examinées ne montrent pas d'amélioration visuelle suffisamment nette pour justifier son adoption. L'original reste la référence.
- Jumping jacks : la fenêtre 0,8–1,2 s a été capturée à 60 i/s. Les transitions du haut du corps sont progressives dans les images consultées ; aucun défaut visuel suffisamment établi pour justifier une retouche n'a été relevé.
- Pompes : la capture complète de 5 secondes à 60 i/s montre la descente, le maintien bas et la remontée. Dans les vues examinées, les mains et pieds restent géométriquement stables, le bassin descend puis remonte et les deux bras fléchissent de façon coordonnée. Aucun glissement ou défaut de maillage évident n'a été observé. Les marqueurs géométriques ne démontrent toutefois ni la force d'appui, ni la bonne répartition des charges, ni une technique validée.
- Squat : les vues face/profil/trois-quarts montrent une flexion puis un retour debout, sans déformation flagrante dans les images consultées. Les bras passent d'une position près du buste à une position avancée pendant la flexion ; les éléments disponibles ne suffisent pas à déclarer ce choix fautif ou à le corriger arbitrairement. Les angles des genoux, l'alignement et la consigne d'exécution restent à faire examiner.
- Mobilité des épaules : la revue visuelle confirme une animation des bras et avant-bras. Les diagnostics de rig montrent que les clavicules et le tronc sont statiques dans ce clip ; aucune scapula dédiée n'a été identifiée. Le mouvement de la ceinture scapulaire ne peut donc pas être considéré comme animé ou validé. Ne pas inventer de rotation de clavicule/scapula sans rig et référence anatomique appropriés.
- Les cycles des huit exercices ont été capturés. Les images automatisées ne remplacent pas une validation humaine continue, une revue par personne qualifiée ou des essais sur appareils physiques.

## Décision

**Aucune animation n'est promue et aucune modification de mouvement n'est fusionnée.** Le candidat de reparamétrage temporel du mountain climber n'a pas montré de gain visuel convaincant ; l'original reste la référence. Les captures renforcées des fentes et pompes, ainsi que les fenêtres ciblées du squat et des épaules, améliorent la couverture d'observation sans apporter de preuve suffisante pour modifier le mouvement.

Les contrôles `compare`, `diagnose`, `validate` et `passive-contracts` sont réussis sur les commits de campagne indiqués. Les checks `model-qualification`, `blender-control`, `source-qualification` et `michaud-qualification` restent marqués `skipped`, pas `success` : ils ne constituent donc pas une validation positive. Aucune qualification professionnelle ou validation sur appareil physique n'est revendiquée.

La PR #13 reste en brouillon et isolée. Elle contient l'aperçu du coach et des outils de revue ; l'aperçu direct n'est pas protégé par une authentification. **Ne pas fusionner cette PR dans `main` en l'état.** L'application publique et son verrouillage du coach animé restent inchangés.

## Suite nécessaire avant toute promotion

1. Faire examiner les mouvements par une personne qualifiée, avec les consignes et les variantes adaptées.
2. Tester le rendu sur iPhone Safari et Android Chrome réels.
3. Si une correction est proposée, la conserver en candidat séparé, puis comparer l'original et le candidat sur tout le cycle.
4. Séparer le code de prévisualisation interne de toute livraison destinée à `main`.
5. Relancer les contrôles requis sur le commit exact destiné à la fusion.


## Complément — captures intégrales du squat et des épaules (commit 7aebe852)

- Commit de couverture : `7aebe8528f58a4602b6612b53e33dbdf7f09e1c7`.
- Revue visuelle/captures : run `46213023866`, terminée avec succès, 14 étapes réussies.
- Artefact : `parisfit-motion-candidate-comparison`, ID `15291081331`, SHA-256 `a3d3c055c25b65ba95f448e3f48aa5b4a63d94961863b924561b1f80d883da92`.
- Une seconde exécution de la même revue (`46213028421`) est également terminée avec succès ; son artefact est distinct (ID `15291345636`). Les mesures ci-dessous proviennent de l'artefact `15291081331`.
- Diagnostics articulaires : run `46213028358`, terminé avec succès.
- Contrats passifs : run `46213028377`, terminé avec succès.
- Validation du socle : run `46213028379`, terminé avec succès. Les tâches `blender-control`, `model-qualification`, `michaud-qualification` et `source-qualification` sont restées explicitement ignorées ; elles ne sont pas déclarées réussies.

### Fréquence et couverture vérifiées dans le JSON d'artefact

Le fichier `targeted-motion-review.json` confirme :
- squat : **301 images à 60 i/s**, de 0 à 5 s ;
- mobilité des épaules : **361 images à 60 i/s**, de 0 à 6 s ;
- pompes : **301 images à 60 i/s**, de 0 à 5 s ;
- jumping jacks : 25 images à 60 i/s, de 0,8 à 1,2 s ;
- fentes : 41 images à 20 i/s, de 4,5 à 6,5 s ;
- mountain climbers : 56 images à 60 i/s, sur les fenêtres 0–0,3 s et 1,7–2,3 s.

Chaque image ciblée est un triptyque synchronisé face/profil/trois-quarts. Les images et données de trajectoires ont été produites en lecture seule : aucune animation source n'a été modifiée.

### Revue visuelle complémentaire

- Squat : les vues de début, milieu de flexion et fin montrent une descente puis une remontée reconnaissables. La pose finale rejoint la pose initiale. Aucun défaut manifeste de maillage n'a été relevé dans les images consultées. La position des bras en avant pendant la flexion mérite encore une revue de consigne et de technique ; elle n'est pas modifiée sans référence d'exécution fiable.
- Mobilité des épaules : le cycle complet revient à la pose de départ. L'animation visible porte surtout sur les bras et avant-bras. Les diagnostics antérieurs établissent que les clavicules et le tronc restent statiques et qu'aucune scapula dédiée n'a été identifiée dans le rig. L'exercice ne peut donc pas être qualifié de mouvement complet et naturel de la ceinture scapulaire sur la seule base de ces captures.
- Les images examinées ne montrent pas de déformation flagrante. Cette observation visuelle ne constitue ni une validation biomécanique, ni une validation professionnelle, ni une preuve de bonne répartition des charges.

### Décision maintenue

**Aucune animation n'est modifiée, promue ou fusionnée.** Les captures à 60 i/s renforcent la preuve d'observation, mais ne résolvent pas le manque d'animation de la ceinture scapulaire ni les questions de consigne du squat. La PR #13 reste en brouillon et non fusionnée ; son aperçu sans authentification et ses outils internes doivent être isolés avant toute intégration à `main`. Les quatre workflows principaux ont réussi sur le commit `7aebe852`, mais les quatre qualifications spécialisées ignorées ne sont pas des validations positives.

## Complément — cycle intégral des jumping jacks (commit 126d011d)

- Commit de couverture : `126d011d6d0ec01d1b2c17e819a02fccb9a8b204`.
- Workflow `Coach motion candidate review` : run `46230743963`, terminé avec succès ; les 14 étapes, dont l'archivage des captures, sont réussies.
- Artefact : ID `15298310478`, SHA-256 `10e3fe5c1a425d94d0660714a5534140ca9aa094c22d664173b603c443d9c2ae`.
- Sur le même commit, les diagnostics articulaires (`46230743988`), contrats passifs (`46230743948`) et validation du socle (`46230743975`) sont terminés avec succès.
- Le JSON `targeted-motion-review.json` confirme **193 images à 60 i/s**, de 0 à 3,2 secondes, en trois vues synchronisées face/profil/trois-quarts. Les images ont été ouvertes et examinées sur l'ensemble du cycle.
- Le mouvement est identifiable : départ debout, ouverture latérale des jambes et élévation des bras, maintien bref de la position haute, puis retour vers la posture initiale. Le personnage retrouve sa pose de départ à 3,2 s. Aucun défaut évident de maillage ou intersection manifeste n'a été relevé dans les vues consultées.
- Les marqueurs géométriques des pieds varient d'environ 1,7 mm à 76,8 mm au-dessus du plan de référence pendant le cycle ; cela indique une élévation géométrique du modèle, mais ne mesure ni les forces d'impact ni la qualité de l'atterrissage.
- La séquence montre une phase haute relativement prolongée. Les captures seules ne permettent pas de conclure qu'il s'agit d'une pause intentionnelle ou d'un problème de rythme. Le signal d'accélération articulaire élevé relevé antérieurement reste à interpréter avec la fréquence d'échantillonnage et les transitions d'animation ; il ne justifie pas une retouche automatique.
- Aucune correction de l'animation n'a été appliquée. Les images ne constituent pas une validation biomécanique, professionnelle ou sur appareil physique.

### Décision maintenue après revue des jumping jacks

**Aucune animation n'est promue.** La couverture visuelle est désormais intégrale pour les jumping jacks, mais elle ne lève pas les réserves sur le rythme, l'atterrissage et la validation humaine qualifiée. Les qualifications spécialisées précédemment ignorées ne sont toujours pas des validations positives. La PR #13 contient toujours l'aperçu sans authentification et des outils internes ; elle ne doit pas être fusionnée telle quelle dans `main`.
