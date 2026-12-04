# lighting-moods.md — Palettes lumineuses par salle

Format : couleur ambiante · couleur de la key light · intensité (ambient / key / rim).

| #  | Salle                 | Ambiante  | Key light | Rim       | Intensités (A/K/R) | Fog  |
| -- | --------------------- | --------- | --------- | --------- | ------------------ | ---- |
| 0  | Intro — Mémoire 2046  | `#1b1b3a` | `#9fc5ff` | `#f0dfff` | 0.25 / 1.2 / 0.6   | dense |
| 1  | Feu                   | `#2a0f06` | `#ff8a3b` | `#ffcf6b` | 0.15 / 1.6 / 0.4   | moyen |
| 2  | Pyramides             | `#1e1a12` | `#f6c66b` | `#ffe3a3` | 0.2 / 1.3 / 0.5    | sable |
| 3  | Démocratie            | `#121820` | `#f5e8c7` | `#dbe4ee` | 0.3 / 1.1 / 0.4    | léger |
| 4  | Cosmos (Galilée)      | `#060a1a` | `#fff3c0` | `#5ea0ff` | 0.1 / 1.4 / 0.7    | nul   |
| 5  | De Vinci              | `#1a140a` | `#f6d28a` | `#ffe2b0` | 0.25 / 1.2 / 0.5   | léger |
| 6  | Poudre à canon        | `#1a0a0a` | `#ffb04d` | `#ffd066` | 0.15 / 1.5 / 0.5   | moyen |
| 7  | Atome (Bohr)          | `#070b1a` | `#7ed8ff` | `#c89bff` | 0.2 / 1.3 / 0.6    | nul   |
| 8  | Relativité            | `#030514` | `#b0d8ff` | `#ff8fd1` | 0.1 / 1.4 / 0.7    | subtil|
| 9  | Turing                | `#0a1512` | `#7affbf` | `#8ad4ff` | 0.2 / 1.3 / 0.6    | léger |
| 10 | Internet & Médecine   | `#061018` | `#7ec8ff` | `#b2f5a7` | 0.25 / 1.2 / 0.6   | léger |
| 11 | Horizon 2046          | `#0a1a14` | `#b7f4a3` | `#ffe08c` | 0.3 / 1.0 / 0.7    | brume dorée |

## Patterns
- **Feu / Poudre** : ajouter une variation sinusoïdale de l'intensité (`sin(t * 6) * 0.1 + 1.0`) pour le crépitement.
- **Cosmos / Relativité** : fog quasi-nul, ciel procédural (`CubeTexture` générée par shader) en fond.
- **Horizon 2046** : brume dorée **chaude** + particules de pollen procédurales montant lentement.

## À ne pas faire
- Pas de `MeshBasicMaterial` pour les œuvres : il ignore les lumières → tout devient plat.
- Pas de `HemisphereLight` à forte intensité : ça écrase la mise en scène.
- Pas de `pointLight.castShadow = true` partout : plafonner à ≤ 2 shadow casters pour tenir le 60 FPS.
