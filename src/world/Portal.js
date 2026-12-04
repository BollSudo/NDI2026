/**
 * Portal — porte lumineuse interactive.
 *
 * Deux portails sont posés par salle :
 *   - un "précédent" en arrière de l'ancre caméra
 *   - un "suivant"  en avant de l'ancre caméra
 * Chacun est cliquable : son `onActivate` appelle cameraRig.goTo(targetIndex).
 *
 * Visuel : torus émissif + plan intérieur avec shimmer additif.
 */

import * as THREE from 'three';

export function createPortal({ direction = 'next', color = 0x9fc5ff, onActivate }) {
  const group = new THREE.Group();
  const disposables = [];

  // Anneau lumineux
  const ringGeo = new THREE.TorusGeometry(1.1, 0.07, 10, 48);
  const ringMat = new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: 1.6,
    metalness: 0.5,
    roughness: 0.35,
  });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  group.add(ring);
  disposables.push(ringGeo, ringMat);

  // Disque intérieur (shimmer)
  const diskGeo = new THREE.CircleGeometry(1.05, 48);
  const diskMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(color) },
      uHover: { value: 0 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      uniform float uTime;
      uniform vec3 uColor;
      uniform float uHover;
      void main() {
        vec2 c = vUv - 0.5;
        float d = length(c);
        float ring = smoothstep(0.5, 0.0, d);
        float wave = sin(d * 30.0 - uTime * 2.5) * 0.5 + 0.5;
        float alpha = ring * (0.25 + wave * 0.35) + uHover * 0.15;
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    fog: false,
  });
  const disk = new THREE.Mesh(diskGeo, diskMat);
  group.add(disk);
  disposables.push(diskGeo, diskMat);

  // Chevron directionnel au centre (petit cône → ou ←)
  const chevGeo = new THREE.ConeGeometry(0.22, 0.4, 3);
  chevGeo.rotateZ(direction === 'next' ? -Math.PI / 2 : Math.PI / 2);
  const chevMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: color,
    emissiveIntensity: 2.0,
  });
  const chev = new THREE.Mesh(chevGeo, chevMat);
  group.add(chev);
  disposables.push(chevGeo, chevMat);

  // Collider invisible (plan 2x2) pour pick large
  const colliderGeo = new THREE.PlaneGeometry(2.3, 2.3);
  const colliderMat = new THREE.MeshBasicMaterial({ visible: false });
  const collider = new THREE.Mesh(colliderGeo, colliderMat);
  collider.userData = { kind: 'portal', isPickable: true, onActivate };
  group.add(collider);
  disposables.push(colliderGeo, colliderMat);

  let hovered = false;
  function setHovered(value) {
    hovered = !!value;
    ringMat.emissiveIntensity = hovered ? 2.8 : 1.6;
    diskMat.uniforms.uHover.value = hovered ? 1 : 0;
  }

  function update(elapsedTime) {
    diskMat.uniforms.uTime.value = elapsedTime;
    ring.rotation.z = elapsedTime * (direction === 'next' ? 0.2 : -0.2);
    chev.position.x = Math.sin(elapsedTime * 1.5) * 0.1 * (direction === 'next' ? 1 : -1);
  }

  function dispose() {
    disposables.forEach((d) => d.dispose?.());
    group.clear();
  }

  return { group, pickable: collider, update, setHovered, dispose };
}
