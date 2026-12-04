/**
 * Index des défis secondaires.
 *
 * Note (iteration v5) : Lumen la flamme est **définitivement retirée** du
 * menu actif. Le pingouin Cosmo est l'unique mascotte officielle du musée.
 * Le fichier `src/challenges/mascotte/` reste sur disque pour mémoire
 * historique mais n'est plus bootstrappé.
 *
 * Note (iteration v18) : le défi « curl-moi ça » a été retiré intégralement
 * (code sidecar, service Docker, images, entrées menu, docs).
 */

import { init as initPingouin } from './pingouin/index.js';

export const challengeFactories = [
  { id: 'pingouin', factory: initPingouin },
];
