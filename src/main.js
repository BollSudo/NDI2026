import * as THREE from 'three';

import './styles/main.css';
import './styles/hud.css';
import './styles/accessibility.css';
import './styles/future-wall.css';
import './styles/scrolling-wishes.css';
import './styles/challenges.css';
import './styles/loader.css';
import './styles/title-card.css';
import './styles/time-remote.css';
// penguin-button.css retiré en v10 (bouton supprimé au profit de la quête Cosmo)
import './styles/interaction-bubbles.css';
import './styles/transition-narrator.css';
import './styles/cosmo-quest.css';
import './styles/cursor-star-trail.css';
import './styles/onboarding-hint.css';
import './styles/help-button.css';
import './styles/cosmo-mascot.css';

import { createAppStore, persistWishes } from './core/StateStore.js';
import { createSceneManager, detectWebGL } from './core/SceneManager.js';
import { createCameraRig } from './core/CameraRig.js';
import { createInteractionManager } from './core/InteractionManager.js';
import { createGazeControls } from './core/GazeControls.js';
import { createLoadingOrchestrator } from './core/LoadingOrchestrator.js';
import { createMuseumGallery } from './world/MuseumGallery.js';
import { createEnvironmentFX } from './world/EnvironmentFX.js';
import { createStarField } from './world/StarField.js';
import { createCosmicScenery } from './world/CosmicScenery.js';
import { createExhibitLabels } from './world/InSceneLabels.js';
import { createPenguinMascot } from './world/PenguinMascot.js';
import { createIdeaLamp } from './world/IdeaLamp.js';
import { createTimeOrb } from './world/TimeOrb.js';
import { createWormhole } from './world/Wormhole.js';
import { exhibitFactories } from './world/exhibits/index.js';
import { exhibits } from './data/exhibits.js';
import { mountExhibitPanel } from './ui/ExhibitPanelUI.js';
import { mountTimeline } from './ui/TimelineUI.js';
import { mountReadingMode } from './ui/ReadingModeUI.js';
import { mountFutureWall } from './ui/FutureWallUI.js';
import { mountScrollingWishes } from './ui/ScrollingWishesUI.js';
import { mountChallengesMenu } from './ui/ChallengesMenuUI.js';
import { mountLoader } from './ui/LoaderUI.js';
import { mountA11yWatcher } from './ui/a11yWatcher.js';
import { mountTitleCard } from './ui/TitleCardUI.js';
import { mountTimeRemote } from './ui/TimeRemoteUI.js';
import { createInteractionBubbles } from './ui/InteractionBubbleUI.js';
import { mountTransitionNarrator } from './ui/TransitionNarratorUI.js';
import { createCosmoQuest } from './core/CosmoQuest.js';
import { mountCosmoQuestUI } from './ui/CosmoQuestUI.js';
import { mountCursorStarTrail } from './ui/CursorStarTrailUI.js';
import { mountOnboardingHint } from './ui/OnboardingHintUI.js';
import { mountHelpButton } from './ui/HelpButtonUI.js';
import { mountCosmoMascot } from './ui/CosmoMascotUI.js';
import { bindKeyboard } from './ui/keyboard.js';
import { createAmbienceSynth } from './audio/AmbienceSynth.js';
import { challengeFactories } from './challenges/index.js';
import { openGame as openPenguinGame } from './challenges/pingouin/index.js';

const store = createAppStore();

const loadingOrchestrator = createLoadingOrchestrator();
const uiStep = loadingOrchestrator.track('interface', 1);
const audioStep = loadingOrchestrator.track('audio', 1);
document.body.classList.add('is-loading');
const loaderUI = mountLoader({ orchestrator: loadingOrchestrator });

mountA11yWatcher({ store });

mountExhibitPanel({ root: document.getElementById('exhibit-panel'), store, data: exhibits });
mountTimeline({ root: document.getElementById('timeline'), store, data: exhibits });
mountReadingMode({ root: document.getElementById('reading-mode'), store, data: exhibits });
mountTitleCard({ store, data: exhibits });
mountTimeRemote({ store, data: exhibits });
mountTransitionNarrator({ store, data: exhibits });

