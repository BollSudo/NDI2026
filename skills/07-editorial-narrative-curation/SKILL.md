# 07 — Narration éditoriale & contenu scientifique

## Objectif
Rédiger les 12 fiches de `src/data/exhibits.js` : **exactes scientifiquement**, **accessibles** à un public non spécialiste, **inspirantes** sans emphase creuse, et cohérentes avec la trame 2026 → 2046.

## Quand l'utiliser
Phase 1 (donnée initiale posée tôt pour permettre le reste) et Phase 4 (polissage éditorial).

## Règles non négociables
- **Français** pour tout texte lisible par le visiteur.
- **Pas de superlatifs vides** ("incroyable", "magnifique") sans objet ; nommer **ce qui est fait**.
- **Attribuer** les découvertes avec prudence : préférer "Copernic, Kepler, Galilée" à "Galilée a inventé l'astronomie moderne".
- Chaque salle = **une idée centrale** + **un impact mesurable** + **un fait marquant**.
- Dates : forme `~ -400 000 ans` (préhistoire), `~ -2600 av. J.-C.`, `Ve siècle av. J.-C.`, `1913`, etc.
- La salle 6 (poudre à canon) **nomme l'ambiguïté** : chimie / propulsion **et** destruction.
- La salle 11 **ne promet pas** l'avenir : elle propose des **chemins** (sobriété, IA éthique, collectifs).

## Schéma d'un exhibit
```js
{
  id: 'fire',
  index: 1,
  title: 'La Maîtrise du Feu',
  period: '~ -400 000 ans',
  color: '#ff8a3b',
  cameraAnchor: { x: 0, y: 1.6, z: 18 - 4 },
  room: {
    hook: 'La première énergie domestiquée.',   // 1 phrase d'accroche
    body: 'Cuire, se chauffer, éloigner les prédateurs, se réunir le soir : ' +
          'le feu bouleverse l\'alimentation, la vie sociale et ouvre la voie ' +
          'aux premières expériences chimiques humaines.',
    impact: 'Expansion démographique, naissance des rites, premières métallurgies plus tard.',
    fact: 'Les traces de foyers maîtrisés remontent à ~ 400 000 ans en Israël (Qesem) et en Afrique du Sud (Wonderwerk).',
  },
}
```

## Longueurs cibles
- `hook` : ≤ 80 caractères.
- `body` : 220 – 320 caractères (2–3 phrases).
- `impact` : ≤ 140 caractères.
- `fact` : ≤ 180 caractères.

## Ton par époque
- Préhistoire & Antiquité : sobre, incarné ("se réunir le soir").
- Renaissance → XIXe : faire émerger la **méthode** (observation, mesure, expérimentation).
- XXe : évoquer la **rupture conceptuelle** (quantique, relativité) sans jargon obscur.
- 2006–2046 : **optimisme lucide**, nommer les obstacles réels.

## Références
- [`references/exhibits-schema.md`](./references/exhibits-schema.md)
- [`references/historical-accuracy-guide.md`](./references/historical-accuracy-guide.md)
