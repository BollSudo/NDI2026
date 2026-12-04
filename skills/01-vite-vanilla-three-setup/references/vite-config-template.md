# vite-config-template.md

## `package.json` (extrait)
```json
{
  "name": "musee-humanite",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview --host --port 4173"
  },
  "dependencies": {
    "three": "^0.160.0"
  },
  "devDependencies": {
    "vite": "^5.0.0"
  }
}
```

## `vite.config.js`
```js
import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  build: {
    target: 'es2022',
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      output: {
        manualChunks: (id) => {
          if (id.includes('node_modules/three')) return 'three';
        },
      },
    },
  },
  server: {
    host: '0.0.0.0',
    port: 5173,
  },
});
```

## Points d'attention
- `base: './'` → les chemins générés dans `dist/index.html` sont relatifs, compatibles avec Apache httpd sans URL rewriting.
- `manualChunks` isole Three.js dans son propre chunk (cache long terme + chargement parallèle).
- `target: 'es2022'` : autorise top-level await et champs de classe modernes, supporté par Chrome 94+, Firefox 93+, Safari 16.4+.
