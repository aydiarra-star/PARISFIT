# Revue visuelle ciblée — campagne 46205748817

Date : 2026-11-29  
Branche : `arena/5aa3aaf8-parisfit`  
Source : `assets/coach/coach.glb`, animations originales uniquement.  
Artifact GitHub Actions : `15287980467`  
Commit de campagne : `8313689d3a0ae6662e415209b71a4d611b87d4b1`

## Portée et méthode

La campagne a terminé avec succès ses 14 étapes. Elle comprend des captures multi-vues (face, profil, trois-quarts), une séquence jumping jacks ciblée à 60 fps entre 0,8 et 1,2 s, des phases ciblées à 20 fps pour les épaules, le squat, les pompes, les fentes et les mountain climbers, ainsi que des analyses géométriques exploratoires des contacts des pieds.

Ces éléments constituent une revue visuelle et technique du rendu. Ils ne constituent ni une capture de mouvement, ni une validation biomécanique, ni une validation par un professionnel de santé ou du sport.

## Observations

- **Jumping jacks** — Le mouvement des bras entre 0,9 et 1,15 s apparaît progressif sur les captures rapprochées. La flexion des coudes reste visible lorsque les bras montent ; les images examinées ne montrent pas de rupture visuelle ou de déformation suffisamment claire pour autoriser une correction ciblée. Les pieds montrent des fenêtres de proximité au sol cohérentes avec les phases d'appui, mais le seuil géométrique ne prouve pas une mise en charge.
- **Mobilité des épaules** — Les captures montrent principalement le mouvement des bras et des avant-bras. L'audit de rig précédent a établi que les pistes claviculaires et du tronc sont statiques et qu'aucun os scapulaire distinct n'a été identifié dans cette hiérarchie. Ne pas inventer une rotation clavicule/scapula sans référence anatomique fiable ni mouvement source.
- **Squat** — La flexion et l'extension restent identifiables ; dans la phase basse examinée, les pieds paraissent stables et le tronc reste globalement contrôlé. Pas de correction autorisée sur la seule base de ces images.
- **Pompes** — La phase basse examinée montre les bras fléchis, les mains au sol et un alignement général du corps reconnaissable. La revue d'images ne suffit pas à valider les angles articulaires ou la répartition des charges.
- **Fentes** — La transition observée comprend un pied arrière en déplacement ; cela ne doit pas être interprété comme un glissement sans analyse de phase et de contact. Les marqueurs géométriques restent heuristiques.
- **Mountain climbers** — Les captures confirment la posture de planche et l'alternance des jambes dans les phases observées. La variante de reparamétrage temporel déjà comparée n'a pas montré de gain visuel convaincant ; elle reste expérimentale et n'est pas promue.

## Décisions

1. Aucune animation originale n'a été modifiée dans cette campagne.
2. Aucun candidat expérimental n'est promu.
3. Aucun changement n'est fusionné dans `main` et aucune publication publique n'est déclenchée.
4. Le point « mobilité des épaules » reste un besoin d'amélioration de la source/du rig, pas une invitation à inventer des rotations.
5. Les contrôles de contact au sol restent des indicateurs géométriques et ne sont pas présentés comme une preuve biomécanique.

## Suite recommandée

Continuer par des contrôles plus ciblés de la cohérence des phases d'appui et des trajectoires des genoux/chevilles sur les fentes et le mountain climber, puis inspecter les transitions complètes de chaque clip. Toute retouche devra préserver les poses caractéristiques, le rythme et l'identité de l'exercice, et être comparée à l'original avant toute adoption.
