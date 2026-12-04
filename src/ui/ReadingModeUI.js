/**
 * ReadingModeUI — Vue éditoriale HTML pure (14 salles), fallback WebGL.
 * Voir skills/09-accessibility-and-fallback/references/reading-mode-fallback.md
 */

export function mountReadingMode({ root, store, data }) {
  if (!root) return { dispose: () => {} };

  const tocList = root.querySelector('[data-slot="toc"]');
  const articlesHost = root.querySelector('[data-slot="articles"]');

  tocList.innerHTML = '';
  articlesHost.innerHTML = '';

  data.forEach((exhibit) => {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = `#room-${exhibit.index}`;
    a.textContent = `Salle ${exhibit.index} — ${exhibit.title}`;
    li.appendChild(a);
    tocList.appendChild(li);

    const article = document.createElement('article');
    article.id = `room-${exhibit.index}`;
    article.innerHTML = `
      <p class="reading__period">${exhibit.period}</p>
      <h2>${exhibit.title}</h2>
      <p class="reading__hook">${exhibit.room.hook}</p>
      <p>${exhibit.room.body}</p>
      <p><strong>Impact :</strong> ${exhibit.room.impact}</p>
      <p><strong>Fait marquant :</strong> ${exhibit.room.fact}</p>
    `;
    articlesHost.appendChild(article);
  });

  const hud = document.getElementById('hud');

  const unsub = store.subscribe('isReadingMode', (isOn) => {
    root.hidden = !isOn;
    if (hud) hud.hidden = isOn;
    if (isOn) {
      root.setAttribute('tabindex', '-1');
      root.focus({ preventScroll: true });
    }
  });

  return {
    dispose() {
      unsub();
    },
  };
}
