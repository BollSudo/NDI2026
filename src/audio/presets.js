/**
 * Presets procéduraux pour AmbienceSynth.
 * Chaque preset exporte `build(ctx, out, { reducedMotion })` qui renvoie
 * `{ gainNode, cleanup() }`. `cleanup` stoppe tous les oscillateurs/LFOs.
 */

function startChord(ctx, out, frequencies, { detune = 0, waveform = 'sine', partialGain = 0.22 } = {}) {
  const oscs = frequencies.map((f) => {
    const o = ctx.createOscillator();
    o.type = waveform;
    o.frequency.value = f;
    o.detune.value = detune;
    const g = ctx.createGain();
    g.gain.value = partialGain;
    o.connect(g).connect(out);
    o.start();
    return o;
  });
  return oscs;
}

function createNoiseBuffer(ctx, seconds = 3) {
  const buf = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return buf;
}

// --- Pad doux : intro & Horizon 2046 ---

export const padPreset = {
  id: 'pad',
  build(ctx, out, { reducedMotion = false } = {}) {
    const gainNode = ctx.createGain();
    gainNode.gain.value = 0;
    gainNode.connect(out);

    const oscs = startChord(ctx, gainNode, [220, 277.18, 329.63, 164.81]);

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.value = reducedMotion ? 0.05 : 0.15;
    lfoGain.gain.value = 1.5;
    lfo.connect(lfoGain).connect(oscs[0].frequency);
    lfo.start();

    return {
      gainNode,
      cleanup() {
        oscs.forEach((o) => { try { o.stop(); } catch { /* noop */ } });
        try { lfo.stop(); } catch { /* noop */ }
      },
    };
  },
};

// --- Drone spatial profond : Cosmos, Relativité ---

export const dronePreset = {
  id: 'drone',
  build(ctx, out) {
    const gainNode = ctx.createGain();
    gainNode.gain.value = 0;
    gainNode.connect(out);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 220;
    filter.Q.value = 0.8;
    filter.connect(gainNode);

    const oscs = startChord(ctx, filter, [55, 110, 82.4], { partialGain: 0.3 });

    return {
      gainNode,
      cleanup() {
        oscs.forEach((o) => { try { o.stop(); } catch { /* noop */ } });
      },
    };
  },
};

// --- Crépitement de feu : noise filtré passe-bande ---

export const firePreset = {
  id: 'fire',
  build(ctx, out, { reducedMotion = false } = {}) {
    const gainNode = ctx.createGain();
    gainNode.gain.value = 0;
    gainNode.connect(out);

    const buf = createNoiseBuffer(ctx, 3);
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    noise.loop = true;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 420;
    bp.Q.value = 2.5;

    const shape = ctx.createGain();
    shape.gain.value = 0.6;

    noise.connect(bp).connect(shape).connect(gainNode);
    noise.start();

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = reducedMotion ? 0.2 : 0.5;
    lfoGain.gain.value = 180;
    lfo.connect(lfoGain).connect(bp.frequency);
    lfo.start();

    return {
      gainNode,
      cleanup() {
        try { noise.stop(); } catch { /* noop */ }
        try { lfo.stop(); } catch { /* noop */ }
      },
    };
  },
};

// --- Nappe cuivrée : pyramides, démocratie, Vinci, poudre ---

export const warmPadPreset = {
  id: 'warm-pad',
  build(ctx, out, { reducedMotion = false } = {}) {
    const gainNode = ctx.createGain();
    gainNode.gain.value = 0;
    gainNode.connect(out);

    const oscs = startChord(ctx, gainNode, [196, 246.94, 293.66], {
      waveform: 'triangle',
      partialGain: 0.22,
    });

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = reducedMotion ? 0.05 : 0.18;
    lfoGain.gain.value = 1.2;
    lfo.connect(lfoGain).connect(oscs[1].frequency);
    lfo.start();

    return {
      gainNode,
      cleanup() {
        oscs.forEach((o) => { try { o.stop(); } catch { /* noop */ } });
        try { lfo.stop(); } catch { /* noop */ }
      },
    };
  },
};

// --- Impulsions digitales : Turing, Internet/Médecine ---

export const pulsePreset = {
  id: 'pulse',
  build(ctx, out, { reducedMotion = false } = {}) {
    const gainNode = ctx.createGain();
    gainNode.gain.value = 0;
    gainNode.connect(out);

    const bed = ctx.createOscillator();
    bed.type = 'sine';
    bed.frequency.value = 110;
    const bedGain = ctx.createGain();
    bedGain.gain.value = 0.12;
    bed.connect(bedGain).connect(gainNode);
    bed.start();

    let stopped = false;
    const timers = [];
    const nextPulse = () => {
      if (stopped) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      osc.type = 'square';
      osc.frequency.value = 900 + Math.random() * 600;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, now);
      g.gain.linearRampToValueAtTime(0.06, now + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
      osc.connect(g).connect(gainNode);
      osc.start(now);
      osc.stop(now + 0.1);
      const delay = reducedMotion ? 600 + Math.random() * 400 : 180 + Math.random() * 220;
      const id = setTimeout(nextPulse, delay);
      timers.push(id);
    };
    const id0 = setTimeout(nextPulse, 200);
    timers.push(id0);

    return {
      gainNode,
      cleanup() {
        stopped = true;
        timers.forEach((id) => clearTimeout(id));
        try { bed.stop(); } catch { /* noop */ }
      },
    };
  },
};

// --- Mapping id d'exhibit → preset ---

export const presetByExhibitId = {
  intro: padPreset,
  fire: firePreset,
  pyramids: warmPadPreset,
  democracy: warmPadPreset,
  cosmos: dronePreset,
  davinci: warmPadPreset,
  gunpowder: warmPadPreset,
  bohr: pulsePreset,
  einstein: dronePreset,
  turing: pulsePreset,
  'internet-med': pulsePreset,
  'horizon-2046': padPreset,
};
