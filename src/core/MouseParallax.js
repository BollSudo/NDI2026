/**
 * MouseParallax — Offset doux de la caméra basé sur la position souris.
 * - Ne casse pas le rail du spline : la position base vient de CameraRig.
 * - Offset max ±0.4 unités en X / Y, amorti avec un lerp.
 * - Désactivé si prefers-reduced-motion est actif.
 */

import * as THREE from 'three';

const MAX_X = 0.5;
const MAX_Y = 0.25;
const SMOOTH = 0.08;

export function createMouseParallax({ canvas, camera, store }) {
  const target = new THREE.Vector2(0, 0);
  const current = new THREE.Vector2(0, 0);
  const basePos = new THREE.Vector3();
  const _off = new THREE.Vector3();
  const _right = new THREE.Vector3();
  const _up = new THREE.Vector3();

  let hasPointer = false;

  function onMove(event) {
    if (store.get('prefersReducedMotion')) return;
    const rect = canvas.getBoundingClientRect();
    const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    target.x = THREE.MathUtils.clamp(nx, -1, 1) * MAX_X;
    target.y = THREE.MathUtils.clamp(ny, -1, 1) * MAX_Y;
    hasPointer = true;
  }

  function onLeave() {
    target.set(0, 0);
  }

  canvas.addEventListener('pointermove', onMove, { passive: true });
  canvas.addEventListener('pointerleave', onLeave);

  /**
   * À appeler APRÈS CameraRig.update() : on lit la position actuelle de la
   * caméra (qui est la position "rail"), on y applique l'offset, puis
   * la caméra regarde déjà la bonne cible. L'offset latéral est plaqué
   * sur le repère local pour rester cohérent avec l'orientation.
   */
  function apply(/* elapsedTime, dt */) {
    if (store.get('prefersReducedMotion') || !hasPointer) {
      current.lerp({ x: 0, y: 0 }, SMOOTH);
    } else {
      current.x += (target.x - current.x) * SMOOTH;
      current.y += (target.y - current.y) * SMOOTH;
    }
    if (Math.abs(current.x) < 0.001 && Math.abs(current.y) < 0.001) return;

    basePos.copy(camera.position);
    // Repère local approximatif : right = x axis, up = y axis monde.
    _right.set(1, 0, 0);
    _up.set(0, 1, 0);
    _off.copy(_right).multiplyScalar(current.x);
    _off.addScaledVector(_up, current.y);
    camera.position.add(_off);
  }

  return {
    apply,
    dispose() {
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
    },
  };
}
