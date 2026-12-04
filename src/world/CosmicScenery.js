/**
 * CosmicScenery (iteration v7) — planètes gazeuses + trou noir.
 *
 * Décor spatial statique placé très loin pour la profondeur, hors du gameplay.
 * Les planètes sont sur les côtés ; le trou noir est "plein cadre" devant,
 * mais extrêmement distant → simple point ancre.
 *
 * Performances :
 *  - Chaque planète utilise une MeshStandardMaterial basique (pas de shader).
 *  - Les anneaux sont des RingGeometry simples transparents.
 *  - Le trou noir utilise un ShaderMaterial custom léger (une passe), avec
 *    un disque d'accrétion procédural.
 */
import * as THREE from 'three';

export function createCosmicScenery() {
  const group = new THREE.Group();
  const disposables = [];
  const updaters = [];

  // ---- Planète gazeuse 1 (bleu-violet, avec anneaux) ----
  const planet1 = createGasPlanet({
    radius: 18,
    color: 0x4a6ab8,
    emissive: 0x1a2e60,
    ring: { inner: 25, outer: 36, color: 0xaabce0, opacity: 0.4 },
    position: new THREE.Vector3(-180, 50, -220),
    rotationSpeed: 0.02,
  });
  group.add(planet1.group);
  disposables.push(...planet1.disposables);
  updaters.push(planet1.update);

  // ---- Planète gazeuse 2 (orangée, grosse, sans anneau) ----
  const planet2 = createGasPlanet({
    radius: 24,
    color: 0xd8864a,
    emissive: 0x5a2e14,
    bands: 6,
    position: new THREE.Vector3(220, -30, -260),
    rotationSpeed: 0.015,
  });
  group.add(planet2.group);
  disposables.push(...planet2.disposables);
  updaters.push(planet2.update);

  // ---- Planète gazeuse 3 (verte-turquoise, avec anneau fin) ----
  const planet3 = createGasPlanet({
    radius: 14,
    color: 0x5ab8a0,
    emissive: 0x104030,
    ring: { inner: 18, outer: 23, color: 0xb0f0e0, opacity: 0.32 },
    position: new THREE.Vector3(-230, -70, -180),
    rotationSpeed: 0.025,
  });
  group.add(planet3.group);
  disposables.push(...planet3.disposables);
  updaters.push(planet3.update);

  // ---- Trou noir (event horizon) très loin ----
  const bh = createBlackHole({
    radius: 22,
    diskOuter: 60,
    position: new THREE.Vector3(80, 10, -420),
  });
  group.add(bh.group);
  disposables.push(...bh.disposables);
  updaters.push(bh.update);

  // ---- Nébuleuses (iteration v11, inspiration JWST / Tarentule) ----
  const nebulas = [
    createNebula({
      position: new THREE.Vector3(-320, 90, -280),
      size: 160,
      colors: [new THREE.Color(0xff8aa8), new THREE.Color(0xff4a6a), new THREE.Color(0x4a1a3a)],
      density: 350,
      seed: 7,
    }),
    createNebula({
      position: new THREE.Vector3(300, -40, -340),
      size: 180,
      colors: [new THREE.Color(0xaaccff), new THREE.Color(0x3a7ac5), new THREE.Color(0x0a1a4a)],
      density: 400,
      seed: 13,
    }),
    createNebula({
      position: new THREE.Vector3(-100, 120, -500),
      size: 220,
      colors: [new THREE.Color(0xd8a0ff), new THREE.Color(0x7a4aaa), new THREE.Color(0x2a0a3a)],
      density: 500,
      seed: 19,
    }),
  ];
  for (const n of nebulas) {
    group.add(n.group);
    disposables.push(...n.disposables);
    updaters.push(n.update);
  }

  // ---- Étoiles filantes (iteration v13 : actives sur toutes les ères, regroupées) ----
  // Bounds réduits pour rester dans le cône de vision ; pool agrandi + salves
  // (plusieurs étoiles au même moment) pour qu'on les perçoive clairement.
  const shooting = createShootingStars({ bounds: new THREE.Vector3(140, 90, 180) });
  group.add(shooting.group);
  disposables.push(...shooting.disposables);
  updaters.push(shooting.update);

  function update(elapsedTime, dt, camera) {
    updaters.forEach((fn) => fn(elapsedTime, dt, camera));
  }

  function dispose() {
    disposables.forEach((d) => d.dispose?.());
    group.clear();
  }

  return {
    group,
    update,
    dispose,
    /** Active/désactive la pluie d'étoiles filantes (v11 : dernière ère). */
    setShootingStarsEnabled: (enabled) => shooting.setEnabled(enabled),
  };
}

/* ---- helpers internes ---- */

