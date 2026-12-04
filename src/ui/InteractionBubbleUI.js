/**
 * InteractionBubbleUI (iteration v8) — bulles d'indication DOM billboardées.
 *
 * Une bulle est un petit badge HTML ("Cliquer pour plus de détails") positionné
 * chaque frame d'après la projection 3D → écran de son objet ancre. Elle reste
 * sobre, sans pulse et sans animation : juste une étiquette claire.
 *
 * API :
 *   const bubbles = createInteractionBubbles();
 *   bubbles.add({ anchor: idea.anchor, label: '...', variant: 'idea' });
 *   bubbles.update({ camera, renderer });    // à appeler par frame
 *   bubbles.dispose();
 */
import * as THREE from 'three';

export function createInteractionBubbles({ canvas } = {}) {
  const host = document.createElement('div');
  host.className = 'interaction-bubbles';
  host.setAttribute('aria-hidden', 'true');
  document.body.appendChild(host);

  const bubbles = [];
  const _v = new THREE.Vector3();

  function add({ anchor, label, variant = 'default', offsetY = 0, screenOffsetY = -6 }) {
    const el = document.createElement('div');
    el.className = `interaction-bubble interaction-bubble--${variant}`;
    el.innerHTML = `
      <span class="interaction-bubble__dot" aria-hidden="true"></span>
      <span class="interaction-bubble__label">${label}</span>
    `;
    host.appendChild(el);
    const entry = {
      el, anchor, offsetY, screenOffsetY,
      visible: true, dismissed: false,
      dismiss() {
        if (entry.dismissed) return;
        entry.dismissed = true;
        entry.el.style.opacity = '0';
        entry.visible = false;
        // Nettoyage DOM après la transition CSS d'opacité.
        setTimeout(() => entry.el.remove(), 450);
      },
    };
    bubbles.push(entry);
    return entry;
  }

  function update({ camera, hiddenWhen }) {
    if (!camera) return;
    const canvasEl = canvas || document.getElementById('app-canvas');
    const rect = canvasEl ? canvasEl.getBoundingClientRect() : {
      left: 0, top: 0, width: window.innerWidth, height: window.innerHeight,
    };

    for (const b of bubbles) {
      if (b.dismissed) continue;
      const forceHidden = typeof hiddenWhen === 'function' ? !!hiddenWhen(b) : false;
      if (forceHidden) {
        if (b.visible) { b.el.style.opacity = '0'; b.visible = false; }
        continue;
      }
      _v.setFromMatrixPosition(b.anchor.matrixWorld);
      _v.y += b.offsetY;

      // Derrière la caméra ? → cacher.
      const camToPoint = _v.clone().sub(camera.position);
      const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
      const behind = camToPoint.dot(forward) < 0;
      if (behind) {
        if (b.visible) { b.el.style.opacity = '0'; b.visible = false; }
        continue;
      }

      _v.project(camera);
      const x = rect.left + (_v.x * 0.5 + 0.5) * rect.width;
      const y = rect.top  + (-_v.y * 0.5 + 0.5) * rect.height;

      // Iteration v12 : rapprocher la bulle de son ancre (screenOffsetY plus
      // petit : -6 au lieu de -10 ; les ancres 3D ont aussi été rapprochées).
      const sy = b.screenOffsetY ?? -6;
      b.el.style.transform = `translate(-50%, -100%) translate(${x}px, ${y + sy}px)`;
      if (!b.visible) { b.el.style.opacity = '1'; b.visible = true; }
    }
  }

  function dispose() {
    bubbles.length = 0;
    host.remove();
  }

  return { add, update, dispose };
}
