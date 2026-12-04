# synth-presets.md

## Pad doux (intro, Horizon 2046)
```js
export const padPreset = {
  build(ctx, out) {
    const gainNode = ctx.createGain();
    gainNode.gain.value = 0;
    gainNode.connect(out);

    const notes = [220, 277.18, 329.63];   // A3, C#4, E4
    const oscs = notes.map((f) => {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = f;
      const g = ctx.createGain();
      g.gain.value = 0.3;
      o.connect(g).connect(gainNode);
      o.start();
      return o;
    });

    // LFO doux sur le premier oscillateur
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.15;
    lfoGain.gain.value = 1.5;
    lfo.connect(lfoGain).connect(oscs[0].frequency);
    lfo.start();

    return {
      gainNode,
      cleanup() { oscs.forEach((o) => o.stop()); lfo.stop(); },
    };
  },
};
```

## Drone spatial (Cosmos, Relativité)
Basse sinusoïdale 55 Hz + partiel à 110 Hz filtré passe-bas 200 Hz. Volume –24 dBFS.

## Bruit de feu (salle 1)
```js
function noiseBuffer(ctx, seconds = 2) {
  const b = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
  const data = b.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return b;
}
```
Passer dans un `BiquadFilter` bandpass centré 400 Hz, Q = 2, modulé par un LFO 0.5 Hz pour l'effet crépitement.

## Impulsions digitales (Turing, Internet)
Court `OscillatorNode` square 1200 Hz sur 30 ms + fade 10 ms, déclenché avec jitter 150–350 ms, pan panoramique entre –0.3 et +0.3.

## Règle commune
Toujours exposer un `cleanup()` qui stoppe oscillateurs et LFOs. Garder une **référence** (`currentLayer`) pour pouvoir débrancher proprement.
