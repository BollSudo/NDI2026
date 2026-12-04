/**
 * TitleCardUI (iteration v10) — citation seule en haut-gauche.
 *
 * Plus de titre, plus de période : uniquement la citation marquante liée à
 * l'innovation courante. Volontairement épuré — le titre et la période
 * s'affichent désormais au centre de l'écran pendant la transition.
 */
import { getPioneersData } from '../data/pioneers.js';

const APPEAR_DELAY_MS = 1750;

export function mountTitleCard({ store, data }) {
  const card = document.createElement('section');
  card.className = 'title-card';
  card.setAttribute('role', 'region');
  card.setAttribute('aria-label', 'Citation de l\'innovation courante');
  card.innerHTML = `
    <blockquote class="title-card__quote" data-slot="quote">
      <p data-slot="quote-text"></p>
      <cite data-slot="quote-author"></cite>
    </blockquote>
  `;
  document.body.appendChild(card);

  const slots = {
    quoteBlock: card.querySelector('[data-slot="quote"]'),
    quoteText: card.querySelector('[data-slot="quote-text"]'),
    quoteAuthor: card.querySelector('[data-slot="quote-author"]'),
  };

  let appearTimer = 0;

  function render(index) {
    const exhibit = data[index];
    if (!exhibit) return;
    const { quote } = getPioneersData(exhibit.id);
    if (quote && quote.text) {
      slots.quoteBlock.hidden = false;
      slots.quoteText.textContent = `« ${quote.text} »`;
      slots.quoteAuthor.textContent = quote.author ? `— ${quote.author}` : '';
    } else {
      slots.quoteBlock.hidden = true;
    }
    card.style.setProperty('--accent', exhibit.color);
  }

  function hideImmediately() {
    card.classList.remove('is-visible');
    card.classList.add('is-leaving');
  }

  function showAfterDelay() {
    if (appearTimer) clearTimeout(appearTimer);
    appearTimer = setTimeout(() => {
      card.classList.remove('is-leaving');
      card.classList.add('is-visible');
    }, APPEAR_DELAY_MS);
  }

  render(store.get('activeRoomIndex'));
  requestAnimationFrame(() => card.classList.add('is-visible'));

  const unsub = store.subscribe('activeRoomIndex', (i) => {
    hideImmediately();
    render(i);
    showAfterDelay();
  });

  return {
    dispose() {
      if (appearTimer) clearTimeout(appearTimer);
      unsub();
      card.remove();
    },
  };
}