function createGasPlanet({ radius, color, emissive, bands = 0, ring, position, rotationSpeed }) {
  const g = new THREE.Group();
  const disposables = [];

  const geo = new THREE.SphereGeometry(radius, 48, 32);
  const mat = new THREE.MeshStandardMaterial({
    color, emissive, emissiveIntensity: 0.18, roughness: 0.85, metalness: 0.0,
  });
  const sphere = new THREE.Mesh(geo, mat);
  g.add(sphere);
  disposables.push(geo, mat);

  // Bandes horizontales légères (pour planètes gazeuses type Jupiter)
  if (bands > 0) {
    for (let i = 0; i < bands; i++) {
      const bRadius = radius * 1.001;
      const bGeo = new THREE.TorusGeometry(bRadius, 0.6, 8, 48);
      const bMat = new THREE.MeshBasicMaterial({
        color: 0xffffff, transparent: true, opacity: 0.08, fog: false,
      });
      const band = new THREE.Mesh(bGeo, bMat);
      const y = (i / (bands - 1) - 0.5) * radius * 1.3;
      band.position.y = y;
      // Rayon de la bande (projection horizontale sur la sphère)
      const r = Math.sqrt(Math.max(0, radius * radius - y * y));
      band.scale.setScalar(r / bRadius);
      band.rotation.x = Math.PI / 2;
      g.add(band);
      disposables.push(bGeo, bMat);
    }
  }

  if (ring) {
    const rGeo = new THREE.RingGeometry(ring.inner, ring.outer, 72);
    rGeo.rotateX(-Math.PI / 2.4);
    const rMat = new THREE.MeshBasicMaterial({
      color: ring.color,
      transparent: true,
      opacity: ring.opacity,
      side: THREE.DoubleSide,
      depthWrite: false,
      fog: false,
    });
    const ringMesh = new THREE.Mesh(rGeo, rMat);
    g.add(ringMesh);
    disposables.push(rGeo, rMat);
  }

  g.position.copy(position);

  function update(elapsedTime) {
    sphere.rotation.y = elapsedTime * rotationSpeed;
  }

  return { group: g, update, disposables };
}

/**
 * Nébuleuse (nuage de particules colorées à grande échelle) inspirée du
 * JWST / Nébuleuse de la Tarentule. Chaque particule est un point coloré,
 * la taille varie, la densité donne l'impression d'un nuage dense.
 */
