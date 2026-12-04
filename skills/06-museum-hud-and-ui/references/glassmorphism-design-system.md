# glassmorphism-design-system.md

## Tokens (`src/styles/main.css`)
```css
:root {
  /* Couleurs */
  --color-bg: #060a14;
  --color-text: #f3f4f6;
  --color-text-muted: #c6cbd4;
  --color-accent: #9fc5ff;
  --color-accent-warm: #ffb84d;
  --color-border: rgba(255, 255, 255, 0.12);

  /* Surfaces */
  --glass-bg: rgba(10, 15, 25, 0.65);
  --glass-blur: 16px;
  --glass-border: 1px solid var(--color-border);

  /* Rayons */
  --radius-sm: 6px;
  --radius-md: 12px;
  --radius-lg: 20px;

  /* Typographie */
  --font-base: 'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
  --font-size-base: 16px;
  --line-height-base: 1.55;

  /* Transitions */
  --transition-base: 220ms cubic-bezier(0.4, 0, 0.2, 1);
}

@media (prefers-reduced-motion: reduce) {
  :root { --transition-base: 0ms; }
}
```

## Composant `glass`
```css
.glass {
  background: var(--glass-bg);
  backdrop-filter: blur(var(--glass-blur));
  -webkit-backdrop-filter: blur(var(--glass-blur));
  border: var(--glass-border);
  border-radius: var(--radius-md);
  color: var(--color-text);
}
```

## Typographie éditoriale
- Titres : poids 600, interlignage 1.2.
- Corps : poids 400, interlignage 1.55, max 68 caractères par ligne (`max-width: 36ch`).
- Hiérarchie claire : `h1` (titre salle) > `h2` (section) > `p.period` (italique, muted).

## Focus visible
```css
:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
  border-radius: var(--radius-sm);
}
```

## Responsive
- Desktop (≥ 1200px) : panneau latéral (`max-width: 420px`), frise en bas.
- Laptop (≥ 768px) : panneau empiété sur la 3D, frise réduite.
- Mobile (< 768px) : panneau full-width en bas, frise en haut (horizontale, scroll snap).
