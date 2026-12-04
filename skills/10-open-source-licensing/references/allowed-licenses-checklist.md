# allowed-licenses-checklist.md

## Commande d'audit rapide
```bash
# Installer dans un bac à sable (dev)
npm ls --all --parseable 2>/dev/null | while read p; do
  pkg="$p/package.json"
  [ -f "$pkg" ] && node -e "
    const p = require('$pkg');
    console.log(p.name + '@' + p.version + ' — ' + (p.license || 'UNKNOWN'));
  "
done | sort -u > /tmp/licenses.txt
```
Scanner `/tmp/licenses.txt` à la recherche de `GPL`, `AGPL`, `LGPL`, `CC-BY-NC`, `UNKNOWN`.

## Checklist par livrable

### Code
- [ ] `three` : MIT ✅
- [ ] `vite` : MIT ✅
- [ ] Toutes les dépendances transitives : licence acceptée ou justifiée (généralement MIT / Apache / ISC).

### Assets
- [ ] Chaque fichier dans `public/assets/` : licence documentée dans `CREDITS.md`.
- [ ] Polices : préférer Inter, IBM Plex, Fira. **Pas** de polices Google Fonts chargées à distance (CDN interdit).
- [ ] Icônes : si présentes, SVG inline, de création propre OU bibliothèque CC0 (ex. Lucide = ISC).

### Contenu
- [ ] Textes : rédaction originale. Si inspiré de Wikipédia : citer (CC-BY-SA).
- [ ] Aucun extrait de texte protégé (livres, articles de presse).

### Infrastructure
- [ ] Images Docker base : `node:20-alpine` (MIT + licences variées des composants), `httpd:2.4-alpine` (Apache-2.0).
- [ ] Traefik n'est pas livré avec le projet : géré côté VPS.

## Cas limite : CC-BY-SA
Utilisable pour **du texte éditorial** (ex. résumé inspiré de Wikipédia). Attribuer clairement : "D'après l'article Wikipédia *Pyramides de Gizeh*, CC-BY-SA 4.0". **Ne pas** utiliser pour du code.
