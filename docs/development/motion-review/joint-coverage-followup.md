# Compléments de diagnostic — couverture des articulations

## Contrôle de l'outil de revue

Le laboratoire isolé a été corrigé pour qu'une fenêtre temporelle sans clé d'animation retourne une liste vide, au lieu de renvoyer les premières clés du clip. Cette correction évite d'associer à tort des clés éloignées à l'instant étudié.

Le rapport antérieur a été produit avant cette correction. Les fenêtres ciblées de ce rapport ne doivent donc pas être utilisées pour conclure sur les articulations dont les clés ne se trouvaient pas dans l'intervalle demandé. Une nouvelle exécution est nécessaire pour valider les fenêtres corrigées.

## Couverture des pistes observées dans le GLB original

- **Mobilité des épaules** : les pistes des bras et avant-bras comportent 181 clés chacune. Les pistes des clavicules ne comportent que deux clés, ce qui indique qu'elles ne sont pas animées de manière significative dans ce clip. Le mouvement repose donc principalement sur les bras et avant-bras ; la contribution de la ceinture scapulaire n'est pas représentée par ces pistes.
- **Squat** : les pistes des cuisses et des mollets sont présentes et échantillonnées sur le clip. Les angles ciblés doivent être relus après correction de l'outil de fenêtre temporelle ; aucune conclusion n'est tirée de l'ancien résultat de fenêtre.
- **Pompes** : les pistes des bras, avant-bras et mains sont présentes. Le bassin et un segment de la colonne ont des pistes à deux clés, tandis que d'autres segments du tronc sont animés. Il faut vérifier visuellement la stabilité du tronc et la profondeur du mouvement avant toute retouche.
- **Clavicule/omoplate** : l'absence de piste clavicule animée n'autorise pas à inventer une trajectoire d'omoplate. Une correction éventuelle devra être cohérente avec l'armature disponible, préserver la trajectoire du geste et être examinée visuellement.

## Prochaine validation nécessaire

1. Relancer le diagnostic avec le laboratoire corrigé et vérifier que chaque fenêtre demandée contient effectivement des clés dans son intervalle.
2. Produire le résumé des intervalles de contact des pieds ; le workflow doit exécuter explicitement le script de résumé après l'analyse géométrique brute.
3. Revoir la mobilité des épaules en priorité, puis les transitions des jumping jacks et les changements d'appui des fentes.
4. Garder les huit clips originaux comme référence. Aucun changement de mouvement n'est approuvé par ce rapport.

## Limites

Les nombres de clés décrivent la structure des pistes, pas la qualité biomécanique du mouvement. Les mesures géométriques ne démontrent pas le transfert de charge. Aucune validation professionnelle ou certification sportive n'est revendiquée.
