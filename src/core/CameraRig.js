/**
 * CameraRig (iteration v6) — rail propre, orientation base toujours réécrite.
 *
 * Clé du fix : `update()` applique **systématiquement** `camera.lookAt(_lookNow)`,
 * même quand la transition est terminée. C'est la "base" du frame — par-dessus
 * laquelle GazeControls peut composer la rotation souris, sans accumulation
 * entre les frames.
 *
 * Interpolation (indépendante du framerate) :
 *   - position : easeInOutQuint sur t ∈ [0, 1], `t += dt/duration`
 *   - look    : easeInOutCubic × 1.08 (léger lead du regard)
 */
import * as THREE from 'three';

const easeInOutQuint = (t) =>
  t < 0.5 ? 16 * t * t * t * t * t : 1 - Math.pow(-2 * t + 2, 5) / 2;

const easeInOutCubic = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

const DURATION_POS_DEFAULT = 1.8;
const DURATION_POS_REDUCED = 0.3;

export function createCameraRig({ camera, store, exhibits }) {
  const anchors = exhibits.map(
    (e) => new THREE.Vector3(e.cameraAnchor.x, e.cameraAnchor.y, e.cameraAnchor.z),
  );
  const lookTargets = exhibits.map(
    (e) => new THREE.Vector3(e.cameraAnchor.x, 1.8, e.cameraAnchor.z + 9),
  );

  const _from = new THREE.Vector3();
  const _to = new THREE.Vector3();
  const _lookFrom = new THREE.Vector3();
  const _lookTo = new THREE.Vector3();
  const _lookNow = new THREE.Vector3();
  const _baseQuat = new THREE.Quaternion();

  let toIndex = 0;
  let t = 1;
  let duration = DURATION_POS_DEFAULT;

  camera.position.copy(anchors[0]);
  _lookNow.copy(lookTargets[0]);
  camera.lookAt(_lookNow);
  _baseQuat.copy(camera.quaternion);

  const reduced = () => !!store.get('prefersReducedMotion');

  function goTo(index, { instant = false } = {}) {
    const clamped = Math.max(0, Math.min(anchors.length - 1, index));
    if (instant) {
      toIndex = clamped;
      _from.copy(anchors[clamped]);
      _to.copy(anchors[clamped]);
      _lookFrom.copy(lookTargets[clamped]);
      _lookTo.copy(lookTargets[clamped]);
      camera.position.copy(anchors[clamped]);
      _lookNow.copy(lookTargets[clamped]);
      camera.lookAt(_lookNow);
      _baseQuat.copy(camera.quaternion);
      t = 1;
      return;
    }
    toIndex = clamped;
    _from.copy(camera.position);
    _to.copy(anchors[clamped]);
    _lookFrom.copy(_lookNow);
    _lookTo.copy(lookTargets[clamped]);
    duration = reduced() ? DURATION_POS_REDUCED : DURATION_POS_DEFAULT;
    t = 0;
  }

  /**
   * Toujours écrire position + quaternion de base — même quand settled.
   * C'est la garantie pour que GazeControls ne cumule pas ses rotations.
   */
  function update(_, dt) {
    if (t < 1) {
      t = Math.min(1, t + dt / duration);
      const kPos = reduced() ? t : easeInOutQuint(t);
      const kLook = reduced() ? t : easeInOutCubic(Math.min(1, t * 1.08));
      camera.position.lerpVectors(_from, _to, kPos);
      _lookNow.lerpVectors(_lookFrom, _lookTo, kLook);
    } else {
      // Settled : la position est à destination, mais on réécrit le lookAt
      // chaque frame pour que la base de la rotation soit toujours réinitialisée.
      camera.position.copy(_to);
      _lookNow.copy(_lookTo);
    }
    camera.lookAt(_lookNow);
    _baseQuat.copy(camera.quaternion);
  }

  function getBaseQuaternion(out) {
    out.copy(_baseQuat);
    return out;
  }

  store.subscribe('activeRoomIndex', (i) => goTo(i));

  return {
    update,
    goTo,
    getBaseQuaternion,
    isSettled() { return t >= 1; },
    getAnchor(index) { return anchors[index]; },
    getLookTarget(index) { return lookTargets[index]; },
    dispose() {},
  };
}
