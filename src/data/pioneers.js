/**
 * Pionniers & "Le saviez-vous ?" — données pédagogiques pour chaque exhibit.
 *
 * Format :
 *   pioneers: [{ name, role, wikipedia, portrait, note }]
 *   didYouKnow: string (anecdote marquante)
 *
 * Les portraits sont des SVG inline (évite de télécharger des images externes
 * et respecte 100 % open source + no CDN). Les liens Wikipédia s'ouvrent dans
 * un nouvel onglet (rel="noopener noreferrer" côté UI).
 */

// Portraits SVG stylisés : silhouette monochrome, teinte selon le genre /
// l'époque. Volontairement abstraits pour rester respectueux et éviter
// d'imiter un portrait réel.
const portraitPalette = {
  warm: ['#f6d28a', '#ff8a3b', '#2a1a0f'],
  cool: ['#9fc5ff', '#5a8fe8', '#0a1428'],
  green: ['#aad8b0', '#5aab6f', '#0f2317'],
  violet: ['#c89bff', '#8a5fd4', '#1a0f28'],
  rose: ['#ffb0c8', '#d46784', '#28100f'],
};

function portrait(id, palette = 'cool') {
  const [bright, mid, dark] = portraitPalette[palette] || portraitPalette.cool;
  return `
    <svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="g-${id}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="${bright}"/>
          <stop offset="1" stop-color="${mid}"/>
        </linearGradient>
      </defs>
      <rect width="64" height="64" fill="${dark}"/>
      <circle cx="32" cy="24" r="10" fill="url(#g-${id})"/>
      <path d="M12 60 C 12 44, 52 44, 52 60 Z" fill="url(#g-${id})"/>
      <circle cx="54" cy="12" r="3" fill="${bright}" opacity="0.35"/>
      <circle cx="12" cy="52" r="2" fill="${bright}" opacity="0.25"/>
    </svg>
  `;
}

/**
 * Portraits Wikimedia Commons (CC-BY-SA), format `thumb` 160 px — légers,
 * chargés avec `loading="lazy"` et fallback SVG via `onerror` si échec.
 *
 * Note licence : chaque image est sous une licence libre (CC-BY-SA pour la
 * majorité, domaine public pour les plus anciennes). Attribution respectée
 * par le lien Wikipédia de la fiche pionnier (voir CREDITS §11).
 */
const wiki = (path) => `https://upload.wikimedia.org/wikipedia/commons/thumb/${path}`;

