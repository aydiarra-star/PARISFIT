# Revue visuelle des huit exercices — 2026-11-28

## Périmètre et méthode

- Source observée : `assets/coach/coach.glb`, animation originale.
- Revue en lecture seule : captures à 10 images/s, trois angles (face, profil, trois-quarts), sur l'intégralité des huit clips.
- Contrôles complémentaires : diagnostic articulaire à 60/120/240 Hz ; suivi géométrique des surfaces des pieds à 120 Hz pour les jumping jacks et les fentes.
- Aucun asset d'animation n'a été modifié. La variante temporelle du mountain climber reste expérimentale et n'est pas activée.
- Ces contrôles ne constituent ni une validation biomécanique, ni une certification de sécurité, ni un avis de professionnel du sport.

## Observations visuelles

| Exercice | Observation sur les captures | Décision |
|---|---|---|
| Squat | Descente et remontée reconnaissables ; flexion des genoux et du bassin visible ; pauses au départ, en bas et à la fin. Pas de déformation flagrante sur les vues échantillonnées. | Conserver l'original ; revoir plus finement genoux, bassin et répartition de charge avant toute retouche. |
| Pompes | Position de planche et flexion/extension des bras reconnaissables ; le tronc reste globalement aligné sur les vues échantillonnées. | Conserver l'original ; approfondir poignets, coudes, profondeur et continuité du tronc. |
| Gainage | Maintien statique en appui sur avant-bras et pointes de pieds, cohérent avec un exercice de gainage. | Conserver l'original ; ne pas ajouter de mouvement artificiel à une posture de maintien. |
| Fentes | Alternance des jambes visible ; flexion de la jambe avant et recul de la jambe arrière reconnaissables. Les captures ne suffisent pas à certifier le transfert de charge. | Conserver l'original ; priorité à la revue détaillée des transitions et des appuis, sans déplacer arbitrairement les pieds. |
| Jumping jacks | Ouverture/fermeture des jambes et élévation/descente des bras synchronisées dans la séquence observée. Le passage des avant-bras autour de 0,93–1,10 s mérite une revue rapprochée ; aucune déformation évidente n'est établie par les images échantillonnées. | Conserver l'original ; priorité de revue ciblée des bras et de la réception. |
| Mountain climbers | Alternance des genoux visible, mains stables et tronc globalement maintenu. La variante de rythme comparée ne montre pas de gain visuel suffisamment net. | Original conservé par défaut ; variante temporelle non adoptée. |
| Étirement du dos | Mouvement debout avec flexion légère des genoux et avancée des bras ; phase de maintien visible. Il faut encore confirmer que la consigne pédagogique décrit précisément ce geste. | Conserver l'original ; vérifier l'adéquation entre le nom, l'instruction et le mouvement réellement montré. |
| Mobilité des épaules | Mobilisation des bras et des coudes visible ; les vues montrent une articulation des coudes marquée. Les captures ne permettent pas d'évaluer suffisamment la mécanique scapulaire. | Conserver l'original ; priorité à la revue des épaules, omoplates et symétrie du geste. |

## Mesures d'appui — interprétation limitée

Les périodes où la semelle reste à moins de 6 mm du sol sont des **contacts géométriques candidats**, pas une preuve de mise en charge. Sur les intervalles détectés, le déplacement horizontal du centroïde de surface est faible dans les séquences observées : environ 0,1 à 0,7 mm pour les jumping jacks et 0,3 à 2,3 mm pour les fentes. Ces valeurs ne mesurent ni la force de réaction du sol, ni la pression plantaire, ni la stabilité biomécanique.

## Priorités de la prochaine passe

1. Revoir à cadence élevée les avant-bras, coudes et réception des jumping jacks, en comparant la pose réelle aux images successives.
2. Revoir les fentes autour du changement de jambe et des phases d'appui ; ne pas confondre proximité du sol et transfert de charge.
3. Examiner l'articulation des épaules et des omoplates dans la mobilité des épaules.
4. Vérifier la cohérence pédagogique de l'étirement du dos.
5. N'élaborer des variantes isolées que lorsqu'une anomalie visuelle est localisée et reproductible ; comparer systématiquement avec l'original.

## Décision de cette passe

Les huit clips restent inchangés. Aucun candidat n'est promu et aucune fusion n'est effectuée. La revue automatisée et les captures sont réussies, mais le naturel global des mouvements n'est pas encore déclaré validé.


## Revue ciblée complémentaire — 2026-11-29

### Captures supplémentaires

- Workflow de revue : run `46204846402`, terminé avec succès ; 14 étapes sur 14 réussies.
- Captures ciblées à 20 images/s et trois angles : mobilité des épaules (0–6 s), squat (0–5 s), pompes (0–5 s), fentes (4,5–6,5 s) et mountain climbers (fenêtres 0–0,3 s et 1,7–2,3 s).
- Captures ciblées des jumping jacks autour de la montée des bras et de la phase de réception.
- Les images restent une inspection visuelle du modèle et ne remplacent pas une validation par un professionnel.

### Résultats de cette passe

| Zone | Résultat observé | Décision |
|---|---|---|
| Squat | La séquence descent/maintien/remontée reste lisible sur les vues ciblées. Aucun défaut de peau ou d'intersection évident sur ces images. | Aucun changement justifié. |
| Pompes | Alternance entre bras tendus et flexion visible ; l'alignement général du corps est conservé sur les vues ciblées. | Aucun changement justifié ; ne pas amplifier artificiellement la profondeur. |
| Fentes | Les transitions d'appui et les changements de position sont visibles ; la fenêtre examinée ne démontre pas à elle seule une mise en charge correcte. | Aucun changement ; conserver l'analyse d'appui comme heuristique uniquement. |
| Mountain climbers | Les changements de jambes sont visibles à cadence rapprochée. Les images ne démontrent pas un gain naturel suffisant pour adopter la variante temporelle. | Variante rejetée comme remplacement ; original maintenu. |
| Jumping jacks | Entre environ 0,8 et 1,2 s, les bras progressent vers la position haute et les jambes s'ouvrent. La séquence paraît continue sur les captures, sans rupture visuelle flagrante malgré les variations articulaires détectées. | Pas de correction automatique ; garder cette zone sous observation. |
| Mobilité des épaules | Les bras et coudes bougent, mais les pistes des clavicules ne contiennent que deux clés identiques aux extrémités du clip : aucune animation clavicule n'est présente dans l'original. | Candidat d'articulation scapulaire/claviculaire à étudier séparément ; aucune modification de l'original. |

### Limites des mesures de contact

La synthèse géométrique identifie des fenêtres candidates où la semelle est à 6 mm ou moins du sol pendant au moins quatre échantillons. Elle relève un faible déplacement horizontal des surfaces suivies : environ 0,1–0,7 mm dans les fenêtres candidates des jumping jacks et 0,3–2,3 mm pour les fentes. Cela ne mesure pas la force, la pression, ni la charge portée par chaque pied ; aucune conclusion de stabilité biomécanique ne peut en être tirée.

### Décision

Aucun des huit mouvements originaux n'a été retouché. Aucun candidat n'a été fusionné. La prochaine expérimentation autorisée reste strictement isolée : étudier une contribution discrète des clavicules/omoplates dans la mobilité des épaules, puis comparer pose par pose à l'original. Pour les jumping jacks, poursuivre l'inspection ciblée avant d'envisager la moindre retouche. Le naturel global n'est pas déclaré validé.
