/**
 * LoadingOrchestrator — attend la complétion de plusieurs "steps" avant
 * de déclarer la scène prête. Pattern Suspense-like en Vanilla JS.
 *
 * Usage :
 *   const loader = createLoadingOrchestrator();
 *   const step = loader.track('exhibits');  // réserve un slot
 *   // … construction …
 *   step.done();                             // marque terminé
 *   await loader.ready();                    // attend la complétion totale
 */

export function createLoadingOrchestrator() {
  const steps = new Map();   // label → { done, weight }
  const listeners = new Set();
  let totalWeight = 0;
  let doneWeight = 0;

  function emit() {
    const ratio = totalWeight === 0 ? 1 : Math.min(1, doneWeight / totalWeight);
    listeners.forEach((fn) => fn(ratio, [...steps.keys()]));
  }

  function track(label, weight = 1) {
    if (steps.has(label)) return steps.get(label).handle;
    totalWeight += weight;
    const entry = { done: false, weight, handle: null };
    const handle = {
      label,
      done() {
        if (entry.done) return;
        entry.done = true;
        doneWeight += weight;
        emit();
      },
    };
    entry.handle = handle;
    steps.set(label, entry);
    emit();
    return handle;
  }

  function onProgress(fn) {
    listeners.add(fn);
    emit();
    return () => listeners.delete(fn);
  }

  function ready() {
    return new Promise((resolve) => {
      const check = () => {
        if (doneWeight >= totalWeight) resolve();
      };
      if (doneWeight >= totalWeight) {
        // Attendre au moins un rAF pour laisser un render frame se produire.
        requestAnimationFrame(() => resolve());
        return;
      }
      const unsub = onProgress(() => {
        if (doneWeight >= totalWeight) {
          unsub();
          requestAnimationFrame(() => resolve());
        }
      });
      check();
    });
  }

  function reset() {
    steps.clear();
    listeners.clear();
    totalWeight = 0;
    doneWeight = 0;
  }

  return { track, onProgress, ready, reset };
}