// --- Quête "Trouver Cosmo" (v10) : état persistant + UI haut-droite ---
const cosmoQuest = createCosmoQuest({ exhibits });
const cosmoQuestUI = mountCosmoQuestUI({
  quest: cosmoQuest,
  onPlay: () => openPenguinGame(),
});
const futureWall = mountFutureWall({ store });
// Iteration v17 : bandeau défilant des vœux persistés en SQLite, visible sur l'ère finale.
const scrollingWishes = mountScrollingWishes({ store, exhibits, finaleId: 'duality-finale' });
bindKeyboard({ store, maxIndex: exhibits.length - 1 });
uiStep.done();

createAmbienceSynth({ store, exhibits });
audioStep.done();

// On déclenche toujours la factory de chaque défi (nécessaire pour ses
// comportements internes : state, écouteurs), mais la liste affichée dans
// le menu est pilotée par une description épurée (iteration v15 : titre +
// sous-titre + commandes éventuelles).
// Iteration v18 : le défi « curl-moi ça » a été retiré intégralement.
const challengeContext = { store, openFutureWall: () => futureWall.openDialog() };
for (const { factory } of challengeFactories) {
  try { factory(challengeContext); } catch { /* pas bloquant pour l'app */ }
}

// Iteration v18 : panneau Défis simplifié — plus de défi « curl-moi ça ».
mountChallengesMenu({
  challenges: [
    {
      title: 'Le pingouin prend la page !',
      subtitle: 'Trouver tous les Cosmo Pingu à chaque ère pour accéder au jeu caché…',
    },
    {
      title: "Faire revenir une mascotte d'antan",
      subtitle: 'La mascotte et guide de notre musée Cosmo Pingu.',
    },
  ],
});

// Iteration v12 : bouton d'aide bas-droite (accessible quelle que soit l'ère).
mountHelpButton();

store.subscribe('wishes', (wishes) => persistWishes(wishes));

// L'info-bulle démarre toujours masquée (iteration v4) — ouverte uniquement
// via clic sur l'ampoule idée in-scene, refermée à chaque changement d'index.
store.set('isPanelHidden', true);

const canvas = document.getElementById('app-canvas');

if (!detectWebGL()) {
  canvas.hidden = true;
  store.set('isReadingMode', true);
  console.info('WebGL indisponible → mode lecture activé automatiquement.');
  loaderUI.fadeOut();
  document.body.classList.remove('is-loading');
} else {
  bootstrap3D(canvas, store);
}