function createNebula({ position, size, colors, density, seed = 0 }) {
  const g = new THREE.Group();
  const disposables = [];

  const positions = new Float32Array(density * 3);
  const particleColors = new Float32Array(density * 3);
  const sizes = new Float32Array(density);

  // Hash simple pour avoir des positions reproductibles
  let s = seed;
  const rand = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };

  for (let i = 0; i < density; i++) {
    // Distribution gaussienne approximative via somme
    const u1 = (rand() + rand() + rand() + rand() - 2) / 2;
    const u2 = (rand() + rand() + rand() + rand() - 2) / 2;
    const u3 = (rand() + rand() + rand() + rand() - 2) / 2;
    positions[i * 3    ] = u1 * size;
    positions[i * 3 + 1] = u2 * size * 0.6;
    positions[i * 3 + 2] = u3 * size * 0.8;

    // Couleur : mélange entre 2-3 teintes selon la distance au centre
    const d = Math.sqrt(u1 * u1 + u2 * u2 + u3 * u3);
    const t = Math.min(1, d);
    const a = colors[0], b = colors[1], c = colors[2] || colors[1];
    const col = t < 0.5
      ? a.clone().lerp(b, t * 2)
      : b.clone().lerp(c, (t - 0.5) * 2);
    particleColors[i * 3    ] = col.r;
    particleColors[i * 3 + 1] = col.g;
    particleColors[i * 3 + 2] = col.b;
    sizes[i] = 3 + rand() * 8;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(particleColors, 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  disposables.push(geo);

  const mat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: `
      attribute float aSize;
      varying vec3 vColor;
      uniform float uTime;
      void main() {
        vColor = color;
        vec3 p = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = aSize * (300.0 / -gl_Position.z);
      }
    `,
    fragmentShader: `
      varying vec3 vColor;
      void main() {
        vec2 c = gl_PointCoord - 0.5;
        float d = length(c);
        if (d > 0.5) discard;
        float alpha = smoothstep(0.5, 0.0, d) * 0.5;
        gl_FragColor = vec4(vColor, alpha);
      }
    `,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  disposables.push(mat);

  const points = new THREE.Points(geo, mat);
  g.add(points);
  g.position.copy(position);

  function update(elapsedTime) {
    mat.uniforms.uTime.value = elapsedTime;
    points.rotation.y = elapsedTime * 0.01;
  }

  return { group: g, update, disposables };
}

function createBlackHole({ radius, diskOuter, position }) {
  const g = new THREE.Group();
  const disposables = [];

  // Sphère centrale noire (event horizon) — matériau simple
  const coreGeo = new THREE.SphereGeometry(radius, 48, 32);
  const coreMat = new THREE.MeshBasicMaterial({ color: 0x000000, fog: false });
  const core = new THREE.Mesh(coreGeo, coreMat);
  g.add(core);
  disposables.push(coreGeo, coreMat);

  // Halo gravitationnel (très fin, blanc-jaune, additive)
  const haloGeo = new THREE.SphereGeometry(radius * 1.05, 32, 24);
  const haloMat = new THREE.MeshBasicMaterial({
    color: 0xffd0a0,
    transparent: true,
    opacity: 0.35,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false,
  });
  const halo = new THREE.Mesh(haloGeo, haloMat);
  g.add(halo);
  disposables.push(haloGeo, haloMat);

  // Disque d'accrétion : shader simple pour rotation + bandes radiales
  const diskGeo = new THREE.RingGeometry(radius * 1.15, diskOuter, 128, 4);
  const diskUniforms = {
    uTime: { value: 0 },
    uInner: { value: radius * 1.15 },
    uOuter: { value: diskOuter },
  };
  const diskMat = new THREE.ShaderMaterial({
    uniforms: diskUniforms,
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: `
      varying vec2 vUv;
      varying float vR;
      void main() {
        vUv = uv;
        vR = length(position.xy);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uInner;
      uniform float uOuter;
      varying vec2 vUv;
      varying float vR;

      float hash(float n) { return fract(sin(n) * 43758.5453); }

      void main() {
        float r = (vR - uInner) / (uOuter - uInner);     // 0 -> 1
        // Angle polaire
        vec2 p = vUv - 0.5;
        float a = atan(p.y, p.x);
        // Rotation différentielle (rapide près du centre, lente au loin)
        float speed = mix(2.0, 0.4, r);
        float swirl = a + uTime * speed;
        // Bandes stroboscopiques
        float bands = 0.5 + 0.5 * sin(swirl * 7.0 + r * 10.0);
        bands *= smoothstep(0.0, 0.15, r) * (1.0 - smoothstep(0.7, 1.0, r));
        // Couleur chaude : orange au centre → jaune → blanc au bord interne
        vec3 inner = vec3(1.0, 0.85, 0.55);
        vec3 mid   = vec3(1.0, 0.55, 0.15);
        vec3 col = mix(inner, mid, r);
        float alpha = bands * (1.0 - r * 0.7);
        gl_FragColor = vec4(col * (0.8 + bands * 0.6), alpha);
      }
    `,
  });
  const disk = new THREE.Mesh(diskGeo, diskMat);
  disk.rotation.x = -Math.PI / 2.5;      // incliné
  disk.rotation.z = 0.2;
  g.add(disk);
  disposables.push(diskGeo, diskMat);

  g.position.copy(position);

  function update(elapsedTime) {
    diskUniforms.uTime.value = elapsedTime;
    // Rotation lente du disque (en plus du swirl shader)
    disk.rotation.y += 0.001;
  }

  return { group: g, update, disposables };
}

/**
 * Étoiles filantes (iteration v13) — fond cosmique actif en permanence.
 *
 * Pool de N "météores" (ligne lumineuse + trainée). Lancement par SALVES de
 * 2-3 étoiles rapprochées dans le temps (regroupées), toutes les 8-18 s. La
 * vitesse est modérée (durées 2.6-3.8 s) pour qu'on puisse les observer.
 */
function createShootingStars({ bounds }) {
  const g = new THREE.Group();
  const disposables = [];
  const POOL = 10;
  const stars = [];

  for (let i = 0; i < POOL; i++) {
    // Ligne : 32 segments pour une trainée plus lisible (plus longue, plus douce).
    const geo = new THREE.BufferGeometry();
    const N = 32;
    const positions = new Float32Array(N * 3);
    const alphas = new Float32Array(N);
    for (let j = 0; j < N; j++) {
      alphas[j] = 1 - j / (N - 1);
    }
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1));
    disposables.push(geo);

    const mat = new THREE.ShaderMaterial({
      uniforms: { uOpacity: { value: 0 }, uColor: { value: new THREE.Color(0xfff0d0) } },
      vertexShader: `
        attribute float aAlpha;
        varying float vA;
        void main() {
          vA = aAlpha;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uOpacity;
        uniform vec3 uColor;
        varying float vA;
        void main() {
          gl_FragColor = vec4(uColor, vA * uOpacity);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    disposables.push(mat);

    const line = new THREE.Line(geo, mat);
    line.visible = false;
    g.add(line);

    stars.push({
      line, mat, geo, N,
      active: false,
      t: 0,
      duration: 0,
      start: new THREE.Vector3(),
      dir: new THREE.Vector3(),
      length: 0,
    });
  }

  // Iteration v13 : toujours actif (v11 le limitait à la dernière ère) — on
  // lance des SALVES de 2-3 étoiles toutes les 8-18 s pour qu'elles soient
  // clairement perceptibles sans saturer le ciel.
  let enabled = true;
  let burstCooldown = 1.5 + Math.random() * 2.5; // première salve rapide
  let burstQueue = 0;                              // étoiles restantes dans la salve en cours
  let nextInBurst = 0;                             // délai avant la prochaine étoile de la salve

  function spawn(s) {
    // Entrée depuis un bord du cône de vision, trajectoire oblique vers le bas.
    const side = Math.floor(Math.random() * 3);
    const bx = bounds.x, by = bounds.y, bz = bounds.z;
    const depth = -bz * (0.4 + Math.random() * 0.5);     // devant les nébuleuses
    switch (side) {
      case 0:
        s.start.set( bx, by * (0.3 + Math.random() * 0.5), depth);
        s.dir.set(-1, -0.5 - Math.random() * 0.3, 0).normalize();
        break;
      case 1:
        s.start.set(-bx, by * (0.3 + Math.random() * 0.5), depth);
        s.dir.set( 1, -0.5 - Math.random() * 0.3, 0).normalize();
        break;
      default:
        s.start.set((Math.random() - 0.5) * bx * 1.4, by, depth);
        s.dir.set((Math.random() - 0.5) * 0.9, -0.9 - Math.random() * 0.2, 0).normalize();
    }
    s.length = 55 + Math.random() * 45;
    // Durée modérée (2.6-3.8 s) : on peut suivre l'étoile des yeux.
    s.duration = 2.6 + Math.random() * 1.2;
    s.t = 0;
    s.active = true;
    s.line.visible = true;
    // Teintes dorées / blanches, un soupçon d'azur pour la variété.
    const h = Math.random() < 0.25 ? 0.58 + Math.random() * 0.04 : 0.1 + Math.random() * 0.06;
    s.mat.uniforms.uColor.value.setHSL(h, 0.6, 0.78);
  }

  function spawnOneInactive() {
    for (const s of stars) {
      if (!s.active) { spawn(s); return true; }
    }
    return false;
  }

  function update(elapsedTime, dt) {
    const dtSafe = dt ?? 0.016;

    // Animation des étoiles actives.
    for (const s of stars) {
      if (!s.active) continue;
      s.t += dtSafe;
      const prog = Math.min(1, s.t / s.duration);
      const head = s.start.clone().addScaledVector(s.dir, prog * (s.length + 70));
      const positions = s.geo.getAttribute('position');
      for (let j = 0; j < s.N; j++) {
        const back = head.clone().addScaledVector(s.dir, -j * (s.length / s.N));
        positions.setXYZ(j, back.x, back.y, back.z);
      }
      positions.needsUpdate = true;
      // Fade-in doux (0–0.18), fade-out lent après 0.65
      const fade = prog < 0.18 ? prog / 0.18
                : prog > 0.65 ? Math.max(0, 1 - (prog - 0.65) / 0.35)
                : 1;
      s.mat.uniforms.uOpacity.value = fade * 0.95;
      if (prog >= 1) {
        s.active = false;
        s.line.visible = false;
      }
    }

    if (!enabled) return;

    // Déclenchement des salves (groupes d'étoiles rapprochées).
    if (burstQueue > 0) {
      nextInBurst -= dtSafe;
      if (nextInBurst <= 0) {
        if (spawnOneInactive()) {
          burstQueue--;
          nextInBurst = 0.25 + Math.random() * 0.55; // 0.25-0.8 s entre étoiles de la même salve
        } else {
          burstQueue = 0; // pool plein : on abandonne le reste de la salve
        }
      }
    } else {
      burstCooldown -= dtSafe;
      if (burstCooldown <= 0) {
        burstQueue = 2 + Math.floor(Math.random() * 2);   // 2 ou 3 étoiles par salve
        nextInBurst = 0;
        burstCooldown = 8 + Math.random() * 10;          // prochaine salve dans 8-18 s
      }
    }
  }

  function setEnabled(v) {
    enabled = !!v;
    if (!enabled) {
      burstQueue = 0;
      burstCooldown = 12;
    } else if (burstCooldown > 6) {
      burstCooldown = 1.5 + Math.random() * 2.5;
    }
  }

  return { group: g, update, setEnabled, disposables };
}



