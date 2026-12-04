import * as THREE from 'three';

export function createTuringExhibit() {
  const group = new THREE.Group();
  const disposables = [];

  // Ruban (plane) avec texture dynamique
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.minFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;

  const cellsCount = 32;
  let tapeCells = new Array(cellsCount).fill(0).map(() => (Math.random() < 0.5 ? '0' : '1'));

  function redrawTape(headIndex) {
    ctx.fillStyle = '#0a1612';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const cellWidth = canvas.width / cellsCount;
    ctx.strokeStyle = '#1b3a2a';
    ctx.lineWidth = 2;
    for (let i = 0; i <= cellsCount; i++) {
      ctx.beginPath();
      ctx.moveTo(i * cellWidth, 0);
      ctx.lineTo(i * cellWidth, canvas.height);
      ctx.stroke();
    }
    ctx.font = 'bold 72px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < cellsCount; i++) {
      ctx.fillStyle = i === headIndex ? '#7affbf' : '#4ab98a';
      ctx.fillText(tapeCells[i], i * cellWidth + cellWidth / 2, canvas.height / 2);
    }
    texture.needsUpdate = true;
  }
  redrawTape(0);

  const tapeGeo = new THREE.PlaneGeometry(4.5, 0.55);
  const tapeMat = new THREE.MeshStandardMaterial({
    map: texture,
    emissive: 0x114028,
    emissiveMap: texture,
    emissiveIntensity: 0.8,
    roughness: 0.6,
  });
  const tape = new THREE.Mesh(tapeGeo, tapeMat);
  tape.position.y = 1.4;
  group.add(tape);
  disposables.push(tapeGeo, tapeMat, texture);

  // Tête de lecture
  const headGeo = new THREE.BoxGeometry(0.22, 0.4, 0.22);
  const headMat = new THREE.MeshStandardMaterial({
    color: 0x7affbf,
    emissive: 0x3aa066,
    emissiveIntensity: 1.2,
    metalness: 0.3,
    roughness: 0.4,
  });
  const head = new THREE.Mesh(headGeo, headMat);
  head.position.set(0, 1.85, 0);
  group.add(head);
  disposables.push(headGeo, headMat);

  const headLight = new THREE.PointLight(0x7affbf, 0.7, 3, 2);
  headLight.position.set(0, 1.85, 0);
  group.add(headLight);

  let cursorT = 0;
  let stepTimer = 0;

  function update(elapsedTime, dt) {
    void elapsedTime;
    stepTimer += dt;
    if (stepTimer > 0.4) {
      stepTimer = 0;
      cursorT = (cursorT + 1) % cellsCount;
      if (Math.random() < 0.4) {
        tapeCells[cursorT] = tapeCells[cursorT] === '0' ? '1' : '0';
      }
      redrawTape(cursorT);
    }
    const cellWidth = 4.5 / cellsCount;
    const x = -4.5 / 2 + cellWidth * (cursorT + 0.5);
    head.position.x = x;
    headLight.position.x = x;
  }

  function dispose() {
    disposables.forEach((d) => d.dispose?.());
    group.clear();
  }

  return { group, update, dispose };
}
