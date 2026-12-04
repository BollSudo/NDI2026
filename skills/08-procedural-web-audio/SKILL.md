# 08 — Ambiance sonore procédurale

## Objectif
Générer une ambiance sonore **procédurale** via Web Audio API, **sans fichier audio**, qui s'adapte à l'ère de la salle active.

## Quand l'utiliser
Phase 5. Fichier : `src/audio/AmbienceSynth.js`.

## Règles non négociables
- **Off par défaut.** L'`AudioContext` est **créé au premier clic utilisateur** sur le bouton audio (politique de lecture automatique des navigateurs).
- Volume master plafonné à **–18 dBFS** (`gain ≈ 0.14`) — jamais plus.
- **Fondu doux** au changement de salle : `GainNode.gain.setTargetAtTime` sur 1.5s.
- Aucun oscillateur qui tourne quand l'audio est off : les supprimer, pas juste muter.
- Respecter `prefers-reduced-motion` : désactiver automatiquement les modulations rapides (LFO > 2 Hz), garder la nappe de base.

## Structure
```js
export function createAmbienceSynth({ store }) {
  let ctx = null;
  let masterGain = null;
  let current = null;   // { gainNode, cleanup } de la nappe en cours

  async function ensureContext() {
    if (ctx) return;
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    masterGain = ctx.createGain();
    masterGain.gain.value = 0.14;
    masterGain.connect(ctx.destination);
  }

  async function playLayer(preset) {
    await ensureContext();
    const next = preset.build(ctx, masterGain);
    fadeIn(next.gainNode, ctx.currentTime, 1.5);
    if (current) fadeOutAndStop(current, ctx.currentTime, 1.5);
    current = next;
  }

  function stop() {
    if (current) fadeOutAndStop(current, ctx.currentTime, 0.4);
    current = null;
  }

  return { playLayer, stop, dispose() { ctx?.close(); } };
}
```

## Mapping salle → preset
- Intro / Horizon : nappe de pads (sinus + triangle superposés) + "pollen" (sine courts aléatoires).
- Feu : bruit rose filtré passe-bande qui oscille.
- Cosmos / Relativité : drone profond (basse sinusoïdale + harmonique subtile).
- Turing / Internet : impulsions numériques (clicks gates).

## Checklist
- [ ] Premier clic utilisateur déclenche `ctx.resume()`.
- [ ] Un seul `GainNode` master.
- [ ] Changement de salle = fade 1.5s, pas de coupure sèche.
- [ ] Bouton Mute = fade out 0.4s + arrêt des oscillateurs.
- [ ] Icône du bouton reflète l'état (`aria-pressed`).

## Références
- [`references/synth-presets.md`](./references/synth-presets.md)
