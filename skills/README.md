# Skills — Musée 3D NDI 2026

Modules atomiques de savoir-faire pour l'agent IA. Chaque skill est **autoportant** :

```
skills/NN-nom-du-skill/
├── SKILL.md       # Objectif, règles, checklist, interfaces
└── references/    # Détails techniques, recettes, patterns
```

## Routage

Voir [`../AGENTS.md` §3](../AGENTS.md#3-registre-et-routage-des-skills) pour la
table qui associe chaque phase du projet aux skills à charger.

## Installation (optionnel)

`./install.sh` copie les skills vers `.claude/skills/` (et autres agents IA
compatibles) si vous en utilisez un localement.

## Index

| #  | Skill                                                                                   | Phase    |
| -- | --------------------------------------------------------------------------------------- | -------- |
| 01 | [`01-vite-vanilla-three-setup`](./01-vite-vanilla-three-setup/SKILL.md)                  | 1        |
| 02 | [`02-museum-3d-architecture`](./02-museum-3d-architecture/SKILL.md)                      | 2        |
| 03 | [`03-procedural-exhibits-modeling`](./03-procedural-exhibits-modeling/SKILL.md)          | 3        |
| 04 | [`04-camera-spline-navigation`](./04-camera-spline-navigation/SKILL.md)                  | 2 & 3    |
| 05 | [`05-glsl-shaders-vfx`](./05-glsl-shaders-vfx/SKILL.md)                                  | 4        |
| 06 | [`06-museum-hud-and-ui`](./06-museum-hud-and-ui/SKILL.md)                                | 4        |
| 07 | [`07-editorial-narrative-curation`](./07-editorial-narrative-curation/SKILL.md)          | 1 & 4    |
| 08 | [`08-procedural-web-audio`](./08-procedural-web-audio/SKILL.md)                          | 5        |
| 09 | [`09-accessibility-and-fallback`](./09-accessibility-and-fallback/SKILL.md)              | 4 & 5    |
| 10 | [`10-open-source-licensing`](./10-open-source-licensing/SKILL.md)                        | 1 & 6    |
| 11 | [`11-webgl-qa-and-performance`](./11-webgl-qa-and-performance/SKILL.md)                  | 6        |
