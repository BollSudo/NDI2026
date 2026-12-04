/**
 * CursorStarTrailUI (iteration v11) — traînée étoilée douce au curseur.
 *
 * Canvas 2D plein écran (position: fixed, pointer-events: none). À chaque
 * pointermove, on émet quelques micro-particules (étoilettes blanches avec
 * teinte dorée pâle) qui fondent en 500-800 ms.
 *
 * Perfs : pas plus de MAX_PARTICLES actives en même temps, 60 fps, chaque
 * particule est un petit disque gaussien (gradient radial) pas d'image.
 */

const MAX_PARTICLES = 90;
const SPAWN_PER_MOVE = 2;
const LIFE_MS = 720;

export function mountCursorStarTrail() {
  const canvas = document.createElement('canvas');
  canvas.className = 'cursor-star-trail';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  let w = 0, h = 0, dpr = 1;
  function resize() {
    dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);

  const particles = [];
  let lastX = -1, lastY = -1;

  function onMove(event) {
    const x = event.clientX;
    const y = event.clientY;
    if (lastX < 0) { lastX = x; lastY = y; }
    for (let i = 0; i < SPAWN_PER_MOVE; i++) {
      if (particles.length >= MAX_PARTICLES) particles.shift();
      const jitter = () => (Math.random() - 0.5) * 6;
      particles.push({
        x: x + jitter(),
        y: y + jitter(),
        vx: (Math.random() - 0.5) * 20,     // px/s
        vy: -10 - Math.random() * 20,        // monte légèrement
        life: LIFE_MS,
        age: 0,
        size: 1.2 + Math.random() * 1.8,
        hue: 42 + Math.random() * 14,        // doré / chaud
      });
    }
    lastX = x; lastY = y;
  }
  window.addEventListener('pointermove', onMove, { passive: true });

  let rafId = 0;
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.age += dt * 1000;
      if (p.age >= p.life) { particles.splice(i, 1); continue; }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 8 * dt;    // très légère gravité inverse
      const t = p.age / p.life;
      const alpha = (1 - t) * 0.8;
      const r = p.size * (1 - t * 0.4);

      const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 4);
      grad.addColorStop(0, `hsla(${p.hue}, 100%, 90%, ${alpha})`);
      grad.addColorStop(0.3, `hsla(${p.hue}, 90%, 65%, ${alpha * 0.6})`);
      grad.addColorStop(1, `hsla(${p.hue}, 80%, 40%, 0)`);

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r * 4, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
    rafId = requestAnimationFrame(frame);
  }
  rafId = requestAnimationFrame(frame);

  return {
    dispose() {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      canvas.remove();
    },
  };
}
