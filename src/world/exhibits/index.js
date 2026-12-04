/**
 * Index des œuvres — map id → factory (18 salles après iteration v10).
 */
import { createIntroPortal } from './IntroPortal.js';
import { createRecapExhibit } from './RecapExhibit.js';
import { createAiGenerativeExhibit } from './AiGenerativeExhibit.js';
import { createQuantumComputingExhibit } from './QuantumComputingExhibit.js';
import { createBiotechExhibit } from './BiotechExhibit.js';
import { createConnectSpaceExhibit } from './ConnectSpaceExhibit.js';
import { createAirMobilityExhibit } from './AirMobilityExhibit.js';
import { createCleanEnergyExhibit } from './CleanEnergyExhibit.js';
import { createSpaceInfraExhibit } from './SpaceInfraExhibit.js';
import { createRegenCitiesExhibit } from './RegenCitiesExhibit.js';
import { createDualityFinaleExhibit } from './DualityFinaleExhibit.js';

// Iteration v10 : nouvelles innovations
import { createApolloMoonExhibit } from './ApolloMoonExhibit.js';
import { createFirstMarsExhibit } from './FirstMarsExhibit.js';
import { createQuantumTeleportExhibit } from './QuantumTeleportExhibit.js';
import { createIntergalacticVoyageExhibit } from './IntergalacticVoyageExhibit.js';

export const exhibitFactories = {
  intro: createIntroPortal,

  // Récapitulatifs condensés (pré-2006).
  'recap-origines': (opts) =>
    createRecapExhibit({ ...opts, components: ['fire', 'pyramids', 'democracy'] }),
  'recap-sciences': (opts) =>
    createRecapExhibit({ ...opts, components: ['cosmos', 'davinci'] }),
  'recap-matiere': (opts) =>
    createRecapExhibit({ ...opts, components: ['gunpowder', 'bohr', 'einstein'] }),
  'recap-numerique': (opts) =>
    createRecapExhibit({ ...opts, components: ['turing', 'internet-med'] }),

  // Reach for the Moon (v10, indexé en historique)
  'apollo-moon': createApolloMoonExhibit,

  // Zoom 2006 → 2026.
  'ai-generative': createAiGenerativeExhibit,
  'quantum-computing': createQuantumComputingExhibit,
  biotech: createBiotechExhibit,
  'connect-space': createConnectSpaceExhibit,

  // Prospective 2026 → 2046.
  'air-mobility': createAirMobilityExhibit,
  'clean-energy': createCleanEnergyExhibit,
  'space-infra': createSpaceInfraExhibit,

  // Nouvelles innovations prospectives (v10).
  'first-mars': createFirstMarsExhibit,
  'quantum-teleport': createQuantumTeleportExhibit,
  'intergalactic-voyage': createIntergalacticVoyageExhibit,

  'regen-cities': createRegenCitiesExhibit,

  // Finale.
  'duality-finale': createDualityFinaleExhibit,
};
