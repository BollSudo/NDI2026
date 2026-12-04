# procedural-textures.md

## Recette générique
```js
export function createNoiseTexture(size = 256, palette = ['#1a1a1a', '#3c3c3c']) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');

  const img = ctx.createImageData(size, size);
  for (let i = 0; i < size * size; i++) {
    const n = Math.random();
    const [r, g, b] = pickColor(palette, n);
    img.data[i * 4 + 0] = r;
    img.data[i * 4 + 1] = g;
    img.data[i * 4 + 2] = b;
    img.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  return texture;
}
```

## Recettes projet

### Calcaire des pyramides (`#2`)
Mélange beige / sable + léger bruit horizontal (fissures).
```js
const palette = ['#c9a874', '#b8945c', '#e0c898'];
```

### Marbre des colonnes (`#3`)
Fond crème + veines sombres tracées en `quadraticCurveTo`.

### Ruban de Turing (`#9`)
Grille noire + symboles `0`/`1` placés toutes les `size / cases` px. **Mise à jour live** possible : conserver la ref au `CanvasTexture`, redessiner le canvas puis `texture.needsUpdate = true`.

### Pierre du feu (`#1`)
Bruit sombre + quelques taches d'orange émissif (émis par `MeshStandardMaterial.emissiveMap`).

## Performance
- Préférer `size = 256` (ou 512 pour les plus proches). Éviter 2048+ : coût mémoire sans gain visuel sur un objet lointain.
- `texture.generateMipmaps = false` + `minFilter = THREE.LinearFilter` si la texture n'est pas vue à distance.
- Toujours `.dispose()` les textures canvas dans le `dispose()` de l'exhibit.
