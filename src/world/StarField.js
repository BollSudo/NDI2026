/**
 * StarField — ciel profond façon Voie lactée.
 *
 * - 4 000 étoiles réparties sur deux sphères (proche et lointaine) pour un
 *   effet de parallaxe discret quand la caméra avance le long du rail.
 * - 3 nébuleuses légères (plans PNG-less, dégradés radiaux dessinés sur
 *   CanvasTexture) teintées bleu/violet/or — densité renforcée dans la
 *   "bande galactique" horizontale.
 * - Instancing + Points : 1 seul draw call pour les étoiles, 3 draw calls
 *   pour les nébuleuses. Zéro allocation en loop.
 *
 * Désactive l'animation de scintillation quand `prefers-reduced-motion`.
 */

import * as THREE from 'three';

const STAR_COUNT = 4000;
const INNER_RADIUS = 60;
const OUTER_RADIUS = 160;
const GALAXY_PARTICLES = 1800;

function makeStarGeometry() {
  const geo = new THREE.BufferGeometry();
  const positions = new Float32Array(STAR_COUNT * 3);
  const colors = new Float32Array(STAR_COUNT * 3);
  const sizes = new Float32Array(STAR_COUNT);
  const phases = new Float32Array(STAR_COUNT);

  const palette = [
    new THREE.Color(0xffffff),
    new THREE.Color(0xdbe4ff),  // bleu froid
    new THREE.Color(0xfff6dd),  // jaune pâle
    new THREE.Color(0xffd3a3),  // orangé (géantes)
    new THREE.Color(0xa8d4ff),  // bleu
  ];

  for (let i = 0; i < STAR_COUNT; i++) {
    // Deux couches : 60 % sur la coquille externe, 40 % sur la proche.
    const r = Math.random() < 0.6 ? OUTER_RADIUS : INNER_RADIUS;
    // Concentration dans la bande galactique : theta tiré d'une gaussienne.
    const u = Math.random() - 0.5;
    const galacticBias = 0.45;               // fraction concentrée dans la bande
    let elev;
    if (Math.random() < galacticBias) {
      const gauss = (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
      elev = gauss * 0.35;
    } else {
      elev = u * Math.PI;
    }
    const phi = Math.random() * Math.PI * 2;
    const y = r * Math.sin(elev);
    const horiz = r * Math.cos(elev);
    const x = horiz * Math.cos(phi);
    const z = horiz * Math.sin(phi);
    positions[i * 3 + 0] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;

    const color = palette[Math.floor(Math.random() * palette.length)];
    colors[i * 3 + 0] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;

    // Rares géantes brillantes.
    sizes[i] = Math.random() < 0.02 ? 1.8 + Math.random() * 0.8 : 0.4 + Math.random() * 0.7;
    phases[i] = Math.random() * Math.PI * 2;
  }

  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
  geo.setAttribute('phase', new THREE.BufferAttribute(phases, 1));
  return geo;
}

function makeSpiralGalaxy({ arms = 2, twist = 2.5, radius = 25, coreColor, armColor }) {
  const geo = new THREE.BufferGeometry();
  const positions = new Float32Array(GALAXY_PARTICLES * 3);
  const colors = new Float32Array(GALAXY_PARTICLES * 3);
  const sizes = new Float32Array(GALAXY_PARTICLES);
  const core = new THREE.Color(coreColor);
  const arm = new THREE.Color(armColor);
  for (let i = 0; i < GALAXY_PARTICLES; i++) {
    const r = Math.pow(Math.random(), 1.6) * radius;
    const armIdx = Math.floor(Math.random() * arms);
    const baseAngle = (armIdx / arms) * Math.PI * 2;
    const spin = r / radius * twist * Math.PI * 2;
    const jitter = (Math.random() - 0.5) * 0.6;
    const angle = baseAngle + spin + jitter;
    const x = Math.cos(angle) * r;
    const z = Math.sin(angle) * r;
    const y = (Math.random() - 0.5) * (1 + (1 - r / radius) * 3); // plus épais au centre
    positions[i * 3 + 0] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;
    const t = Math.min(1, r / radius);
    const c = core.clone().lerp(arm, t);
    colors[i * 3 + 0] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
    sizes[i] = (1 - t) * 1.6 + 0.35;
  }
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
  geo.setAttribute('phase', new THREE.BufferAttribute(new Float32Array(GALAXY_PARTICLES), 1));
  return geo;
}

function makeNebulaCanvasTexture(innerHex, outerHex) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, size * 0.05, size / 2, size / 2, size / 2);
  grad.addColorStop(0, innerHex);
  grad.addColorStop(0.5, outerHex);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.minFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  return tex;
}

