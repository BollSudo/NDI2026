/**
 * InteractionManager — Raycasting sans allocation, hover + clic.
 *
 * - Un objet pickable peut porter dans son userData soit un `exhibitIndex`
 *   (clic → set activeRoomIndex), soit un `onActivate()` custom (penguin),
 *   soit les deux. Les callbacks `onHoverStart`/`onHoverEnd` sont émis
 *   quand le survol change.
 */
import * as THREE from 'three';

export function createInteractionManager({ canvas, camera, store }) {
  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();
  const _hits = [];
  const pickables = [];
  const hoverHandlers = new Map();   // object → { enter, leave }

  let hovered = null;

  function onPointerMove(event) {
    const rect = canvas.getBoundingClientRect();
    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  }

  function onClick() {
    const hit = pick();
    if (!hit) return;
    let node = hit.object;
    while (node) {
      const data = node.userData || {};
      if (typeof data.onActivate === 'function') {
        data.onActivate();
        return;
      }
      if (typeof data.exhibitIndex === 'number') {
        store.set('activeRoomIndex', data.exhibitIndex);
        return;
      }
      node = node.parent;
    }
  }

  function pick() {
    raycaster.setFromCamera(mouse, camera);
    _hits.length = 0;
    raycaster.intersectObjects(pickables, true, _hits);
    return _hits[0] || null;
  }

  function findHoverRoot(hitObject) {
    let node = hitObject;
    while (node) {
      if (hoverHandlers.has(node)) return node;
      node = node.parent;
    }
    return null;
  }

  function update() {
    const hit = pick();
    const next = hit ? findHoverRoot(hit.object) || hit.object : null;
    if (next !== hovered) {
      if (hovered) hoverHandlers.get(hovered)?.leave?.();
      if (next) hoverHandlers.get(next)?.enter?.();
      hovered = next;
      canvas.style.cursor = next ? 'pointer' : 'default';
    }
  }

  canvas.addEventListener('pointermove', onPointerMove, { passive: true });
  canvas.addEventListener('click', onClick);

  return {
    registerPickable(object, { onHoverStart, onHoverEnd } = {}) {
      if (!object) return;
      pickables.push(object);
      if (onHoverStart || onHoverEnd) {
        hoverHandlers.set(object, { enter: onHoverStart, leave: onHoverEnd });
      }
    },
    update,
    dispose() {
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('click', onClick);
      pickables.length = 0;
      hoverHandlers.clear();
    },
  };
}
