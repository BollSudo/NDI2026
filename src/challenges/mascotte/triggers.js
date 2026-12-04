/**
 * Déclencheurs contextuels de la mascotte.
 *
 * Chaque trigger expose :
 *   - id        : identifiant unique (sert à limiter la répétition via prefs.seen).
 *   - minLevel  : niveau d'intrusion minimum requis (1 discrète, 2 normale, 3 bavarde).
 *   - maxFires  : nombre maximum de déclenchements par session (0 = illimité).
 *   - utility   : true si l'intervention apporte une aide concrète (exigence #2.3).
 *   - mount({ store, speak, actions }) : abonne et appelle speak() au bon moment.
 *
 * Minimum 3 situations distinctes requises par le défi CESI. Ici 5 implémentées.
 */

export function createTriggers() {
  const triggers = [];
  const disposers = [];

  // 1. Bienvenue (utilité : explique les commandes essentielles)
  triggers.push({
    id: 'welcome',
    minLevel: 1,
    maxFires: 1,
    utility: true,
    mount({ speak, prefs }) {
      if ((prefs.seen.welcome || 0) >= 1) return;
      setTimeout(() => {
        speak({
          text: "Bienvenue au musée. Pour changer de salle, utilisez les flèches ← → ou la frise en bas. « R » ouvre le mode lecture. Besoin d'aide ? Je reste à portée de clic.",
          hint: 'astuce',
          triggerId: 'welcome',
        });
      }, 2500);
    },
  });

  // 2. Inactivité prolongée (utilité : propose l'action suivante)
  triggers.push({
    id: 'idle',
    minLevel: 2,
    maxFires: 3,
    utility: true,
    mount({ store, speak }) {
      let lastActivity = Date.now();
      let timer = 0;

      const bump = () => { lastActivity = Date.now(); };
      const activities = ['pointermove', 'keydown', 'wheel', 'touchstart'];
      activities.forEach((ev) => window.addEventListener(ev, bump, { passive: true }));

      const check = () => {
        const idleMs = Date.now() - lastActivity;
        if (idleMs >= 30_000 && !document.hidden) {
          const i = store.get('activeRoomIndex');
          if (i < 11) {
            speak({
              text: "Vous avez l'air absorbé·e par cette salle — ou peut-être perdu·e ? Essayez la touche « → » pour avancer, ou « I » pour inspecter l'œuvre de plus près.",
              hint: 'suggestion',
              triggerId: 'idle',
            });
          } else {
            speak({
              text: "Vous êtes arrivé·e à l'horizon 2046. Pensez à laisser un vœu avant de partir — bouton en bas à droite.",
              hint: 'suggestion',
              triggerId: 'idle',
            });
          }
          lastActivity = Date.now(); // reset pour éviter le spam
        }
      };
      timer = setInterval(check, 5000);

      return () => {
        activities.forEach((ev) => window.removeEventListener(ev, bump));
        clearInterval(timer);
      };
    },
  });

  // 3. Changement de salle sensible (6 : poudre à canon) → remarque éthique
  triggers.push({
    id: 'ethical-note',
    minLevel: 2,
    maxFires: 1,
    utility: false,
    mount({ store, speak, prefs }) {
      if ((prefs.seen['ethical-note'] || 0) >= 1) return () => {};
      const unsub = store.subscribe('activeRoomIndex', (i) => {
        if (i === 6) {
          setTimeout(() => {
            speak({
              text: "Cette salle rappelle que toute avancée technique porte sa responsabilité. L'invention elle-même n'est ni bonne ni mauvaise — l'usage l'est.",
              hint: 'contexte',
              triggerId: 'ethical-note',
            });
          }, 1800);
        }
      });
      return unsub;
    },
  });

  // 4. Arrivée salle 11 (utilité : montre le mur des vœux)
  triggers.push({
    id: 'horizon-arrival',
    minLevel: 1,
    maxFires: 1,
    utility: true,
    mount({ store, speak, prefs }) {
      if ((prefs.seen['horizon-arrival'] || 0) >= 1) return () => {};
      const unsub = store.subscribe('activeRoomIndex', (i) => {
        if (i === 11) {
          setTimeout(() => {
            speak({
              text: "Vous voilà à l'horizon. Déposez un vœu pour 2046 — un espoir, une intention, un geste. Il restera visible pour les prochains visiteurs.",
              hint: 'action',
              triggerId: 'horizon-arrival',
              action: { label: 'Ouvrir le mur', run: () => { /* branché depuis mascotte/index.js */ } },
            });
          }, 1500);
        }
      });
      return unsub;
    },
  });

  // 5. Mode lecture activé (utilité : rassure sur la bascule)
  triggers.push({
    id: 'reading-mode',
    minLevel: 1,
    maxFires: 2,
    utility: true,
    mount({ store, speak }) {
      const unsub = store.subscribe('isReadingMode', (isOn) => {
        if (!isOn) return;
        setTimeout(() => {
          speak({
            text: "Mode lecture activé. Tout le parcours est consultable comme une page de magazine — pratique au clavier ou sans WebGL. « R » pour revenir en 3D.",
            hint: 'info',
            triggerId: 'reading-mode',
          });
        }, 400);
      });
      return unsub;
    },
  });

  function mountAll(ctx) {
    for (const trigger of triggers) {
      if (trigger.minLevel > ctx.prefs.intrusion) continue;
      const dispose = trigger.mount(ctx);
      if (typeof dispose === 'function') disposers.push(dispose);
    }
  }

  function dispose() {
    disposers.forEach((d) => { try { d(); } catch { /* noop */ } });
    disposers.length = 0;
  }

  return { triggers, mountAll, dispose };
}
