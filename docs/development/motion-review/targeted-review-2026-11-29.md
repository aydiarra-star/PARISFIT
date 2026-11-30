# Revue visuelle ciblée — 29 novembre 2026

## Périmètre et méthode

- Branche isolée : `arena/5aa3aaf8-parisfit`.
- Source : `assets/coach/coach.glb`, animations originales uniquement.
- Exécution automatisée : workflow `Coach motion candidate review`, run `46205748817`, 14 étapes réussies.
- Captures ciblées : trois vues (face, profil, trois-quarts), 20 images/s pour les phases sélectionnées ; jumping jacks à 60 images/s entre 0,80 et 1,20 s (25 images).
- Analyse géométrique des surfaces des pieds et trajectoires articulaires. Les seuils de contact restent des heuristiques, pas une mesure de force ni une validation biomécanique.
- Aucune animation originale n'a été modifiée et aucun candidat n'a été promu.

## Observations

### Jumping jacks

La séquence ciblée montre une élévation progressive des bras depuis la position latérale vers le dessus de la tête. Les vues face/profil/trois-quarts ne révèlent pas de rupture visuelle nette, de déformation évidente du corps ou d'intersection manifeste dans la fenêtre 0,80–1,20 s. Les variations angulaires relevées précédemment justifiaient cette inspection, mais les captures à 60 i/s ne confirment pas un défaut visuel suffisamment établi pour justifier une retouche. La hauteur des pieds au-dessus du sol varie pendant la phase de saut, ce qui est cohérent avec le mouvement et ne doit pas être interprété comme un glissement.

**Décision :** conserver le clip original ; pas de correction automatique de la transition des avant-bras.

### Mobilité des épaules

Les bras et avant-bras réalisent le mouvement visible. L'audit du rig montre que les pistes des clavicules et du rachis supérieur sont statiques et qu'aucun os scapulaire distinct n'a été identifié dans cette hiérarchie. Les captures ne permettent donc pas d'affirmer que la ceinture scapulaire est animée comme elle le serait dans une démonstration anatomique complète.

**Décision :** ne pas inventer une rotation de clavicule/scapula ni ajouter un décalage arbitraire. Garder l'original et classer l'amélioration de la ceinture scapulaire comme travail d'authoring anatomique dédié, avec validation visuelle compétente.

### Squat

La descente et la remontée restent reconnaissables ; le bassin descend puis remonte tandis que les pieds restent géométriquement proches du sol dans les échantillons ciblés. Les images ne démontrent pas à elles seules la qualité biomécanique des angles de genou, de hanche ou du rachis.

**Décision :** aucun changement justifié par les preuves actuelles.

### Pompes

La flexion-extension des bras et le maintien général du corps en appui sont visibles. Les vues ne montrent pas de déformation évidente, mais elles ne suffisent pas à certifier l'alignement fin des poignets, coudes, épaules et bassin ni la profondeur correcte.

**Décision :** conserver l'original ; poursuivre l'évaluation ciblée avant toute retouche.

### Fentes

Les phases ciblées montrent le passage entre les appuis et les pas. Les variations de hauteur des pieds correspondent à des phases de déplacement ; le résumé de contact au sol est uniquement géométrique et ne prouve ni charge ni glissement. Aucun défaut net ne justifie une modification dans ces captures.

**Décision :** conserver l'original.

### Mountain climbers

Les mains restent proches de leur position d'appui et les jambes alternent. La fenêtre très courte au début du cycle ne suffit pas à valider l'ensemble du rythme ni le transfert de charge. Le candidat de reparamétrage temporel précédent n'a pas montré de gain visuel convaincant.

**Décision :** original conservé ; candidat temporel non promu.

## Conclusion et garde-fous

Cette passe apporte une revue visuelle plus dense, mais ne constitue pas une validation professionnelle ou biomécanique. Aucun défaut visuel suffisamment démontré ne justifie actuellement de modifier les clips originaux. Les améliorations éventuelles devront préserver strictement l'identité de chaque exercice, être développées en candidats isolés, comparées aux originaux sur tout le cycle et ne passer en revue qu'après contrôles visuels et techniques. Aucun changement n'est fusionné dans `main`, aucune publication publique n'est déclenchée et la PR #13 reste en brouillon.
