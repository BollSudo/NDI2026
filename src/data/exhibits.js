/**
 * exhibits.js — Données éditoriales du musée.
 *
 * Après l'itération v1 :
 *  - 0 : intro.
 *  - 1 → 4 : récap condensé de la préhistoire à 2006 (une salle par ère).
 *  - 5 → 8 : zoom détaillé 2006 → 2026 (IA, quantique, biotech, mobile/spatial).
 *  - 9 → 12 : prospective 2026 → 2046 (mobilité aérienne, fusion, DCs orbitaux,
 *             villes régénératives).
 *  - 13 : finale Destruction / Espoir.
 *
 * 14 entrées au total. 9/14 (64 %) concernent la période 2006–2046 — conforme
 * à l'exigence d'accentuation de l'itération.
 */

export const SPACING = 24;    // + large : isole visuellement chaque innovation

const anchor = (index) => ({ x: 0, y: 2.0, z: index * SPACING - 9 });   // dézoom v7 : caméra à 9 m devant l'œuvre

// Iteration v16 : les entrées sont définies dans l'ordre d'écriture éditoriale,
// mais le tableau exporté est trié strictement par `index` chronologique.
// Changer la valeur `index` d'une entrée suffit à la déplacer dans la frise.
const RAW_EXHIBITS = [
  {
    id: 'intro',
    index: 0,
    title: 'Mémoire de 2046',
    period: 'Vestibule temporel',
    color: '#9fc5ff',
    cameraAnchor: anchor(0),
    room: {
      hook: "Vous revenez d'un futur dont les souvenirs s'effacent déjà.",
      body: "Un prompt lancé au hasard dans une IA vous a projeté en 2046. L'Humanité y a traversé des crises majeures et trouvé comment vivre et se développer intelligemment. Avant que ces images ne disparaissent, le musée les ancre dans des œuvres.",
      impact: "Donne le cap : préserver la flamme des réussites et inviter à bâtir demain.",
      fact: "Les souvenirs vacillent sous forme de fragments lumineux — ils se stabiliseront à la toute fin du parcours.",
    },
    interactive: { kind: null },
  },

  // --- Récap condensé avant 2006 ---

  {
    id: 'recap-origines',
    index: 1,
    title: 'Origines — feu, pierre, cité',
    period: 'Préhistoire',
    color: '#ff8a3b',
    cameraAnchor: anchor(1),
    recap: ['fire', 'pyramids', 'democracy'],
    room: {
      hook: 'Énergie, construction, délibération : trois fondations.',
      body: "Le feu domestiqué, les pyramides d'Égypte, puis la démocratie athénienne : trois ruptures qui ouvrent l'alimentation collective, le génie civil et l'idée d'un gouvernement partagé.",
      impact: "Elles rendent possibles tout ce qui suit : vie en société, savoir cumulé, confiance dans un raisonnement partagé.",
      fact: "Les foyers maîtrisés remontent à ~400 000 ans ; les ostraka de vote athéniens, à 2 500.",
    },
    interactive: { kind: null },
  },
  {
    id: 'recap-sciences',
    index: 2,
    title: 'Observer, mesurer, imaginer',
    period: 'Renaissance',
    color: '#f6d28a',
    cameraAnchor: anchor(2),
    recap: ['cosmos', 'davinci'],
    room: {
      hook: "L'observation détrône le dogme ; l'imagination devient méthode.",
      body: "Copernic, Galilée, puis Léonard de Vinci : la Terre quitte le centre, la lunette révèle les lunes de Jupiter, et l'ingénierie se nourrit d'anatomie, de mathématiques et d'art.",
      impact: "La méthode scientifique s'impose : hypothèse, mesure, confrontation.",
      fact: "Léonard a dessiné une vis aérienne vers 1490 — jamais pilotée, mais fondatrice des voilures tournantes.",
    },
    interactive: { kind: null },
  },
  {
    id: 'recap-matiere',
    index: 3,
    title: 'Matière, énergie, espace-temps',
    period: 'Début XXe siècle',
    color: '#7ed8ff',
    cameraAnchor: anchor(3),
    recap: ['gunpowder', 'bohr', 'einstein'],
    room: {
      hook: "Chimie énergétique, atome, relativité : les règles du monde changent d'échelle.",
      body: "La poudre et la propulsion, l'atome de Bohr (1913), puis la relativité générale d'Einstein (1915) : trois sauts qui redéfinissent ce qu'est la matière, l'énergie et l'espace-temps lui-même.",
      impact: "Ouvrent la voie à l'électronique, au GPS, à la cosmologie contemporaine.",
      fact: "Sans correction relativiste, le GPS dériverait d'environ 10 km par jour.",
    },
    interactive: { kind: null },
  },
  {
    id: 'recap-numerique',
    index: 4,
    title: 'Le calcul universel & les réseaux',
    period: 'Ère informatique',
    color: '#7affbf',
    cameraAnchor: anchor(4),
    recap: ['turing', 'internet-med'],
    room: {
      hook: 'Du ruban de Turing au réseau planétaire.',
      body: "Turing formalise le calcul en 1936 ; Von Neumann l'architecture en 1945 ; Bardeen, Brattain et Shockley inventent le transistor en 1947. ARPANET en 1969, le Web en 1989, le génome séquencé en 2003.",
      impact: "L'information et le vivant deviennent lisibles, écrivables, partageables à l'échelle mondiale.",
      fact: "La première page web, mise en ligne au CERN en 1991, est toujours hébergée là-bas aujourd'hui.",
    },
    interactive: { kind: null },
  },

  // --- Apollo 11 : Reach for the Moon (iteration v10) ---

  {
    id: 'apollo-moon',
    index: 5,
    title: 'Reach for the Moon',
    period: '20 juillet 1969',
    color: '#f3f4f6',
    cameraAnchor: anchor(5),
    room: {
      hook: "Un petit pas pour l'homme, un bond de géant pour l'humanité.",
      body: "Apollo 11 pose le module Eagle dans la mer de la Tranquillité le 20 juillet 1969. Neil Armstrong et Buzz Aldrin passent 21 heures à la surface, Michael Collins reste en orbite dans Columbia. 530 millions de personnes regardent en direct.",
      impact: "Preuve que la coopération scientifique, industrielle et politique peut porter l'humanité au-delà de la Terre.",
      fact: "Les ordinateurs d'Apollo 11 totalisaient 64 Ko de RAM — moins qu'une image miniature de smartphone moderne.",
    },
    interactive: { kind: null },
  },

  // --- Zoom 2006 → 2026 ---

  {
    id: 'ai-generative',
    index: 8,
    title: 'Intelligence artificielle générative',
    period: 'Années 2020',
    color: '#c89bff',
    cameraAnchor: anchor(8),
    room: {
      hook: "Des modèles qui écrivent, dessinent, parlent — et apprennent.",
      body: "De AlexNet (2012) à GPT-4 (2023) et ses successeurs, les réseaux de neurones transformeurs apprennent sur des corpus massifs à produire langage, image, code et dialogue. Les outils entrent partout — avec leurs usages et leurs responsabilités.",
      impact: "L'accès au savoir et à la création s'élargit ; il faut en même temps apprendre à vérifier, attribuer, encadrer.",
      fact: "GPT-3 (2020) comptait 175 milliards de paramètres ; cinq ans plus tard, les modèles ouverts et efficients rivalisent avec un budget bien moindre.",
    },
    interactive: { kind: null },
  },
  {
    id: 'quantum-computing',
    index: 9,
    title: 'Informatique quantique',
    period: '2024',
    color: '#9fc5ff',
    cameraAnchor: anchor(9),
    room: {
      hook: 'Le calcul quitte les transistors — superposition, intrication.',
      body: "Les qubits manipulent la superposition pour explorer plusieurs états à la fois. En 2019, Google annonce un calcul quantique spécifique en 200 s là où un supercalculateur classique mettrait des jours. En 2024-2026, la correction d'erreur gagne en maturité.",
      impact: "Promet une rupture pour la chimie, la cryptographie et certains problèmes d'optimisation — sans remplacer le calcul classique.",
      fact: "Les qubits supraconducteurs fonctionnent à environ -273 °C — plus froid que l'espace interstellaire.",
    },
    interactive: { kind: null },
  },
  {
    id: 'biotech',
    index: 6,
    title: 'CRISPR & ARN messager',
    period: '2012',
    color: '#aad8b0',
    cameraAnchor: anchor(6),
    room: {
      hook: 'Réécrire le vivant, immuniser à la vitesse d\'une pandémie.',
      body: "CRISPR-Cas9 (Charpentier & Doudna, prix Nobel 2020) offre des ciseaux génétiques précis. Les vaccins à ARNm, conceptualisés dans les années 1990-2000, passent à la phase mondiale en 2020-2021 et transforment les plateformes thérapeutiques.",
      impact: "Thérapies ciblées, drépanocytose, cancers : des pistes réelles. Un débat éthique accompagne chaque avancée.",
      fact: "Le premier traitement CRISPR approuvé (Casgevy, 2023) soigne la drépanocytose en modifiant les cellules du patient lui-même.",
    },
    interactive: { kind: null },
  },
  {
    id: 'connect-space',
    index: 7,
    title: 'Mobile, connectivité, spatial réutilisable',
    period: '2015',
    color: '#7ec8ff',
    cameraAnchor: anchor(7),
    room: {
      hook: "Le smartphone, les câbles sous-marins, et la fusée qui revient se poser.",
      body: "iPhone en 2007, 4G puis 5G, des milliers de satellites LEO : la planète devient connectable en continu. En 2015, Falcon 9 réussit la première récupération d'un étage orbital. L'accès à l'espace s'abaisse d'un ordre de grandeur en coût.",
      impact: "Le réseau devient infrastructure vitale ; l'espace redevient accessible à de nouveaux acteurs — publics et privés.",
      fact: "En 2024, plus de 60 % des lancements orbitaux sont réalisés avec des étages réutilisés.",
    },
    interactive: { kind: null },
  },

  // --- Prospective 2026 → 2046 ---

  {
    id: 'air-mobility',
    index: 10,
    title: 'Mobilité aérienne autonome',
    period: '2030',
    color: '#ffb84d',
    cameraAnchor: anchor(10),
    room: {
      hook: 'Vertiports, eVTOL, trajectoires partagées en temps réel.',
      body: "Les véhicules aériens électriques à décollage vertical (eVTOL) se glissent entre les villes, pilotés par des systèmes de trafic automatisés. Objectif : désaturer les autoroutes sans démultiplier le bruit ni l'empreinte énergétique.",
      impact: "Si pensée avec ses infrastructures et ses règles, elle réduit les trajets, pas la qualité de vie.",
      fact: "Un eVTOL moderne consomme 5 à 10 fois moins d'énergie par km que l'hélicoptère traditionnel.",
    },
    interactive: { kind: null },
  },
  {
    id: 'clean-energy',
    index: 12,
    title: 'Fusion & réseaux intelligents',
    period: '2035',
    color: '#ffe08c',
    cameraAnchor: anchor(12),
    room: {
      hook: 'Reproduire la source du Soleil, et piloter chaque électron.',
      body: "ITER, SPARC, les tokamaks compacts et les concepts à confinement inertiel franchissent progressivement le seuil d'énergie nette positive. Les réseaux deviennent intelligents : stockage distribué, pilotage par IA, communautés énergétiques locales.",
      impact: "Une énergie dense, décarbonée, pilotable — qui change la carte géopolitique et la sobriété ne devient plus un sacrifice.",
      fact: "En décembre 2022, le laboratoire américain LLNL obtient pour la première fois plus d'énergie en sortie d'une fusion inertielle qu'en entrée laser.",
    },
    interactive: { kind: null },
  },
  {
    id: 'space-infra',
    index: 13,
    title: "Data centers dans l'espace",
    period: '2040',
    color: '#b0d8ff',
    cameraAnchor: anchor(13),
    room: {
      hook: 'Serveurs en orbite, refroidis par le vide interstellaire.',
      body: "L'espace devient une infrastructure — pas un trophée. Fermes solaires orbitales, centres de données refroidis par le vide, fabrication de fibres optiques ultra-pures en microgravité. Les débris sont surveillés et récupérés par des « dépanneurs orbitaux ».",
      impact: "Alléger la pression énergétique au sol, servir la recherche et les télécoms sans dégrader davantage les orbites utilisables.",
      fact: "Un data center en orbite basse peut dissiper ses watts dans le vide — pas d'eau, pas de climatisation.",
    },
    interactive: { kind: null },
  },

  // --- Iteration v10 : nouvelles innovations post-2026 ---

  {
    id: 'first-mars',
    index: 11,
    title: 'Premier pas sur Mars',
    period: '~2033',
    color: '#ff7a4a',
    cameraAnchor: anchor(11),
    room: {
      hook: "D'un désert pâle à un désert rouge : l'humanité devient multi-planétaire.",
      body: "Après Apollo, Mars est le prochain seuil. Starship, Artemis, le programme chinois ILRS et l'ESA convergent vers des missions habitées : vols cargo robotisés d'abord, puis équipages de 4 à 6 astronautes en séjour long dans un habitat gonflable. Objectif : y rester plusieurs centaines de jours, puis préparer un retour fiable.",
      impact: "Preuve de concept d'une humanité multi-planétaire ; retombées médicales, énergétiques et agricoles (hydroponie, recyclage air/eau).",
      fact: "Le voyage Terre→Mars dure ~6 à 9 mois ; une fenêtre de lancement n'est possible que tous les 26 mois.",
    },
    interactive: { kind: null },
  },

  {
    id: 'quantum-teleport',
    index: 15,
    title: 'Téléportation quantique',
    period: '2046',
    color: '#c89bff',
    cameraAnchor: anchor(15),
    room: {
      hook: "Transférer un état quantique sans transmettre la particule elle-même.",
      body: "Depuis les premières expériences (1997, Zeilinger) jusqu'aux réseaux quantiques métropolitains des années 2020, la téléportation quantique transfère l'état complet d'une particule à distance, via intrication + mesure + canal classique. 2030+ voit les premières liaisons continentales et satellitaires opérationnelles.",
      impact: "Base d'un futur internet quantique : chiffrement incassable par principe, calcul distribué quantique.",
      fact: "Rien n'est transporté plus vite que la lumière : la téléportation quantique transmet un état, pas de l'information utilisable instantanément.",
    },
    interactive: { kind: null },
  },

  {
    id: 'intergalactic-voyage',
    index: 16,
    title: 'Voyage intergalactique',
    period: '2046',
    color: '#aab8e8',
    cameraAnchor: anchor(16),
    room: {
      hook: 'Voile solaire, laser pousseur, génération. Quitter le système solaire.',
      body: "Après Voyager et Breakthrough Starshot, les concepts de voiles solaires propulsées par laser (2026-2060), puis de vaisseaux à propulsion plasma de 2100+, rendent les étoiles proches (Proxima b à 4.24 années-lumière) atteignables en quelques décennies à des fractions de c.",
      impact: "L'humanité cesse d'être cantonnée à son système ; l'exploration intergalactique devient un projet civilisationnel sur plusieurs siècles.",
      fact: "Breakthrough Starshot (2016) projette des nano-sondes à 20 % de la vitesse de la lumière grâce à un laser de 100 GW sur Terre.",
    },
    interactive: { kind: null },
  },

  {
    id: 'regen-cities',
    index: 14,
    title: 'Villes régénératives',
    period: '2045',
    color: '#b7f4a3',
    cameraAnchor: anchor(14),
    room: {
      hook: "La ville comme écosystème : elle rend plus qu'elle ne prélève.",
      body: "Toits forestiers, mobilité partagée, isolation biosourcée, eaux grises recyclées, agriculture urbaine en continu. L'IA sert d'orchestrateur discret : prédictions de flux, optimisation de l'énergie, maintenance proactive.",
      impact: "La densité devient supportable, voire désirable ; les quartiers redeviennent des lieux de vie, pas de passage.",
      fact: "Singapour, Copenhague, Amsterdam : les prototypes existent déjà en 2026 — généralisables si les décisions suivent.",
    },
    interactive: { kind: null },
  },

  // --- Finale ---

  {
    id: 'duality-finale',
    index: 17,
    title: 'Deux portes',
    period: 'Horizon',
    color: '#ffffff',
    cameraAnchor: anchor(17),
    room: {
      hook: 'Destruction à gauche. Espoir à droite. Le pas suivant est à vous.',
      body: "D'un côté : la guerre, la menace atomique, les ruines — ce que 2046 a frôlé. De l'autre : la lumière, l'architecture durable, un horizon habitable. Les deux portes existent déjà, en germe, dans les choix d'aujourd'hui. Déposez un vœu pour que le second l'emporte.",
      impact: "Le musée se termine ici — mais la décision continue.",
      fact: "Chaque vœu déposé dans ce musée reste visible pour les visiteurs suivants.",
    },
    interactive: { kind: 'future-wall', label: 'Laisser un vœu pour 2046' },
  },
];

// Tri chronologique strict par `index` — garantit que `exhibits[activeRoomIndex]`
// correspond à la Nᵉ ère sur la frise, indépendamment de l'ordre d'écriture.
export const exhibits = [...RAW_EXHIBITS].sort((a, b) => a.index - b.index);

if (exhibits.length !== 18) {
  throw new Error(`exhibits.js : attendu 18 entrées, reçu ${exhibits.length}`);
}
exhibits.forEach((e, i) => {
  if (e.index !== i) {
    throw new Error(`exhibits.js : index incohérent (${e.id} index=${e.index}, position=${i})`);
  }
});
