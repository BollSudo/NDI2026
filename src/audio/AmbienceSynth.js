/**
 * AmbienceSynth — Ambiance Web Audio API procédurale.
 *
 * - Off par défaut (créé au premier clic utilisateur sur le bouton audio).
 * - Volume master plafonné à ~ -18 dBFS (gain 0.14).
 * - Fondu doux (1.5s) entre presets au changement de salle.
 * - Respecte prefers-reduced-motion : LFOs ralentis, pulses espacés.
 *
 * Voir skills/08-procedural-web-audio/SKILL.md
 */

import { presetByExhibitId } from './presets.js';

const MASTER_GAIN = 0.14;
const FADE_IN = 1.5;
const FADE_OUT = 1.5;
const FADE_STOP = 0.4;

export function createAmbienceSynth({ store, exhibits }) {
  let ctx = null;
  let masterGain = null;
  let current = null;        // { preset, gainNode, cleanup }
  let currentPresetId = null;

  async function ensureContext() {
    if (ctx) {
      if (ctx.state === 'suspended') await ctx.resume();
      return;
    }
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) {
      console.warn('Web Audio API indisponible.');
      return;
    }
    ctx = new Ctor();
    masterGain = ctx.createGain();
    masterGain.gain.value = MASTER_GAIN;
    masterGain.connect(ctx.destination);
  }

  function fadeIn(node, start) {
    const now = ctx.currentTime;
    node.gain.cancelScheduledValues(now);
    node.gain.setValueAtTime(start, now);
    node.gain.linearRampToValueAtTime(1, now + FADE_IN);
  }

  function fadeOutAndStop(entry, { duration = FADE_OUT } = {}) {
    if (!entry || !ctx) return;
    const now = ctx.currentTime;
    entry.gainNode.gain.cancelScheduledValues(now);
    entry.gainNode.gain.setValueAtTime(entry.gainNode.gain.value, now);
    entry.gainNode.gain.linearRampToValueAtTime(0.0001, now + duration);
    const t = setTimeout(() => {
      entry.cleanup?.();
      try { entry.gainNode.disconnect(); } catch { /* noop */ }
    }, duration * 1000 + 50);
    entry._stopTimer = t;
  }

  async function playForExhibit(exhibitId) {
    const preset = presetByExhibitId[exhibitId];
    if (!preset) return;
    if (!ctx) await ensureContext();
    if (!ctx) return;

    if (current && currentPresetId === preset.id) return;

    const previous = current;
    const reducedMotion = store.get('prefersReducedMotion');
    const next = preset.build(ctx, masterGain, { reducedMotion });
    fadeIn(next.gainNode, 0);
    current = next;
    currentPresetId = preset.id;

    if (previous) fadeOutAndStop(previous);
  }

  function stopAll({ fast = false } = {}) {
    if (!current) return;
    fadeOutAndStop(current, { duration: fast ? FADE_STOP : FADE_OUT });
    current = null;
    currentPresetId = null;
  }

  function currentExhibitId() {
    const i = store.get('activeRoomIndex');
    return exhibits[i]?.id ?? null;
  }

  // --- Branchements store ---

  store.subscribe('isAudioOn', async (isOn) => {
    if (isOn) {
      await ensureContext();
      const id = currentExhibitId();
      if (id) playForExhibit(id);
    } else {
      stopAll({ fast: true });
    }
  });

  store.subscribe('activeRoomIndex', () => {
    if (!store.get('isAudioOn')) return;
    const id = currentExhibitId();
    if (id) playForExhibit(id);
  });

  store.subscribe('isReadingMode', (isReading) => {
    if (isReading) stopAll({ fast: true });
  });

  function dispose() {
    stopAll({ fast: true });
    if (ctx) {
      try { ctx.close(); } catch { /* noop */ }
      ctx = null;
    }
    masterGain = null;
  }

  return { dispose };
}
