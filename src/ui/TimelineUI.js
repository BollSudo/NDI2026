/**
 * TimelineUI (iteration v7) — frise flèche défilante, **informative seule**.
 *
 * Changements majeurs :
 *  - Design en flèche vers la droite avec des traits (graduations).
 *  - Défilement contextuel : seules les N salles autour de la salle courante
 *    sont visibles ; le reste se déplace vers la gauche / droite.
 *  - **Non cliquable** : plus d'événement click, la frise est purement
 *    visuelle. La navigation se fait exclusivement par la télécommande
 *    temporelle (TimeRemoteUI) et les orbes 3D.
 */

function toRelativeDate(period) {
  if (!period) return '—';
  const p = period.toLowerCase();
  // Iteration v12 : le label de l'intro devient énigmatique — « ??? ».
  if (p.includes('vestibule') || p.includes('introduction')) return '???';
  if (p.includes('horizon')) return '2046';

  const arrow = /(-?\s?[\d\s]+)\s*(?:→|->|–|-)+\s*(-?\s?[\d\s]+)/;
  const m = period.match(arrow);
  if (m) {
    const a = m[1].replace(/\s+/g, '');
    const b = m[2].replace(/\s+/g, '');
    const na = parseInt(a, 10);
    const nb = parseInt(b, 10);
    if (!Number.isNaN(na) && Math.abs(na) >= 10000) {
      const sign = na < 0 ? '−' : '';
      return `${sign}${Math.round(Math.abs(na) / 1000)}k`;
    }
    if (!Number.isNaN(na) && !Number.isNaN(nb) && na >= 1000) {
      return `${na}-${String(Math.abs(nb)).slice(-2)}`;
    }
    return `${a}-${b}`;
  }
  const single = period.match(/(-?\d{3,5})/);
  if (single) return single[1];
  return period.split(/[\s—]/)[0];
}

export function mountTimeline({ root, store, data }) {
  if (!root) return { dispose: () => {} };

  // Nettoyage et refonte structurelle complète : plus de <ol><li>, plus de <button>.
  root.innerHTML = '';
  root.classList.add('timeline--arrow');
  root.setAttribute('role', 'img');
  root.setAttribute('aria-label', 'Frise chronologique — indicateur de progression');

  const viewport = document.createElement('div');
  viewport.className = 'timeline-arrow__viewport';
  const track = document.createElement('div');
  track.className = 'timeline-arrow__track';
  viewport.appendChild(track);

  // Marqueurs pour chaque exhibit (trait + étiquette date)
  const markers = data.map((exhibit) => {
    const marker = document.createElement('div');
    marker.className = 'timeline-arrow__marker';
    marker.innerHTML = `
      <span class="timeline-arrow__tick" aria-hidden="true"></span>
      <span class="timeline-arrow__date">${toRelativeDate(exhibit.period)}</span>
    `;
    track.appendChild(marker);
    return marker;
  });

  // Iteration v12 : suppression de la flèche de droite — la frise est désormais
  // un simple ruban de jalons chronologiques, sans indicateur de direction visuel
  // (la chronologie naturelle et la couleur active suffisent).
  root.appendChild(viewport);

  // Marker actif : agrandi + highlight
  function updateMarkers(i) {
    markers.forEach((m, idx) => {
      m.classList.toggle('is-active', idx === i);
      m.classList.toggle('is-past', idx < i);
      m.classList.toggle('is-future', idx > i);
    });
    // Défilement contextuel : décale le track pour centrer le marker actif.
    // Chaque marker fait ~68 px (--marker-w).
    const marker = markers[i];
    if (!marker) return;
    const markerW = marker.offsetWidth || 68;
    const viewportW = viewport.clientWidth;
    const offset = (viewportW / 2) - (marker.offsetLeft + markerW / 2);
    track.style.transform = `translateX(${offset}px)`;
  }

  updateMarkers(store.get('activeRoomIndex'));

  const unsub = store.subscribe('activeRoomIndex', updateMarkers);
  const onResize = () => updateMarkers(store.get('activeRoomIndex'));
  window.addEventListener('resize', onResize);

  return {
    dispose() {
      unsub();
      window.removeEventListener('resize', onResize);
    },
  };
}
