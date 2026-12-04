/**
 * RecapExhibit — Scène récapitulative qui regroupe plusieurs sous-œuvres
 * (existantes) à échelle réduite, alignées comme un "triptyque" sur le socle.
 * Permet de condenser une ère complète en une seule salle.
 *
 * Usage :
 *   createRecapExhibit({ reducedMotion, components: ['fire', 'pyramids', 'democracy'] })
 */

import * as THREE from 'three';
import { createFireExhibit } from './FireExhibit.js';
import { createPyramidExhibit } from './PyramidExhibit.js';
import { createDemocracyExhibit } from './DemocracyExhibit.js';
import { createGalileoExhibit } from './GalileoExhibit.js';
import { createDaVinciExhibit } from './DaVinciExhibit.js';
import { createGunpowderExhibit } from './GunpowderExhibit.js';
import { createBohrAtomExhibit } from './BohrAtomExhibit.js';
import { createRelativityExhibit } from './RelativityExhibit.js';
import { createTuringExhibit } from './TuringExhibit.js';
import { createInternetMedExhibit } from './InternetMedExhibit.js';

const SUB_FACTORIES = {
  fire: createFireExhibit,
  pyramids: createPyramidExhibit,
  democracy: createDemocracyExhibit,
  cosmos: createGalileoExhibit,
  davinci: createDaVinciExhibit,
  gunpowder: createGunpowderExhibit,
  bohr: createBohrAtomExhibit,
  einstein: createRelativityExhibit,
  turing: createTuringExhibit,
  'internet-med': createInternetMedExhibit,
};

const SCALE = 0.55;    // réduire pour tenir 3 côte à côte
const SPACING_X = 2.4;

export function createRecapExhibit({ reducedMotion = false, store, components = [] } = {}) {
  const group = new THREE.Group();
  const subs = [];

  const n = components.length;
  const start = -(n - 1) * SPACING_X * 0.5;
  for (let i = 0; i < n; i++) {
    const factory = SUB_FACTORIES[components[i]];
    if (!factory) continue;
    const sub = factory({ reducedMotion, store });
    sub.group.scale.setScalar(SCALE);
    sub.group.position.set(start + i * SPACING_X, 0, 0);
    group.add(sub.group);
    subs.push(sub);
  }

  function update(t, dt, isActive) {
    for (const s of subs) s.update(t, dt, isActive);
  }

  function dispose() {
    subs.forEach((s) => s.dispose());
    group.clear();
  }

  return { group, update, dispose };
}
