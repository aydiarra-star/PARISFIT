# Plan de résolution des trois blocages du Coach 3D

Date : 30 novembre 2026  
Périmètre : branche isolée `arena/5aa3aaf8-parisfit`. Aucune animation source n'est modifiée par ce plan.

## 1. Mobilité des épaules — solution structurelle

### Constat vérifié
Le clip actuel anime les bras et les avant-bras. Les pistes de clavicule et de tronc sont constantes ; le rig inspecté ne comporte pas de scapula dédiée. Une correction par simple décalage des bras ou par rotation arbitraire des clavicules risquerait de créer une cinématique artificielle.

### Solution retenue
- Conserver le geste, son amplitude, son ordre de poses et sa durée comme référence intangible.
- Préparer un rig de remplacement/extension comprenant une articulation scapulaire gauche et droite, correctement hiérarchisée avec le thorax et la clavicule.
- Refaire les poids de peau autour de l'omoplate, de l'épaule et du haut du bras ; vérifier les volumes à plusieurs angles.
- Retargeter le même geste sur ce rig à partir d'une référence d'exécution approuvée par un professionnel qualifié. Aucun axe ni ratio scapulaire ne sera inventé.
- Garder le rig et le clip actuels comme archive de comparaison ; la nouvelle animation reste un candidat séparé.

### Tests d'acceptation avant promotion
1. Inventaire du rig : présence et hiérarchie des deux scapulas, clavicule, humérus et thorax.
2. Contrôle des poids et des déformations sur tout le cycle, face/profil/trois-quarts, y compris aux amplitudes extrêmes.
3. Vérification de l'absence d'intersections, de torsions, de glissements et de sauts de quaternion.
4. Comparaison image par image avec la référence approuvée ; identité du geste, amplitude et durée conservées.
5. Validation par un professionnel compétent et essais sur appareils réels.

**État :** solution technique définie, réalisation du nouveau rig et validation professionnelle non encore effectuées. Le clip reste non qualifié et ne doit pas être publié comme démonstration validée.

## 2. Jumping jacks — solution de contrôle de phase et de réception

### Constat vérifié
Le cycle complet de 3,2 secondes a été capturé à 60 images/s sur trois vues. Le geste est reconnaissable et revient à la pose initiale. La phase haute est relativement prolongée ; les données géométriques de pieds ne mesurent pas les forces d'impact. Le candidat de reparamétrage testé précédemment n'a pas apporté de gain visuel convaincant et n'est pas promu.

### Solution retenue
- Ne pas modifier le clip original ni accélérer arbitrairement son rythme.
- Construire un candidat distinct en conservant exactement le chemin de poses, l'amplitude et la durée de 3,2 secondes.
- Définir les phases d'ouverture, position haute, fermeture et contacts à partir d'une référence d'exécution approuvée ; éviter les plateaux involontaires et préserver une cadence continue.
- Contrôler la réception : flexion visible et coordonnée des genoux/chevilles, stabilité du bassin, alignement des pieds, absence de pénétration et de glissement.
- Vérifier la synchronisation bras-jambes et la continuité du retour à la pose initiale.

### Tests d'acceptation avant promotion
1. Capture du cycle complet à 60 images/s ou plus, trois vues synchronisées.
2. Revue des phases de décollage et de contact avec trajectoires des pieds, genoux, bassin et bras.
3. Mesure de continuité position/vitesse/accélération, interprétée avec la fréquence d'échantillonnage et confirmée visuellement.
4. Comparaison à la référence approuvée sans changement de geste, amplitude ou durée.
5. Validation par un professionnel qualifié et essais sur appareils réels.

**État :** couverture intégrale automatisée réussie ; correction de rythme non justifiée sans référence. Le clip reste non qualifié et ne doit pas être publié comme démonstration validée.

## 3. Prévisualisation isolée — correction de sécurité appliquée

- Service Render séparé de l'application publique.
- Mode ouvert désactivé : `PARISFIT_DEMO_OPEN=0`.
- Secret d'accès renouvelé, généré hors du dépôt et jamais écrit dans Git.
- Cookies de session `Secure`, `HttpOnly`, `SameSite=Strict`.
- Le service ne sert qu'une liste blanche de ressources ; il ne sert pas le dépôt.
- Déploiement Render `dep-dc6ftq4ipgvc73cr615g` : terminé, statut `live` le 30 novembre 2026.
- Auto-déploiement désactivé ; le service ne constitue pas un déploiement public de PARISFIT.

Un test d'intégration isolé couvre le refus sans session, le mauvais mot de passe, les requêtes cross-origin, les attributs du cookie, l'accès authentifié, la liste blanche, l'absence de fuite du secret et le comportement fermé si le secret Render manque. Ce test a été ajouté au workflow CI ; attendre son résultat sur le commit courant avant de considérer la correction vérifiée en CI.

## Règle de fusion

Cette PR ne change ni l'application publique ni les animations source ; elle apporte des outils internes, des diagnostics et un environnement de revue isolé. Elle peut être fusionnée comme **outillage de développement uniquement** si les contrôles CI requis passent et si le périmètre du diff est confirmé. Cela ne vaut pas approbation ni livraison des animations des épaules ou des jumping jacks.

Les deux clips restent bloqués de toute promotion publique jusqu'à la réalisation des travaux et validations ci-dessus. Les qualifications spécialisées et les essais sur appareils physiques ne sont pas déclarés réussis.
