/**
 * Wormhole — tunnel de particules étirées autour de la caméra pendant une
 * transition temporelle (~1.3 s). Pendant la transition, les étoiles
 * s'étirent, un halo blanc enveloppe la vue, puis se résorbe à l'arrivée.
 *
 * Utilisation :
 *   const wh = createWormhole();
 *   scene.add(wh.group);
 *   await wh.play({ duration: 1.3, camera });
 *
 * La boucle principale appelle `wh.update(t, dt, camera)` chaque frame.
 */

import * as THREE from 'three';

const PARTICLE_COUNT = 600;
const TUNNEL_RADIUS = 2.2;
const TUNNEL_LENGTH = 40;

export function createWormhole() {
  const group = new THREE.Group();
  group.visible = false;
  const disposables = [];

  const positions = new Float32Array(PARTICLE_COUNT * 3);
  const velocities = new Float32Array(PARTICLE_COUNT);
  const angles = new Float32Array(PARTICLE_COUNT);
  const radii = new Float32Array(PARTICLE_COUNT);

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = TUNNEL_RADIUS * (0.4 + Math.random() * 0.6);
    const z = (Math.random() - 0.5) * TUNNEL_LENGTH;
    positions[i * 3 + 0] = Math.cos(a) * r;
    positions[i * 3 + 1] = Math.sin(a) * r;
    positions[i * 3 + 2] = z;
    velocities[i] = 25 + Math.random() * 35;
    angles[i] = a;
    radii[i] = r;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  disposables.push(geo);

  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uIntensity: { value: 0 },
      uTime: { value: 0 },
    },
    vertexShader: `
      uniform float uIntensity;
      varying float vLine;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = (14.0 + 30.0 * uIntensity) * (1.0 / -mv.z * 30.0);
        vLine = clamp(1.0 - position.z * 0.05, 0.0, 1.0);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform float uIntensity;
      varying float vLine;
      void main() {
        vec2 c = gl_PointCoord - vec2(0.5);
        float stretch = 1.0 + uIntensity * 8.0;
        vec2 scaled = vec2(c.x, c.y / stretch);
        float d = length(scaled);
        // Iteration v9 : particules plus discrètes (0.25 base vs 0.4)
        float alpha = smoothstep(0.5, 0.0, d) * (0.25 + 0.45 * uIntensity);
        // Teinte plus sombre (bleu sombre vers ivoire doux)
        vec3 col = mix(vec3(0.3, 0.45, 0.65), vec3(0.75, 0.75, 0.9), uIntensity);
        gl_FragColor = vec4(col, alpha * vLine);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    fog: false,
  });
  disposables.push(mat);

  const points = new THREE.Points(geo, mat);
  group.add(points);

  // Halo flash au centre (plan face caméra).
  // Iteration v14 : couleur teintée bleu-indigo au lieu de blanc pur, taille
  // réduite, blending normal → plus de pic de luminance saturé. L'opacité est
  // également coupée dans la boucle (voir plus bas).
  const flashGeo = new THREE.PlaneGeometry(3, 3);
  const flashMat = new THREE.MeshBasicMaterial({
    color: 0x3a4c78,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.NormalBlending,
    fog: false,
  });
  const flash = new THREE.Mesh(flashGeo, flashMat);
  group.add(flash);
  disposables.push(flashGeo, flashMat);

  let intensity = 0;
  let phase = 'idle';           // 'idle' | 'running'
  let elapsed = 0;
  let duration = 1.6;           // iteration v5 : un peu plus long, plus cinéma
  let onComplete = null;
  let onCrossMidway = null;
  let midwayFired = false;

  // Easing cubique in/out — plus doux et "ressenti"
  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function play({ duration: d = 1.6, onMidway, onDone } = {}) {
    duration = d;
    elapsed = 0;
    phase = 'running';
    midwayFired = false;
    onCrossMidway = onMidway;
    onComplete = onDone;
    group.visible = true;
  }

  const _tmp = new THREE.Vector3();
  const _fwd = new THREE.Vector3();

  function update(_t, dt, camera) {
    mat.uniforms.uTime.value += dt;
    if (phase === 'idle') {
      if (intensity > 0) {
        intensity = Math.max(0, intensity - dt * 2);
        mat.uniforms.uIntensity.value = intensity;
        // Iteration v14 : coupe l'intensité du flash résiduel (anti-flashbang).
        flashMat.opacity = intensity * 0.12;
      } else if (group.visible) {
        group.visible = false;
      }
      return;
    }

    elapsed += dt;
    const t = Math.min(1, elapsed / duration);

    // Enveloppe lissée : easeInOutCubic sur montée (0 → 0.4) et descente (0.6 → 1).
    // Plateau central (0.4 → 0.6) : cruise maximale.
    let env;
    if (t < 0.4) env = easeInOutCubic(t / 0.4);
    else if (t < 0.6) env = 1;
    else env = 1 - easeInOutCubic((t - 0.6) / 0.4);

    intensity = env;
    mat.uniforms.uIntensity.value = intensity;
    // Iteration v14 : forte atténuation du flash pour éliminer l'effet
    // « flashbang » — le flash devient une simple ambiance bleu-indigo
    // discrète (0.14 max au lieu de 0.35 en additif blanc).
    flashMat.opacity = env * 0.14;

    // Position : accompagne la caméra en orientant le tunnel dans l'axe du regard.
    if (camera) {
      camera.getWorldDirection(_fwd);
      _tmp.copy(camera.position);
      group.position.copy(_tmp);
      group.quaternion.copy(camera.quaternion);
      flash.quaternion.identity(); // local → face caméra automatiquement via parent
    }

    // Faire défiler les particules le long de l'axe Z pour l'effet de vitesse.
    const attr = geo.attributes.position;
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      let z = attr.array[i * 3 + 2];
      z -= velocities[i] * dt * (0.5 + env * 2.5);
      if (z < -TUNNEL_LENGTH / 2) z = TUNNEL_LENGTH / 2;
      attr.array[i * 3 + 2] = z;
    }
    attr.needsUpdate = true;

    if (!midwayFired && t >= 0.5) {
      midwayFired = true;
      onCrossMidway?.();
    }
    if (t >= 1) {
      phase = 'idle';
      onComplete?.();
    }
  }

  function isPlaying() {
    return phase !== 'idle';
  }

  function dispose() {
    disposables.forEach((d) => d.dispose?.());
    group.clear();
  }

  return { group, play, update, isPlaying, dispose };
}
