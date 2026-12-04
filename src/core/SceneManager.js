/**
 * SceneManager — Renderer, Scene, Camera, Loop, Resize, Dispose.
 * Voir skills/01-vite-vanilla-three-setup/SKILL.md
 */
import * as THREE from 'three';

export function detectWebGL() {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGL2RenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

export function createSceneManager({ canvas }) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#03070e');
  // Fog élargi pour laisser respirer les œuvres et le ciel étoilé.
  scene.fog = new THREE.Fog('#03070e', 28, 160);

  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 400);   // -5° : image plus cadrée, titre 3D mieux centré
  camera.position.set(0, 1.6, -4);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const clock = new THREE.Clock(false);
  const updaters = new Set();
  let running = false;
  let rafId = 0;

  function loop() {
    if (!running) return;
    const dt = clock.getDelta();
    const t = clock.elapsedTime;
    updaters.forEach((u) => u(t, dt));
    renderer.render(scene, camera);
    rafId = requestAnimationFrame(loop);
  }

  function resize(width, height) {
    if (width <= 0 || height <= 0) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  return {
    scene,
    camera,
    renderer,

    add(obj) {
      scene.add(obj);
    },

    remove(obj) {
      scene.remove(obj);
    },

    onUpdate(fn) {
      updaters.add(fn);
      return () => updaters.delete(fn);
    },

    start() {
      if (running) return;
      running = true;
      clock.start();
      rafId = requestAnimationFrame(loop);
    },

    stop() {
      running = false;
      cancelAnimationFrame(rafId);
      clock.stop();
    },

    resize,

    dispose() {
      running = false;
      cancelAnimationFrame(rafId);
      updaters.clear();
      scene.traverse((obj) => {
        obj.geometry?.dispose?.();
        if (obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => m.dispose());
        }
      });
      renderer.dispose();
    },
  };
}