function bootstrap3D(canvasEl, appStore) {
  const sceneStep = loadingOrchestrator.track('scène', 2);
  const exhibitsStep = loadingOrchestrator.track('œuvres', 2);
  const cameraStep = loadingOrchestrator.track('caméra', 1);

  const sceneManager = createSceneManager({ canvas: canvasEl });
  const { scene, camera } = sceneManager;

  const reducedMotion = appStore.get('prefersReducedMotion');

  const gallery = createMuseumGallery({ exhibits });
  scene.add(gallery.group);
  sceneStep.done();

  const envFX = createEnvironmentFX({ roomsCount: exhibits.length });
  scene.add(envFX.group);

  const starField = createStarField({ reducedMotion });
  scene.add(starField.group);

  // Iteration v7 : décor cosmique (planètes gazeuses + trou noir)
  // Iteration v11 : + nébuleuses + étoiles filantes (dernière ère)
  const cosmicScenery = createCosmicScenery();
  scene.add(cosmicScenery.group);

  // Iteration v11 : trail étoilé au curseur (désactivé en pointer: coarse et prefers-reduced-motion via CSS).
  mountCursorStarTrail();

  // --- Œuvres + labels 3D (isolés : seules les actifs sont visibles) ---
  const exhibitInstances = exhibits.map((data) => {
    const factory = exhibitFactories[data.id];
    if (!factory) throw new Error(`[main] Aucune factory enregistrée pour "${data.id}"`);
    const instance = factory({ reducedMotion, store: appStore });
    instance.group.position.set(data.cameraAnchor.x, 0.6, data.cameraAnchor.z + 7);
    instance.group.userData = { exhibitIndex: data.index };
    instance.group.visible = false;
    scene.add(instance.group);

    const labels = createExhibitLabels({ exhibit: data, color: data.color });
    labels.group.position.set(data.cameraAnchor.x, 0.6, data.cameraAnchor.z + 7);
    labels.group.visible = false;
    scene.add(labels.group);

    return { data, instance, labels };
  });
  exhibitsStep.done();

  const cameraRig = createCameraRig({ camera, store: appStore, exhibits });
  cameraRig.goTo(appStore.get('activeRoomIndex'), { instant: true });
  cameraStep.done();

  // --- Wormhole (effet de voyage temporel) ---
  const wormhole = createWormhole();
  scene.add(wormhole.group);

  // --- Interaction ---
  const interaction = createInteractionManager({ canvas: canvasEl, camera, store: appStore });

  // --- Cosmo (v10 + v16 : cache-cache varié) ---
  // hidingSpots : offset RELATIF à l'anchor caméra (x, y, z) + rotation Y.
  //
  // Iteration v16-septies : trois variantes de cachette alternent d'une ère
  // à l'autre pour ne pas que le visiteur devine systématiquement où regarder :
  //
  //   1. DERRIÈRE L'ŒUVRE (|x| ≈ 1.6-2.6, z 9-13) — petite silhouette qui
  //      dépasse du pied, du côté bas, ou perchée en hauteur.
  //   2. COIN DE L'ÉCRAN (|x| ≈ 3.4-3.8, y 0 ou 3.5, z ~5-6) — Cosmo apparaît
  //      dans un des quatre coins du champ de vision.
  //   3. PRÈS DES COMMANDES — collé à la position d'un des éléments UI
  //      (bouton cog bas-droit, bouton Défis haut-droit, icône Cosmo bas-gauche),
  //      pour lui donner l'air d'un détail d'interface.
  //
  // Clickabilité : l'InteractionManager ne raycasté que les pickables
  // enregistrés. Les meshes des œuvres NE bloquent PAS le rayon → même
  // derrière l'œuvre, le collider (1.2×1.44×0.96 world après scale 0.6) reste
  // cliquable. Pour les positions aux coins ou près des commandes, aucun
  // obstacle n'intervient.
  const hidingSpots = {
    // Derrière
    'intro':                  { x: -2.4, y:  0.0, z: 10, ry:  0.6 },
    'recap-sciences':         { x: -1.8, y:  1.3, z:  9, ry:  0.5 },
    'recap-numerique':        { x: -2.4, y:  0.0, z: 11, ry:  0.4 },
    'apollo-moon':            { x:  1.8, y:  1.5, z:  8, ry: -0.4 },
    'biotech':                { x: -2.0, y: -0.3, z: 10, ry:  0.3 },
    'air-mobility':           { x: -2.6, y:  0.0, z: 13, ry:  0.5 },
    'space-infra':            { x: -2.0, y:  1.6, z: 10, ry:  0.5 },
    'quantum-teleport':       { x: -2.4, y:  0.0, z: 11, ry:  0.3 },

    // Coin de l'écran (y ≈ 3.5 = haut de l'écran, y ≈ -0.1 = bas de l'écran)
    'recap-origines':         { x:  3.6, y:  3.6, z:  5, ry: -0.8 },   // coin haut-droit
    'ai-generative':          { x: -3.6, y:  3.4, z:  5, ry:  0.6 },   // coin haut-gauche
    'connect-space':          { x:  3.8, y:  3.6, z:  5.5, ry: -0.7 }, // coin haut-droit
    'first-mars':             { x:  3.6, y:  0.4, z:  5.5, ry: -0.4 }, // coin bas-droit
    'regen-cities':           { x: -3.6, y: -0.1, z:  5.5, ry:  0.4 }, // coin bas-gauche

    // Près des commandes UI (bouton cog, menu Défis, icône Cosmo…)
    'recap-matiere':          { x:  3.4, y:  0.3, z:  5, ry: -0.4 },   // près du cog (bas-droit)
    'quantum-computing':      { x:  3.2, y:  3.4, z:  4, ry: -0.5 },   // près du menu Défis (haut-droit)
    'clean-energy':           { x: -3.4, y:  0.3, z:  5, ry: -0.3 },   // près de l'icône Cosmo (bas-gauche)
    'intergalactic-voyage':   { x: -3.2, y:  0.2, z:  4.5, ry:  0.5 }, // près de l'icône Cosmo (bas-gauche)

    // Hors quête — inchangé
    'duality-finale':         { x:  0.0, y:  0.0, z:  9, ry:  0 },
  };

  function placeCosmoForExhibit(index) {
    const exhibit = exhibits[index];
    if (!exhibit) return;
    const spot = hidingSpots[exhibit.id] || { x: -3.4, y: 0, z: 5, ry: 0.4 };
    penguin.setHidingSpot(
      { x: exhibit.cameraAnchor.x + spot.x, y: spot.y, z: exhibit.cameraAnchor.z + spot.z },
      spot.ry,
    );
  }

  const penguin = createPenguinMascot({
    anchorZ: exhibits[0]?.cameraAnchor?.z ?? 0,
    onActivate: () => {
      const currentIdx = appStore.get('activeRoomIndex');
      const exhibit = exhibits[currentIdx];
      if (!exhibit) return;
      const wasNew = cosmoQuest.markFound(exhibit.id);
      penguin.setFound(true);
      if (wasNew) {
        cosmoQuestUI.pulseFound();
        cosmoMascot?.notifyFound?.();
      }
    },
  });
  scene.add(penguin.group);
  interaction.registerPickable(penguin.pickable, {
    onHoverStart: () => penguin.setHovered(true),
    onHoverEnd: () => penguin.setHovered(false),
  });
  placeCosmoForExhibit(appStore.get('activeRoomIndex'));
  appStore.subscribe('activeRoomIndex', (i) => placeCosmoForExhibit(i));

  // Iteration v13 : montée du comportement complet de la mascotte Cosmo
  // (bulles, inactivité, contextes par ère, félicitations, réglages persistants).
  const cosmoMascot = mountCosmoMascot({
    store: appStore,
    exhibits,
    quest: cosmoQuest,
    penguin,
    onOpenGame: () => openPenguinGame(),
  });

  // --- Idée lamp (droite — à l'opposé de Cosmo) : ouvre/ferme le panneau ---
  // L'onActivate est câblé plus bas après la création des bulles d'indication,
  // pour pouvoir les refermer au premier clic sur la lampe.
  const ideaLamp = createIdeaLamp({
    onActivate: () => {
      ideaBubble?.dismiss();
      appStore.set('isPanelHidden', !appStore.get('isPanelHidden'));
    },
  });
  scene.add(ideaLamp.group);
  interaction.registerPickable(ideaLamp.pickable, {
    onHoverStart: () => ideaLamp.setHovered(true),
    onHoverEnd: () => ideaLamp.setHovered(false),
  });

  // --- Orbes temporels (déclencheurs de wormhole) ---
  // Deux orbes "fantômes" qui suivent la caméra pour rester toujours accessibles.
  // Les bulles d'indication (nextBubble/prevBubble) disparaissent toutes deux
  // dès le premier clic sur l'un des téléporteurs.
  function dismissOrbBubbles() {
    nextBubble?.dismiss();
    prevBubble?.dismiss();
  }
  function makeOrbSuiveur(direction) {
    const nextIndex = () => {
      const i = appStore.get('activeRoomIndex');
      const max = exhibits.length - 1;
      if (direction === 'next') return i < max ? i + 1 : 0;
      return i > 0 ? i - 1 : max;
    };
    const orb = createTimeOrb({
      direction,
      color: direction === 'next' ? 0xffd784 : 0xa8d4ff,
      onActivate: () => {
        dismissOrbBubbles();
        startWormholeTransition(nextIndex());
      },
    });
    scene.add(orb.group);
    interaction.registerPickable(orb.pickable, {
      onHoverStart: () => orb.setHovered(true),
      onHoverEnd: () => orb.setHovered(false),
    });
    return orb;
  }
  const nextOrb = makeOrbSuiveur('next');
  const prevOrb = makeOrbSuiveur('prev');

  // --- Bulles d'indication (v8 + v12) : lumière + orbes ---
  // Iteration v12 : rapprochement visuel des bulles (offsetY négatif = ancre
  // abaissée en monde) + disparition définitive au premier clic sur l'élément
  // concerné.
  const bubbles = createInteractionBubbles({ canvas: canvasEl });
  const ideaBubble = bubbles.add({
    anchor: ideaLamp.anchor,
    label: 'Cliquer pour plus de détails',
    variant: 'idea',
    offsetY: -0.65,   // rapproche la bulle de l'ampoule (ancre à y=2.6)
  });
  const nextBubble = bubbles.add({
    anchor: nextOrb.anchor,
    label: "Cliquer pour changer d'ère →",
    variant: 'portal-next',
    offsetY: -0.35,   // rapproche la bulle de l'orbe (ancre à y=0.9)
  });
  const prevBubble = bubbles.add({
    anchor: prevOrb.anchor,
    label: "← Cliquer pour changer d'ère",
    variant: 'portal-prev',
    offsetY: -0.35,
  });

  // Iteration v12 : onboarding one-shot « Cliquer et maintenir pour tourner ».
  // Disparaît au premier pointerdown sur le canvas.
  mountOnboardingHint({ canvas: canvasEl });

  // --- État de transition (partagé avec GazeControls pour éviter le jitter) ---
  let isTransitioning = false;

  // --- Gaze controls (sans clic, retour auto, base propre via cameraRig) ---
  const gazeControls = createGazeControls({
    canvas: canvasEl,
    camera,
    store: appStore,
    getBaseQuaternion: (out) => cameraRig.getBaseQuaternion(out),
    isTransitioning: () => isTransitioning,
  });

  // Iteration v10 : bouton pingouin bas-gauche supprimé. Cosmo est désormais
  // caché dans chaque ère, et le compteur haut-droite guide la quête.

  // --- Fondu boucle infinie + wormhole trigger ---
  const loopFader = document.createElement('div');
  loopFader.className = 'loop-fader';
  loopFader.setAttribute('aria-hidden', 'true');
  document.body.appendChild(loopFader);

  function triggerLoopFade() {
    loopFader.classList.add('is-active');
    setTimeout(() => loopFader.classList.remove('is-active'), 650);
  }

  function startWormholeTransition(targetIndex) {
    if (isTransitioning) return;
    const current = appStore.get('activeRoomIndex');
    if (targetIndex === current) return;
    isTransitioning = true;
    // Ferme la bulle d'info si ouverte
    appStore.set('isPanelHidden', true);
    wormhole.play({
      duration: 1.6,
      onMidway: () => {
        appStore.set('activeRoomIndex', targetIndex);
        cameraRig.goTo(targetIndex, { instant: true });
      },
      onDone: () => {
        isTransitioning = false;
      },
    });
  }

  // Les boutons timeline / controls déclenchent AUSSI le wormhole quand on
  // demande un changement d'index. On intercepte les changements via
  // subscribe + queue : si !isTransitioning, lancer la transition et bloquer.
  // Mais la timeline utilise déjà store.set('activeRoomIndex', i) directement.
  // Pour conserver la cohérence, on passe par une fonction ailleurs.
  // Ici on va simplement enrouler : si un changement d'index arrive ET on
  // n'est pas en transition, on déclenche le wormhole en arrière (téléportation
  // instantanée visuelle, mais on joue l'animation).

  let lastIndex = appStore.get('activeRoomIndex');
  appStore.subscribe('activeRoomIndex', (i) => {
    const prev = lastIndex;
    const max = exhibits.length - 1;
    // Reset immédiat du gaze pour éliminer tout décalage résiduel à l'arrivée.
    gazeControls.reset();
    if (!isTransitioning && Math.abs(i - prev) >= 1) {
      // Wormhole rétroactif (déclenché par timeline ou télécommande).
      wormhole.play({ duration: 1.3, onDone: () => {} });
    }
    if ((prev === max && i === 0) || (prev === 0 && i === max)) {
      triggerLoopFade();
      cameraRig.goTo(i, { instant: true });
    }
    // Isolation : rend visible UNIQUEMENT la salle active
    for (let k = 0; k < exhibitInstances.length; k++) {
      const active = k === i;
      exhibitInstances[k].instance.group.visible = active;
      exhibitInstances[k].labels.group.visible = active;
    }
    // Iteration v13 : étoiles filantes actives EN PERMANENCE (salves espacées).
    // Plus de restriction à la dernière ère : on veut un ciel vivant partout.
    cosmicScenery.setShootingStarsEnabled(true);
    lastIndex = i;
  });

  // Rendre visible l'actuel dès le départ
  (() => {
    const i = appStore.get('activeRoomIndex');
    exhibitInstances[i].instance.group.visible = true;
    exhibitInstances[i].labels.group.visible = true;
    cosmicScenery.setShootingStarsEnabled(true);
  })();

  // --- Visite guidée ---
  let guidedTimer = 0;
  const GUIDED_INTERVAL = reducedMotion ? 5 : 9;

  // --- Loop de rendu ---
  sceneManager.onUpdate((t, dt) => {
    gallery.update(t, dt);
    envFX.update(t, dt);
    starField.update(t, dt, camera);
    cosmicScenery.update(t, dt, camera);
    cameraRig.update(t, dt);
    gazeControls.apply(dt);
    wormhole.update(t, dt, camera);
    interaction.update();
    penguin.update(t, dt, camera);
    ideaLamp.update(t, dt, camera);

    // Les bulles d'indication se cachent pendant un wormhole, en reading mode,
    // ou quand le panneau de description est ouvert (cas v10 : panel > bubbles).
    bubbles.update({
      camera,
      hiddenWhen: () =>
        isTransitioning
        || !!appStore.get('isReadingMode')
        || !appStore.get('isPanelHidden'),
    });

    // Orbes suiveurs : flottants en avant (next) et arrière (prev) de la caméra
    const _fwd = new THREE.Vector3();
    camera.getWorldDirection(_fwd);
    nextOrb.group.position.set(
      camera.position.x + _fwd.x * 3.5 - 1.4,
      camera.position.y - 0.4,
      camera.position.z + _fwd.z * 3.5,
    );
    prevOrb.group.position.set(
      camera.position.x - _fwd.x * 2.5 + 1.4,
      camera.position.y - 0.8,
      camera.position.z - _fwd.z * 2.5,
    );
    nextOrb.update(t, dt);
    prevOrb.update(t, dt);

    const activeIndex = appStore.get('activeRoomIndex');
    gallery.setActive(activeIndex);

    for (let i = 0; i < exhibitInstances.length; i++) {
      const e = exhibitInstances[i];
      const isActive = i === activeIndex;
      if (!isActive && !e.instance.group.visible) continue;    // skip updates pour les scènes masquées
      e.instance.update(t, dt, isActive);
      e.labels.update(t, dt, camera, { isActive });
    }

    if (appStore.get('isGuidedTour') && !isTransitioning) {
      guidedTimer += dt;
      if (guidedTimer >= GUIDED_INTERVAL) {
        guidedTimer = 0;
        const next = (activeIndex + 1) % exhibits.length;
        startWormholeTransition(next);
      }
    } else {
      guidedTimer = 0;
    }
  });

  appStore.subscribe('activeRoomIndex', () => {
    guidedTimer = 0;
  });

  const resize = () => {
    sceneManager.resize(window.innerWidth, window.innerHeight);
  };
  window.addEventListener('resize', resize, { passive: true });
  resize();

  loadingOrchestrator.ready().then(() => {
    sceneManager.start();
    requestAnimationFrame(() => {
      loaderUI.fadeOut();
      document.body.classList.remove('is-loading');
    });
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) sceneManager.stop();
    else if (!appStore.get('isReadingMode')) sceneManager.start();
  });

  appStore.subscribe('isReadingMode', (isOn) => {
    canvasEl.hidden = isOn;
    if (isOn) sceneManager.stop();
    else sceneManager.start();
  });

  if (import.meta.env.DEV) {
    window.__museum = { store: appStore, sceneManager, exhibitInstances, cameraRig, wormhole, THREE };
  }
}