export function createStarField({ reducedMotion = false } = {}) {
  const group = new THREE.Group();
  const disposables = [];

  // --- Shader pour les étoiles (scintillation légère + size attenuation) ---
  const starGeo = makeStarGeometry();
  const starMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uReduced: { value: reducedMotion ? 1.0 : 0.0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
    },
    vertexShader: `
      attribute float size;
      attribute float phase;
      varying vec3 vColor;
      varying float vTwinkle;
      uniform float uTime;
      uniform float uReduced;
      uniform float uPixelRatio;
      void main() {
        vColor = color;
        float twinkle = 0.7 + 0.3 * sin(uTime * 2.0 + phase) * (1.0 - uReduced);
        vTwinkle = twinkle;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = size * uPixelRatio * (300.0 / -mv.z) * twinkle;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      varying vec3 vColor;
      varying float vTwinkle;
      void main() {
        vec2 c = gl_PointCoord - vec2(0.5);
        float d = length(c);
        float alpha = smoothstep(0.5, 0.0, d);
        // Léger halo central plus dur
        float core = smoothstep(0.25, 0.0, d);
        gl_FragColor = vec4(vColor, alpha * 0.85 + core * 0.4) ;
      }
    `,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  disposables.push(starGeo, starMat);

  const stars = new THREE.Points(starGeo, starMat);
  group.add(stars);

  // --- Galaxies spirales ---
  const galaxySpecs = [
    { arms: 2, twist: 2.4, radius: 24, coreColor: 0xffe08c, armColor: 0x5a8ec7, pos: [-90, 20, -70], rot: [0.4, 0.3, 0.2] },
    { arms: 4, twist: 3.1, radius: 18, coreColor: 0xffd3a3, armColor: 0xc89bff, pos: [80, -15, -120], rot: [-0.5, -0.4, 0.1] },
    { arms: 3, twist: 2.0, radius: 22, coreColor: 0xffffff, armColor: 0x9fc5ff, pos: [40, 40, 110], rot: [1.1, 0.8, -0.3] },
  ];
  const galaxies = [];
  for (const spec of galaxySpecs) {
    const gGeo = makeSpiralGalaxy(spec);
    const g = new THREE.Points(gGeo, starMat);
    g.position.set(...spec.pos);
    g.rotation.set(...spec.rot);
    group.add(g);
    galaxies.push(g);
    disposables.push(gGeo);
  }

  // --- Nébuleuses : 3 plans billboarding ---
  const nebulaSpecs = [
    { color: ['rgba(120, 90, 200, 0.55)', 'rgba(60, 40, 120, 0)'], pos: [-50, 10, -80], scale: 90 },
    { color: ['rgba(90, 160, 255, 0.45)', 'rgba(30, 60, 150, 0)'], pos: [60, -5, -100], scale: 110 },
    { color: ['rgba(255, 180, 90, 0.35)', 'rgba(180, 90, 30, 0)'], pos: [20, 20, -130], scale: 80 },
    { color: ['rgba(255, 110, 180, 0.42)', 'rgba(140, 40, 100, 0)'], pos: [-110, -30, 60], scale: 95 },
    { color: ['rgba(120, 255, 200, 0.4)',  'rgba(40, 150, 110, 0)'], pos: [100, 25, 140], scale: 100 },
  ];

  const nebulas = [];
  const nebulaGeo = new THREE.PlaneGeometry(1, 1);
  disposables.push(nebulaGeo);
  for (const spec of nebulaSpecs) {
    const tex = makeNebulaCanvasTexture(spec.color[0], spec.color[1]);
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0.75,
      fog: false,
    });
    const mesh = new THREE.Mesh(nebulaGeo, mat);
    mesh.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);
    mesh.scale.setScalar(spec.scale);
    group.add(mesh);
    nebulas.push(mesh);
    disposables.push(tex, mat);
  }

  // --- Suivi caméra : le groupe suit la caméra en X/Z pour simuler l'infini ---
  const _camPos = new THREE.Vector3();

  function update(elapsedTime, _dt, camera) {
    if (!camera) return;
    _camPos.copy(camera.position);
    // Le fond suit la caméra, mais à moitié : léger effet de parallaxe sur Z.
    group.position.x = _camPos.x * 0.5;
    group.position.z = _camPos.z * 0.5;
    starMat.uniforms.uTime.value = elapsedTime;
    // Nébuleuses toujours face caméra
    for (const n of nebulas) n.quaternion.copy(camera.quaternion);
    // Galaxies tournent très lentement sur leur propre axe (Y local)
    const spin = reducedMotion ? 0 : elapsedTime * 0.02;
    for (let i = 0; i < galaxies.length; i++) {
      galaxies[i].rotation.y = galaxySpecs[i].rot[1] + spin * (i + 1);
    }
  }

  function dispose() {
    disposables.forEach((d) => d.dispose?.());
    group.clear();
  }

  return { group, update, dispose };
}
