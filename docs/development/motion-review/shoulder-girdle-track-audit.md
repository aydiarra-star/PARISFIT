# Shoulder-girdle track coverage audit

Date: 2026-11-29  
Source: original `assets/coach/coach.glb`; isolated read-only diagnostic run.  
Scope: `mobiliteepaules` only. This is a technical rig/track audit, not a biomechanical or professional exercise validation.

## Verified rig hierarchy

`Bip01_Spine → Bip01_Spine1 → Bip01_Spine2 → (Bip01_L_Clavicle → Bip01_L_UpperArm → Bip01_L_Forearm)`  
`Bip01_Spine2 → (Bip01_R_Clavicle → Bip01_R_UpperArm → Bip01_R_Forearm)`

No separate scapula/shoulder bone appears in the filtered shoulder-girdle hierarchy.

## Track coverage

| Track | Keyframes | Time range | Finding |
|---|---:|---:|---|
| Spine | 2 | 0–6 s | Constant endpoint values |
| Spine1 | 2 | 0–6 s | Constant endpoint values |
| Spine2 | 2 | 0–6 s | Constant endpoint values |
| Left clavicle | 2 | 0–6 s | Identical quaternion at both endpoints |
| Right clavicle | 2 | 0–6 s | Identical quaternion at both endpoints |
| Left/right upper arms | 181 each | 0–6 s | Animated at 30 Hz |
| Left/right forearms | 181 each | 0–6 s | Animated at 30 Hz |

The clavicle windows requested around 1.5 s contain no keys; the nearest keys are the endpoints at 0 and 6 s, and their quaternions are identical. The central spine tracks are likewise constant. The current shoulder exercise therefore moves primarily through the upper-arm and forearm tracks, without animated clavicle/spine contribution.

## Decision

- Do not change the original clip.
- Do not synthesize clavicle or spine motion by guessing an anatomical axis or percentage of arm rotation. The current rig has no dedicated scapula track, and a plausible-looking additive rotation is not proof of correct shoulder mechanics.
- Preserve the existing arm path and exercise identity.
- Continue with a high-frame-rate visual inspection of the original jumping-jack arm transition around 0.8–1.2 s, where the previous diagnostic identified a faster forearm/upper-arm change. Any timing candidate must preserve the pose path and be compared against the original before adoption.

## Validation boundary

Automated track counts, quaternion samples and rendered frames can identify technical risks. They cannot establish shoulder safety, correct scapulohumeral rhythm, or professional exercise correctness. No animation has been modified or promoted by this audit.


## Revue visuelle du cycle complet à 60 i/s

Artefact de capture : run `46213023866`, commit `7aebe8528f58a4602b6612b53e33dbdf7f09e1c7`, fenêtre `mobiliteepaules` de 0 à 6 s, 361 images horodatées, trois vues synchronisées.

- À 0 s, le personnage est dans la pose de départ, bras fléchis.
- Vers 1,5 s, les avant-bras s'ouvrent et les bras atteignent une position latérale plus étendue.
- Vers 3 s, les coudes sont de nouveau nettement fléchis.
- Vers 4,5 s, les bras redescendent.
- À 6 s, la pose rejoint la pose de départ.

Dans les images examinées, aucune déformation flagrante du maillage n'est visible. La séquence est symétrique à l'écran, mais les vues ne permettent pas d'attester la qualité de l'articulation gléno-humérale ou du rythme scapulo-huméral. Les clavicules et le tronc restent statiques selon l'audit des pistes ; cela limite la contribution du haut du dos et de la ceinture scapulaire dans ce clip.

**Point non résolu :** la consigne exacte que ce clip doit illustrer n'est pas suffisamment documentée pour décider s'il s'agit d'une mobilisation des épaules fidèle à l'intention produit ou d'une autre variante de mouvement des bras. Ne pas renommer l'exercice et ne pas changer sa trajectoire sans référence de consigne et démonstration validée. La prochaine étape utile est de comparer ce cycle à une référence vidéo/pose approuvée par un professionnel, puis seulement de décider si le rig actuel peut la représenter sans déformation.
