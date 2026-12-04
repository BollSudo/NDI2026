/**
 * GazeControls (iteration v7) — click&drag avec damping stable.
 *
 * - Rotation activée UNIQUEMENT quand `pointerdown` est maintenu.
 * - Delta cumulé en yaw/pitch sur `pointermove` pendant le drag.
 * - Amplitude ±90° dans les 4 directions.
 * - Au relâchement : target = (0, 0) → snap-back lent et amorti.
 * - Damping `THREE.MathUtils.damp` indépendant du framerate.
 * - Composition sur base propre : `camera.quaternion = baseQ × gazeQ` (pas d'accumulation).
 * - Mode `focusOn` conservé pour le bouton Cosmo.
 */
import * as THREE from 'three';

const MAX_YAW = Math.PI / 2;      // ±90°
const MAX_PITCH = Math.PI / 2;    // ±90°
const DRAG_SENSITIVITY = 0.0028;  // rad par pixel
const LAMBDA_MOVE = 4.0;          // suivi pendant le drag
const LAMBDA_RETURN = 1.3;        // snap-back lent
const LAMBDA_FOCUS = 2.2;
const LAMBDA_TRANSITION = 3.0;

export function createGazeControls({ canvas, camera, store, getBaseQuaternion, isTransitioning }) {
  const _gazeQ = new THREE.Quaternion();
  const _gazeEuler = new THREE.Euler(0, 0, 0, 'YXZ');
  const _base = new THREE.Quaternion();

  let targetYaw = 0;
  let targetPitch = 0;
  let currentYaw = 0;
  let currentPitch = 0;
  let isDragging = false;
  let lastX = 0;
  let lastY = 0;

  let focusing = false;
  let focusUntil = 0;

  function isPickClickCandidate() {
    // Si l'InteractionManager survole un pickable, il a mis cursor:pointer.
    // Dans ce cas on laisse passer le clic sans démarrer le drag, pour que
    // l'orbe / ampoule puisse être activée.
    return canvas.style.cursor === 'pointer';
  }

  function onPointerDown(event) {
    if (event.button !== 0) return;
    if (focusing) return;
    if (store.get('isReadingMode')) return;
    if (isPickClickCandidate()) return;    // laisser passer le clic pour l'InteractionManager
    isDragging = true;
    lastX = event.clientX;
    lastY = event.clientY;
    try { canvas.setPointerCapture(event.pointerId); } catch { /* noop */ }
    canvas.classList.add('is-dragging-gaze');
  }

  function onPointerMove(event) {
    if (!isDragging) return;
    const dx = event.clientX - lastX;
    const dy = event.clientY - lastY;
    lastX = event.clientX;
    lastY = event.clientY;
    targetYaw = THREE.MathUtils.clamp(targetYaw - dx * DRAG_SENSITIVITY, -MAX_YAW, MAX_YAW);
    targetPitch = THREE.MathUtils.clamp(targetPitch - dy * DRAG_SENSITIVITY, -MAX_PITCH, MAX_PITCH);
  }

  function stopDrag(event) {
    if (!isDragging) return;
    isDragging = false;
    try { if (event) canvas.releasePointerCapture(event.pointerId); } catch { /* noop */ }
    canvas.classList.remove('is-dragging-gaze');
    // Snap-back : cible revient à zéro, damping LAMBDA_RETURN gère la douceur.
    targetYaw = 0;
    targetPitch = 0;
  }

  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove, { passive: true });
  canvas.addEventListener('pointerup', stopDrag);
  canvas.addEventListener('pointercancel', stopDrag);
  canvas.addEventListener('pointerleave', stopDrag);

  function apply(dt) {
    const transitioning = typeof isTransitioning === 'function' ? isTransitioning() : false;

    if (focusing && performance.now() >= focusUntil) {
      focusing = false;
      targetYaw = 0;
      targetPitch = 0;
    }
    if (transitioning) {
      targetYaw = 0;
      targetPitch = 0;
    }

    let lambda;
    if (transitioning) lambda = LAMBDA_TRANSITION;
    else if (focusing) lambda = LAMBDA_FOCUS;
    else if (isDragging) lambda = LAMBDA_MOVE;
    else lambda = LAMBDA_RETURN;

    currentYaw = THREE.MathUtils.damp(currentYaw, targetYaw, lambda, dt);
    currentPitch = THREE.MathUtils.damp(currentPitch, targetPitch, lambda, dt);

    if (typeof getBaseQuaternion === 'function') getBaseQuaternion(_base);
    else _base.copy(camera.quaternion);

    if (Math.abs(currentYaw) < 1e-5 && Math.abs(currentPitch) < 1e-5) return;

    _gazeEuler.set(currentPitch, currentYaw, 0, 'YXZ');
    _gazeQ.setFromEuler(_gazeEuler);
    camera.quaternion.copy(_base).multiply(_gazeQ);
  }

  function focusOn(yaw, pitch, { holdMs = 1500 } = {}) {
    focusing = true;
    focusUntil = performance.now() + holdMs;
    targetYaw = THREE.MathUtils.clamp(yaw, -MAX_YAW, MAX_YAW);
    targetPitch = THREE.MathUtils.clamp(pitch, -MAX_PITCH, MAX_PITCH);
  }

  function reset() {
    currentYaw = currentPitch = 0;
    targetYaw = targetPitch = 0;
    focusing = false;
    isDragging = false;
  }

  return {
    apply,
    focusOn,
    reset,
    dispose() {
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', stopDrag);
      canvas.removeEventListener('pointercancel', stopDrag);
      canvas.removeEventListener('pointerleave', stopDrag);
    },
  };
}
