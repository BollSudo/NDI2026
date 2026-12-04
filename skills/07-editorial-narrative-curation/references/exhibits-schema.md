# exhibits-schema.md

## Type complet (TS-like, pour documentation)
```ts
type Exhibit = {
  id: string;                 // 'intro' | 'fire' | 'pyramids' | 'democracy' | ...
  index: number;              // 0..11, utilisé par TimelineUI et CameraRig
  title: string;              // Titre français
  period: string;             // Période affichée
  color: string;              // Hex, teinte d'ambiance de la salle
  cameraAnchor: { x: number; y: number; z: number };  // Point de la spline

  room: {
    hook: string;             // Accroche ≤ 80c
    body: string;             // Texte principal 220–320c
    impact: string;           // Impact ≤ 140c
    fact: string;             // Anecdote / fait marquant ≤ 180c
  };

  interactive?: {
    kind: 'future-wall' | 'inspect-hotspots' | null;
    label?: string;           // Texte du bouton si interactif
  };
};

export const exhibits: Exhibit[] = [ /* 12 entrées, index 0 à 11 */ ];
```

## Invariants
- `exhibits.length === 12`.
- `exhibits[i].index === i` pour tout `i`.
- `cameraAnchor.z` croît strictement avec `index` (parcours monotone).
- Chaque `color` est un hex valide 6 caractères.
- `fact` ne contient **aucune URL** (les sources vont dans `CREDITS.md`).
