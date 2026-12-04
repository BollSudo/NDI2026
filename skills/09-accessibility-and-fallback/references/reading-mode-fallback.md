# reading-mode-fallback.md

## Rôle
Offrir un **parcours éditorial 100 % HTML** du musée, consultable :
- quand l'utilisateur active le bouton "Mode Lecture".
- automatiquement si `detectWebGL() === false`.

## Rendu
Généré à partir du **même tableau `exhibits`** utilisé par la 3D. Un seul `<section>` par salle :
```html
<section id="reading-mode" role="region" aria-label="Mode lecture" hidden>
  <header>
    <h1>Musée des Réussites de l'Humanité</h1>
    <p>Parcours accessible sans WebGL.</p>
  </header>
  <nav aria-label="Sommaire">
    <ol>
      <li><a href="#room-0">Intro — Mémoire de 2046</a></li>
      <!-- … -->
    </ol>
  </nav>
  <article id="room-0">
    <h2>Intro — Mémoire de 2046</h2>
    <p class="period">Vestibule temporel</p>
    <p>…body…</p>
    <p class="impact"><strong>Impact :</strong> …</p>
    <p class="fact"><strong>Fait marquant :</strong> …</p>
  </article>
  <!-- 11 autres articles -->
</section>
```

## Activation
```js
function toggleReading(isOn) {
  document.getElementById('hud').hidden = isOn;
  document.getElementById('app-canvas').hidden = isOn;
  document.getElementById('reading-mode').hidden = !isOn;
  if (isOn) {
    sceneManager.stop();
    document.getElementById('reading-mode').focus?.();
  } else {
    sceneManager.start();
  }
}
```

## Styles
`accessibility.css` contient tout le style du mode lecture : typographie éditoriale lisible sur fond clair (`--color-bg-reading: #f8f9fb`, `--color-text-reading: #0a0f1a`), max-width 70ch, contraste élevé.

## Impression
Ajouter `@media print` pour supprimer le HUD et rendre le mode lecture imprimable (le jury peut emporter une version papier).