export const pioneersByExhibitId = {
  'intro': {
    pioneers: [],
    didYouKnow: "Le vestibule change de couleur à chaque visite — c'est la teinte dominante que vous ramenez de 2046.",
    quote: {
      text: "Le futur n'est pas un lieu où l'on va, c'est un lieu que l'on crée.",
      author: 'John Schaar',
    },
  },

  'recap-origines': {
    pioneers: [
      {
        name: 'Clisthène',
        role: 'Fondateur de la démocratie athénienne',
        wikipedia: 'https://fr.wikipedia.org/wiki/Clisth%C3%A8ne',
        portrait: portrait('clisthene', 'warm'),
        note: "Vers -508 avant J.-C., il réorganise la cité en 10 tribus mixtes et instaure l'isonomie — l'égalité devant la loi.",
      },
      {
        name: 'Imhotep',
        role: 'Architecte de la pyramide à degrés de Djéser',
        wikipedia: 'https://fr.wikipedia.org/wiki/Imhotep',
        portrait: portrait('imhotep', 'warm'),
        note: "Ingénieur et prêtre égyptien vers -2650, il est l'un des premiers « polymathes » documentés — architecte, médecin, astronome.",
      },
    ],
    didYouKnow: "Les ostraka — tessons servant aux votes athéniens — portent encore des noms lisibles aujourd'hui, 2 500 ans plus tard.",
    quote: {
      text: "Le feu a été notre premier compagnon, et nos cités en restent les descendantes.",
      author: 'Anonyme',
    },
  },

  'recap-sciences': {
    pioneers: [
      {
        name: 'Nicolas Copernic',
        role: 'Astronome, modèle héliocentrique',
        wikipedia: 'https://fr.wikipedia.org/wiki/Nicolas_Copernic',
        portrait: portrait('copernic', 'cool'),
        note: "Son « De revolutionibus » (1543) détrône la Terre du centre et prépare la révolution scientifique.",
      },
      {
        name: 'Galilée',
        role: 'Premier télescope astronomique',
        wikipedia: 'https://fr.wikipedia.org/wiki/Galil%C3%A9e_(savant)',
        portrait: portrait('galilee', 'warm'),
        wikipediaImage: wiki('d/d4/Justus_Sustermans_-_Portrait_of_Galileo_Galilei%2C_1636.jpg/160px-Justus_Sustermans_-_Portrait_of_Galileo_Galilei%2C_1636.jpg'),
        note: "En 1610, il observe les 4 lunes principales de Jupiter — preuve qu'un monde peut orbiter autre chose que la Terre.",
      },
      {
        name: 'Léonard de Vinci',
        role: 'Ingénieur, anatomiste, peintre',
        wikipedia: 'https://fr.wikipedia.org/wiki/L%C3%A9onard_de_Vinci',
        portrait: portrait('vinci', 'warm'),
        wikipediaImage: wiki('e/ec/Francesco_Melzi_-_Portrait_of_Leonardo.png/160px-Francesco_Melzi_-_Portrait_of_Leonardo.png'),
        note: "Ses carnets réunissent machines volantes, dissections, hydraulique : la méthode pluridisciplinaire incarnée.",
      },
    ],
    didYouKnow: "La vis aérienne de Léonard (1490) n'a jamais volé — mais son principe sous-tend les hélicoptères modernes.",
    quote: {
      text: "Et pourtant, elle tourne.",
      author: 'Galilée',
    },
  },

  'recap-matiere': {
    pioneers: [
      {
        name: 'Niels Bohr',
        role: 'Modèle atomique quantifié',
        wikipedia: 'https://fr.wikipedia.org/wiki/Niels_Bohr',
        portrait: portrait('bohr', 'cool'),
        note: "En 1913, il propose un atome où les électrons occupent des orbites discrètes — fondation de la mécanique quantique.",
      },
      {
        name: 'Albert Einstein',
        role: 'Relativité restreinte & générale',
        wikipedia: 'https://fr.wikipedia.org/wiki/Albert_Einstein',
        portrait: portrait('einstein', 'cool'),
        wikipediaImage: wiki('d/d3/Albert_Einstein_Head.jpg/160px-Albert_Einstein_Head.jpg'),
        note: "1905 : E=mc². 1915 : la gravité devient géométrie de l'espace-temps.",
      },
      {
        name: 'Marie Curie',
        role: 'Radioactivité, double prix Nobel',
        wikipedia: 'https://fr.wikipedia.org/wiki/Marie_Curie',
        portrait: portrait('curie', 'rose'),
        wikipediaImage: wiki('7/7e/Marie_Curie_c._1920s.jpg/160px-Marie_Curie_c._1920s.jpg'),
        note: "Seule personne à ce jour à avoir reçu un Nobel dans deux sciences distinctes (physique 1903, chimie 1911).",
      },
    ],
    didYouKnow: "Les carnets de laboratoire de Marie Curie sont encore si radioactifs qu'ils sont consultés avec combinaison plombée.",
    quote: {
      text: "Dieu ne joue pas aux dés avec l'Univers.",
      author: 'Albert Einstein',
    },
  },

  'recap-numerique': {
    pioneers: [
      {
        name: 'Alan Turing',
        role: 'Père de l\'informatique théorique',
        wikipedia: 'https://fr.wikipedia.org/wiki/Alan_Turing',
        portrait: portrait('turing', 'cool'),
        wikipediaImage: wiki('a/a1/Alan_Turing_Aged_16.jpg/160px-Alan_Turing_Aged_16.jpg'),
        note: "La machine de Turing (1936) formalise ce qu'est « calculer ». Son travail à Bletchley Park aide à casser Enigma.",
      },
      {
        name: 'Tim Berners-Lee',
        role: 'Inventeur du World Wide Web',
        wikipedia: 'https://fr.wikipedia.org/wiki/Tim_Berners-Lee',
        portrait: portrait('tbl', 'cool'),
        wikipediaImage: wiki('4/4a/Sir_Tim_Berners-Lee.jpg/160px-Sir_Tim_Berners-Lee.jpg'),
        note: "Au CERN en 1989, il associe HTTP, URL et HTML — et choisit de ne rien breveter pour que le web soit libre.",
      },
      {
        name: 'Grace Hopper',
        role: 'Compilateur, COBOL',
        wikipedia: 'https://fr.wikipedia.org/wiki/Grace_Hopper',
        portrait: portrait('hopper', 'rose'),
        wikipediaImage: wiki('5/55/Commodore_Grace_M._Hopper%2C_USN_%28covered%29.jpg/160px-Commodore_Grace_M._Hopper%2C_USN_%28covered%29.jpg'),
        note: "Elle invente le premier compilateur en 1952 — l'idée qu'un programme peut en écrire un autre.",
      },
    ],
    didYouKnow: "Le tout premier « bug » informatique fut un vrai papillon de nuit, collé dans le journal de Grace Hopper en 1947.",
    quote: {
      text: "Nous pouvons uniquement voir une courte distance devant nous, mais nous pouvons voir là beaucoup à faire.",
      author: 'Alan Turing',
    },
  },

  'apollo-moon': {
    pioneers: [
      {
        name: 'Neil Armstrong',
        role: "Premier humain à marcher sur la Lune",
        wikipedia: 'https://fr.wikipedia.org/wiki/Neil_Armstrong',
        portrait: portrait('armstrong', 'cool'),
        wikipediaImage: wiki('0/0d/Neil_Armstrong_pose.jpg/160px-Neil_Armstrong_pose.jpg'),
        note: "Pilote d'essai à la NASA, il descend du module Eagle le 20 juillet 1969 à 20:17 UTC.",
      },
      {
        name: 'Buzz Aldrin',
        role: 'Pilote du module lunaire',
        wikipedia: 'https://fr.wikipedia.org/wiki/Buzz_Aldrin',
        portrait: portrait('aldrin', 'cool'),
        wikipediaImage: wiki('4/41/Buzz_Aldrin_%28NASA%29.jpg/160px-Buzz_Aldrin_%28NASA%29.jpg'),
        note: "Deuxième à poser le pied sur la Lune, il y prend la fameuse photo d'Armstrong.",
      },
      {
        name: 'Margaret Hamilton',
        role: 'Chef du logiciel de vol Apollo',
        wikipedia: 'https://fr.wikipedia.org/wiki/Margaret_Hamilton_(scientifique)',
        portrait: portrait('hamilton', 'rose'),
        wikipediaImage: wiki('d/db/Margaret_Hamilton_1995.jpg/160px-Margaret_Hamilton_1995.jpg'),
        note: "Son code de contrôle temps réel empêche un crash fatal du Eagle à 2 minutes de l'alunissage.",
      },
    ],
    didYouKnow: "L'ordinateur de guidage Apollo tournait à 2 MHz avec 64 Ko de RAM — soit 100 000 fois moins qu'un smartphone de 2026.",
    quote: {
      text: "C'est un petit pas pour l'Homme, un bond de géant pour l'Humanité.",
      author: 'Neil Armstrong',
    },
  },

  'ai-generative': {
    pioneers: [
      {
        name: 'Geoffrey Hinton',
        role: 'Pionnier du deep learning',
        wikipedia: 'https://fr.wikipedia.org/wiki/Geoffrey_Hinton',
        portrait: portrait('hinton', 'violet'),
        wikipediaImage: wiki('e/e5/Geoffrey_Hinton_at_UBC.jpg/160px-Geoffrey_Hinton_at_UBC.jpg'),
        note: "Prix Turing 2018 pour la rétropropagation. En 2024, prix Nobel de physique pour les réseaux de Hopfield & Boltzmann.",
      },
      {
        name: 'Yann LeCun',
        role: 'Réseaux convolutionnels',
        wikipedia: 'https://fr.wikipedia.org/wiki/Yann_Le_Cun',
        portrait: portrait('lecun', 'violet'),
        note: "LeNet (1989) : la base des CNN qui révolutionnent la vision par ordinateur — jusqu'à AlexNet en 2012.",
      },
      {
        name: 'Fei-Fei Li',
        role: 'ImageNet & vision à grande échelle',
        wikipedia: 'https://fr.wikipedia.org/wiki/Fei-Fei_Li',
        portrait: portrait('feifei', 'violet'),
        note: "ImageNet (2009), 14 millions d'images annotées, catalyse l'essor du deep learning moderne.",
      },
    ],
    didYouKnow: "Entraîner GPT-3 (2020) a nécessité autant d'énergie que 120 foyers américains sur un an.",
    quote: {
      text: "La question n'est pas de savoir si les machines peuvent penser, mais si les hommes le font.",
      author: 'B. F. Skinner',
    },
  },

  'quantum-computing': {
    pioneers: [
      {
        name: 'Richard Feynman',
        role: 'Idée du calcul quantique',
        wikipedia: 'https://fr.wikipedia.org/wiki/Richard_Feynman',
        portrait: portrait('feynman', 'cool'),
        wikipediaImage: wiki('d/d4/Richard_Feynman_Nobel.jpg/160px-Richard_Feynman_Nobel.jpg'),
        note: "En 1982, il propose qu'un ordinateur quantique pourrait simuler la nature mieux qu'un ordinateur classique.",
      },
      {
        name: 'Peter Shor',
        role: 'Algorithme de factorisation quantique',
        wikipedia: 'https://fr.wikipedia.org/wiki/Peter_Shor',
        portrait: portrait('shor', 'cool'),
        note: "En 1994, son algorithme montre qu'un calculateur quantique casserait la cryptographie RSA — déclencheur de 30 ans de R&D.",
      },
      {
        name: 'Alain Aspect',
        role: 'Expériences sur l\'intrication',
        wikipedia: 'https://fr.wikipedia.org/wiki/Alain_Aspect',
        portrait: portrait('aspect', 'cool'),
        note: "Nobel 2022 (avec Clauser et Zeilinger) pour la vérification expérimentale des inégalités de Bell.",
      },
    ],
    didYouKnow: "Un qubit supraconducteur doit être refroidi à 15 millikelvin — plus froid que l'espace interstellaire profond.",
    quote: {
      text: "Je pense pouvoir dire sans trop m'avancer que personne ne comprend la mécanique quantique.",
      author: 'Richard Feynman',
    },
  },

  'biotech': {
    pioneers: [
      {
        name: 'Emmanuelle Charpentier',
        role: 'Co-découverte CRISPR-Cas9',
        wikipedia: 'https://fr.wikipedia.org/wiki/Emmanuelle_Charpentier',
        portrait: portrait('charpentier', 'green'),
        wikipediaImage: wiki('6/6b/Emmanuelle_Charpentier_%282015%29.jpg/160px-Emmanuelle_Charpentier_%282015%29.jpg'),
        note: "Prix Nobel de chimie 2020 (avec Jennifer Doudna). Co-signature de l'article fondateur de 2012.",
      },
      {
        name: 'Jennifer Doudna',
        role: 'Co-découverte CRISPR-Cas9',
        wikipedia: 'https://fr.wikipedia.org/wiki/Jennifer_Doudna',
        portrait: portrait('doudna', 'green'),
        wikipediaImage: wiki('6/61/Jennifer_Doudna_2020_%28cropped%29.jpg/160px-Jennifer_Doudna_2020_%28cropped%29.jpg'),
        note: "Biochimiste de Berkeley, elle a défendu dès le début un encadrement éthique de l'édition génétique.",
      },
      {
        name: 'Katalin Karikó',
        role: 'ARN messager stabilisé',
        wikipedia: 'https://fr.wikipedia.org/wiki/Katalin_Karik%C3%B3',
        portrait: portrait('kariko', 'green'),
        note: "Prix Nobel de médecine 2023 pour la modification pseudouridine qui rend l'ARNm thérapeutique possible.",
      },
    ],
    didYouKnow: "Le premier traitement CRISPR approuvé (Casgevy, décembre 2023) soigne la drépanocytose en modifiant les cellules du patient lui-même.",
    quote: {
      text: "Nous ne sommes pas seulement ce que nos gènes nous ont fait — mais ce que nous en faisons.",
      author: 'Jennifer Doudna',
    },
  },

  'connect-space': {
    pioneers: [
      {
        name: 'Steve Jobs',
        role: 'iPhone & interface tactile grand public',
        wikipedia: 'https://fr.wikipedia.org/wiki/Steve_Jobs',
        portrait: portrait('jobs', 'cool'),
        note: "La keynote de janvier 2007 inaugure l'ère du smartphone — fusion téléphone / iPod / navigateur web.",
      },
      {
        name: 'Elon Musk (SpaceX)',
        role: 'Falcon 9 réutilisable',
        wikipedia: 'https://fr.wikipedia.org/wiki/SpaceX',
        portrait: portrait('musk', 'cool'),
        note: "En décembre 2015, SpaceX réussit la première récupération verticale d'un étage orbital — baisse d'un ordre de grandeur du coût au kg.",
      },
      {
        name: 'Hedy Lamarr',
        role: 'Saut de fréquence (ancêtre du Wi-Fi)',
        wikipedia: 'https://fr.wikipedia.org/wiki/Hedy_Lamarr',
        portrait: portrait('lamarr', 'rose'),
        note: "En 1942, elle brevète avec George Antheil un système de communication sécurisée à sauts de fréquence — base conceptuelle du Wi-Fi, Bluetooth, GPS.",
      },
    ],
    didYouKnow: "En 2024, plus de 60 % des lancements orbitaux mondiaux sont réalisés avec des étages déjà volés auparavant.",
    quote: {
      text: "La Terre est le berceau de l'humanité, mais on ne passe pas sa vie entière au berceau.",
      author: 'Konstantin Tsiolkovski',
    },
  },

  'air-mobility': {
    pioneers: [
      {
        name: 'Joby Aviation',
        role: 'eVTOL commercial certifié',
        wikipedia: 'https://en.wikipedia.org/wiki/Joby_Aviation',
        portrait: portrait('joby', 'warm'),
        note: "Entre 2020 et 2026, Joby obtient progressivement les certifications FAA pour son appareil 5 places silencieux.",
      },
      {
        name: 'Volocopter',
        role: 'Taxi aérien urbain',
        wikipedia: 'https://fr.wikipedia.org/wiki/Volocopter',
        portrait: portrait('volocopter', 'warm'),
        note: "Vols d'essai dès 2017 à Dubaï, puis déploiement opérationnel avec les vertiports olympiques.",
      },
    ],
    didYouKnow: "Un eVTOL électrique moderne consomme 5 à 10 fois moins d'énergie par km que l'hélicoptère classique.",
    quote: {
      text: "La route finira peut-être par monter dans le ciel.",
      author: 'Victor Hugo',
    },
  },

  'clean-energy': {
    pioneers: [
      {
        name: 'ITER',
        role: 'Tokamak expérimental international',
        wikipedia: 'https://fr.wikipedia.org/wiki/ITER',
        portrait: portrait('iter', 'warm'),
        note: "35 nations à Cadarache. Premier plasma prévu courant 2025-2026, allumage complet à l'horizon 2035.",
      },
      {
        name: 'LLNL (NIF)',
        role: 'Fusion inertielle laser',
        wikipedia: 'https://fr.wikipedia.org/wiki/National_Ignition_Facility',
        portrait: portrait('llnl', 'warm'),
        note: "En décembre 2022, dépasse pour la première fois le seuil d'énergie nette positive — 3.15 MJ sortis pour 2.05 MJ laser.",
      },
    ],
    didYouKnow: "La fusion nucléaire ne produit ni déchets à vie longue ni risque de fusion incontrôlée — elle s'éteint si le confinement cesse.",
    quote: {
      text: "Le soleil ne saurait rester seul — il faut que la Terre en reproduise la flamme.",
      author: 'Hans Bethe',
    },
  },

  'space-infra': {
    pioneers: [
      {
        name: 'Varda Space Industries',
        role: 'Usines en microgravité',
        wikipedia: 'https://en.wikipedia.org/wiki/Varda_Space_Industries',
        portrait: portrait('varda', 'cool'),
        note: "Fonde en 2020, elle fabrique des cristaux pharmaceutiques en microgravité puis les ramène sur Terre.",
      },
      {
        name: 'ClearSpace',
        role: 'Dépanneur orbital',
        wikipedia: 'https://en.wikipedia.org/wiki/ClearSpace',
        portrait: portrait('clearspace', 'cool'),
        note: "Mission ClearSpace-1 (2026) : premier retrait actif d'un débris spatial — un VESPA de 100 kg laissé par l'ESA en 2013.",
      },
    ],
    didYouKnow: "Un data center en orbite basse peut dissiper ses watts directement dans le vide — plus besoin de systèmes de refroidissement par eau.",
    quote: {
      text: "Nous choisissons d'aller sur la Lune, non parce que c'est facile, mais parce que c'est difficile.",
      author: 'John F. Kennedy',
    },
  },

  'first-mars': {
    pioneers: [
      {
        name: 'Wernher von Braun',
        role: 'Architecte de la propulsion lourde',
        wikipedia: 'https://fr.wikipedia.org/wiki/Wernher_von_Braun',
        portrait: portrait('vonbraun', 'cool'),
        wikipediaImage: wiki('b/b3/Wernher_von_Braun_1960.jpg/160px-Wernher_von_Braun_1960.jpg'),
        note: "Dès 1948, il publie « Das Marsprojekt », premier plan d'ingénierie sérieux pour un vol habité vers Mars.",
      },
      {
        name: 'Gwynne Shotwell',
        role: 'Directrice SpaceX, programme Starship',
        wikipedia: 'https://fr.wikipedia.org/wiki/Gwynne_Shotwell',
        portrait: portrait('shotwell', 'rose'),
        note: "Depuis 2002, elle structure le programme Starship, lanceur réutilisable visant Mars dans les années 2030.",
      },
      {
        name: 'Sabine Klauke',
        role: 'Technologies habitation spatiales (Airbus)',
        wikipedia: 'https://fr.wikipedia.org/wiki/Sabine_Klauke',
        portrait: portrait('klauke', 'rose'),
        note: "CTO Airbus, elle pilote les études européennes d'habitats spatiaux gonflables et de recyclage air/eau.",
      },
    ],
    didYouKnow: "L'atmosphère martienne est 100 fois moins dense que la Terre : les parachutes seuls ne suffisent pas à poser un vaisseau habité — il faut des rétrofusées.",
    quote: {
      text: "Mars n'est pas une destination — c'est un rite de passage.",
      author: 'Robert Zubrin',
    },
  },

  'quantum-teleport': {
    pioneers: [
      {
        name: 'Anton Zeilinger',
        role: 'Premières expériences de téléportation quantique',
        wikipedia: 'https://fr.wikipedia.org/wiki/Anton_Zeilinger',
        portrait: portrait('zeilinger', 'violet'),
        wikipediaImage: wiki('6/61/Anton_Zeilinger_2010.jpg/160px-Anton_Zeilinger_2010.jpg'),
        note: "Nobel 2022. En 1997, son équipe réalise la toute première téléportation d'état quantique entre deux photons.",
      },
      {
        name: 'Juan Yin & Jian-Wei Pan',
        role: 'Téléportation satellitaire (Micius)',
        wikipedia: 'https://fr.wikipedia.org/wiki/Micius_(satellite)',
        portrait: portrait('pan', 'violet'),
        note: "En 2017, leur équipe téléporte l'état d'un photon de la Terre au satellite Micius à 1 400 km — record mondial.",
      },
      {
        name: 'Charles Bennett',
        role: 'Protocole de téléportation quantique (1993)',
        wikipedia: 'https://fr.wikipedia.org/wiki/Charles_H._Bennett_(computer_scientist)',
        portrait: portrait('bennett', 'violet'),
        note: "Co-auteur du protocole théorique (BB84 pour la cryptographie, puis la téléportation en 1993) — fondateur de la cryptographie quantique.",
      },
    ],
    didYouKnow: "La téléportation quantique détruit l'original : la particule émettrice perd son état au moment où elle le transfère — une conséquence directe du théorème de non-clonage.",
    quote: {
      text: "Information cannot travel faster than light — but entanglement can.",
      author: 'John Preskill',
    },
  },

  'intergalactic-voyage': {
    pioneers: [
      {
        name: 'Konstantin Tsiolkovski',
        role: 'Équation des fusées, vision des vols stellaires',
        wikipedia: 'https://fr.wikipedia.org/wiki/Konstantin_Tsiolkovski',
        portrait: portrait('tsiolkovski', 'cool'),
        wikipediaImage: wiki('6/6c/Ciolkovsky.jpg/160px-Ciolkovsky.jpg'),
        note: "Dès 1903, il pose les bases mathématiques de la propulsion spatiale et imagine les vaisseaux multi-générationnels.",
      },
      {
        name: 'Carl Sagan',
        role: 'Vulgarisateur de l\'exploration stellaire',
        wikipedia: 'https://fr.wikipedia.org/wiki/Carl_Sagan',
        portrait: portrait('sagan', 'cool'),
        wikipediaImage: wiki('b/be/Carl_Sagan_Planetary_Society.JPG/160px-Carl_Sagan_Planetary_Society.JPG'),
        note: "Auteur du Pale Blue Dot, concepteur de la Voyager Golden Record — premier message intergalactique humain.",
      },
      {
        name: 'Yuri Milner',
        role: 'Breakthrough Starshot (2016)',
        wikipedia: 'https://fr.wikipedia.org/wiki/Breakthrough_Starshot',
        portrait: portrait('milner', 'cool'),
        note: "Finance un programme de 100 M$ pour envoyer des nano-sondes vers Proxima Centauri à 20 % de la vitesse de la lumière.",
      },
    ],
    didYouKnow: "Le vaisseau Voyager 1, lancé en 1977, est à ce jour l'objet humain le plus éloigné — à 24 milliards de km en 2026, mais il mettrait encore 70 000 ans pour atteindre l'étoile la plus proche.",
    quote: {
      text: "Nous sommes tous poussière d'étoiles — et c'est là que nous retournerons.",
      author: 'Carl Sagan',
    },
  },

  'regen-cities': {
    pioneers: [
      {
        name: 'Jan Gehl',
        role: 'Urbaniste du piéton',
        wikipedia: 'https://en.wikipedia.org/wiki/Jan_Gehl',
        portrait: portrait('gehl', 'green'),
        note: "Depuis les années 1960, il transforme Copenhague puis Melbourne et New York en villes à hauteur d'humain.",
      },
      {
        name: 'Carlos Moreno',
        role: 'Ville du quart d\'heure',
        wikipedia: 'https://fr.wikipedia.org/wiki/Carlos_Moreno_(scientifique)',
        portrait: portrait('moreno', 'green'),
        note: "Concept développé à la Sorbonne (2016) : tout essentiel accessible en 15 minutes à pied / vélo.",
      },
    ],
    didYouKnow: "Singapour impose depuis 2008 un ratio vert/surface bâtie — chaque tour « rend » en végétation ce qu'elle prend au sol.",
    quote: {
      text: "Les villes ne sont pas un problème — elles sont une solution.",
      author: 'Jaime Lerner',
    },
  },

  'duality-finale': {
    pioneers: [],
    didYouKnow: "Chaque vœu déposé reste visible pour les visiteurs suivants — vous passez la flamme.",
    quote: {
      text: "Le silence éternel de ces espaces infinis m'effraie.",
      author: 'Blaise Pascal',
    },
  },
};

export function getPioneersData(exhibitId) {
  return pioneersByExhibitId[exhibitId] || { pioneers: [], didYouKnow: null, quote: null };
}
