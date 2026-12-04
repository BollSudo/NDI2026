/**
 * InSceneLabels — Texte diégétique 3D.
 *
 * Pour chaque salle, 3 cartouches "flottants" dans l'espace :
 *   - Period (petit, en haut)
 *   - Title (grand, central)
 *   - Hook + Fact (sous-titre, bas)
 *
 * Chaque cartouche est un Plane avec CanvasTexture. L'opacité monte quand
 * la caméra est proche de l'ancre de la salle, retombe quand on s'éloigne.
 *
 * Pas d'allocation en boucle update.
 */

import * as THREE from 'three';

const PANEL_WIDTH = 5.4;
const PANEL_HEIGHT = 1.0;
const TEXTURE_WIDTH = 1024;
const TEXTURE_HEIGHT = 192;

function drawBackground(ctx, w, h, { tint = 'rgba(6, 10, 22, 0.60)', radius = 24 } = {}) {
  ctx.fillStyle = tint;
  const r = radius;
  ctx.beginPath();
  ctx.moveTo(r, 0);
  ctx.arcTo(w, 0, w, h, r);
  ctx.arcTo(w, h, 0, h, r);
  ctx.arcTo(0, h, 0, 0, r);
  ctx.arcTo(0, 0, w, 0, r);
  ctx.closePath();
  ctx.fill();
}

function drawTextPanel(canvas, { text, size = 42, color = '#ffffff', align = 'center', weight = 500, letterSpacing = 0, bg = true, glow = false, glowColor = '#ffd784' }) {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (bg) drawBackground(ctx, canvas.width, canvas.height);
  ctx.font = `${weight} ${size}px 'Inter', system-ui, -apple-system, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  if (glow) {
    // Double passe halo pour simuler un emissive rayonnant
    ctx.save();
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = 24;
    ctx.fillStyle = color;
  } else {
    ctx.fillStyle = color;
  }
  if (letterSpacing) {
    // Approximation : étaler lettre par lettre.
    const chars = [...text];
    let x = canvas.width / 2;
    const totalWidth = chars.reduce((s, c) => s + ctx.measureText(c).width + letterSpacing, -letterSpacing);
    x = canvas.width / 2 - totalWidth / 2;
    for (const c of chars) {
      ctx.textAlign = 'left';
      ctx.fillText(c, x, canvas.height / 2);
      x += ctx.measureText(c).width + letterSpacing;
    }
  } else {
    ctx.fillText(text, canvas.width / 2, canvas.height / 2);
  }
  if (glow) ctx.restore();
}

function wrapLines(ctx, text, maxWidth) {
  const words = text.split(/\s+/);
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawWrappedText(canvas, { text, size = 28, color = '#c6cbd4', bg = true }) {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (bg) drawBackground(ctx, canvas.width, canvas.height);
  ctx.font = `400 ${size}px 'Inter', system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  const lines = wrapLines(ctx, text, canvas.width - 80);
  const lineHeight = size * 1.35;
  const total = lines.length * lineHeight;
  const startY = canvas.height / 2 - total / 2 + lineHeight / 2;
  lines.forEach((l, i) => ctx.fillText(l, canvas.width / 2, startY + i * lineHeight));
}

function createLabelPanel({ width, height, canvasWidth, canvasHeight, drawer }) {
  const canvas = document.createElement('canvas');
  canvas.width = canvasWidth;
  canvas.height = canvasHeight;
  drawer(canvas);
  const texture = new THREE.CanvasTexture(canvas);
  texture.minFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;

  const geo = new THREE.PlaneGeometry(width, height);
  const mat = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
    fog: false,
    opacity: 0,
  });
  const mesh = new THREE.Mesh(geo, mat);
  return { mesh, texture, geo, mat };
}

/**
 * Crée un ensemble de labels pour une salle donnée.
 * Les trois panneaux sont groupés et doivent être ajoutés à la scène par le caller.
 */
/**
 * Iteration v9 : plus aucun texte diégétique. Les panneaux 3D ont été retirés
 * pour laisser la scène au seul élément d'innovation. La narration passe par :
 *   - le HUD titre (haut-gauche, TitleCardUI),
 *   - la narration de transition centrée (TransitionNarratorUI) pendant le
 *     wormhole,
 *   - le panneau de description détaillée ouvert à la demande (ExhibitPanelUI).
 *
 * `createExhibitLabels` conservé pour compatibilité (signatures appelantes) :
 * il renvoie un group vide + no-op update/dispose.
 */
// eslint-disable-next-line no-unused-vars
export function createExhibitLabels({ exhibit, color }) {
  const group = new THREE.Group();
  group.visible = false;         // ne rend rien
  return {
    group,
    update() { /* noop (v9) */ },
    dispose() { /* noop */ },
  };
}
