import type { BluffCard, RouletteSlice } from '../types/museum';

export const BLUFF_CARDS: BluffCard[] = [
  {
    id: 'card-crispr',
    year: 2012,
    title: 'Les ciseaux génétiques issus de bactéries',
    claim:
      'CRISPR-Cas9 a été découvert en étudiant comment les bactéries se défendent contre les virus, avant de devenir un outil thérapeutique.',
    isAuthentic: true,
    confidenceBase: 86,
    aiHint:
      'La chronologie biologique (2012) et le mécanisme immunitaire bactérien concordent fortement avec les archives scientifiques.',
    revealExplanation:
      'Authentique ! Emmanuelle Charpentier et Jennifer Doudna ont publié la reprogrammation de CRISPR-Cas9 en 2012 (Prix Nobel 2020).',
    linkedHallId: 'communs',
  },
  {
    id: 'card-teleporter-bluff',
    year: 2034,
    title: 'Téléportation instantanée de vélos par Wi-Fi 9',
    claim:
      'En 2034, les réseaux Wi-Fi 9 domestiques permettent de téléporter physiquement un vélo de 10 kg d’une ville à l’autre en 4 secondes.',
    isAuthentic: false,
    confidenceBase: 14,
    aiHint:
      'Alerte hallucination IA : aucune onde radio domestique ne transporte de masse macroscopique — physique incompatible.',
    revealExplanation:
      'Bluff IA démasqué ! La téléportation quantique ne transfère que des états d’information, jamais de matière solide via Wi-Fi.',
    linkedHallId: 'symbiose',
  },
  {
    id: 'card-bioconcrete',
    year: 2029,
    title: 'Béton auto-cicatrisant par bio-minéralisation',
    claim:
      'Des spores bactériennes encapsulées dans un béton bas-carbone se réveillent au contact de l’eau pour refermer les micro-fissures en calcaire.',
    isAuthentic: true,
    confidenceBase: 74,
    aiHint:
      'Les prototypes de béton bio-minéralisé (Bacillus) existent déjà en laboratoire dès les années 2010–2020 et montent en échelle.',
    revealExplanation:
      'Archive plausible & fondée ! La bio-minéralisation du béton est une piste réelle et prometteuse pour doubler la durée de vie des ponts.',
    linkedHallId: 'symbiose',
  },
  {
    id: 'card-ram-cloud-bluff',
    year: 2031,
    title: 'Télécharger 64 Go de RAM physique par fichier PDF',
    claim:
      'En 2031, ouvrir un PDF compressé ajoute automatiquement 64 Go de barrettes mémoire physiques à l’intérieur d’un ordinateur portable.',
    isAuthentic: false,
    confidenceBase: 9,
    aiHint:
      'Signal de bluff maximal : un document logiciel ne peut pas fabriquer du silicium matériel. (Défi Red Bull approuvé !)',
    revealExplanation:
      'Bluff IA ! La sobriété mémoire s’obtient par du code propre (lazy-loading, SVG, zéro fuite), jamais en « téléchargeant de la RAM ».',
    linkedHallId: 'resilience',
  },
  {
    id: 'card-quartz-memorial',
    year: 2046,
    title: 'Bibliothèque gravée au laser dans du verre de quartz',
    claim:
      'Des disques de verre de silice gravés au laser femtoseconde conservent les archives humaines pendant plus de 1 000 ans sans électricité.',
    isAuthentic: true,
    confidenceBase: 79,
    aiHint:
      'Le stockage optique 5D sur verre de quartz est une technologie réelle en maturation, idéale pour un mémorial durable en 2046.',
    revealExplanation:
      'Authentique ! Le stockage optique sur silice (verre de quartz) résiste à la chaleur, à l’eau et au temps sans alimentation électrique.',
    linkedHallId: 'horizon',
  },
  {
    id: 'card-cookie-telepathy-bluff',
    year: 2041,
    title: 'Cookies publicitaires obligatoires pour ouvrir une porte',
    claim:
      'En 2041, le RGPD impose d’accepter 400 traceurs publicitaires avant d’entrer dans un musée municipal.',
    isAuthentic: false,
    confidenceBase: 11,
    aiHint:
      'Contradiction juridique évidente : le RGPD et la CNIL protègent contre le pistage forcé et valorisent la minimisation.',
    revealExplanation:
      'Bluff IA ! En 2026 comme en 2046, le « Privacy by Design » repose sur zéro traceur superflu et un consentement libre.',
    linkedHallId: 'resilience',
  },
];

export const ROULETTE_SLICES: RouletteSlice[] = [
  {
    id: 'slice-1',
    label: 'Salle I • Communs',
    hallId: 'communs',
    route: '/salles?salle=communs',
    pitch: 'Explorez 2006–2016 : OpenStreetMap, matériel libre et CRISPR-Cas9.',
    color: '#DFB256',
  },
  {
    id: 'slice-2',
    label: 'Salle II • Sobriété',
    hallId: 'resilience',
    route: '/salles?salle=resilience',
    pitch: 'Plongez dans 2017–2026 : ARNm, micro-réseaux solaires et 20e Nuit de l’Info.',
    color: '#22B582',
  },
  {
    id: 'slice-3',
    label: 'Salle III • Symbiose',
    hallId: 'symbiose',
    route: '/salles?salle=symbiose',
    pitch: 'Découvrez 2027–2036 : béton vivant, eau solaire et langues préservées.',
    color: '#46A3FF',
  },
  {
    id: 'slice-4',
    label: 'Salle IV • 2046',
    hallId: 'horizon',
    route: '/salles?salle=horizon',
    pitch: 'Restaurez vos visions les plus rares de 2037–2046 avant qu’elles ne s’effacent.',
    color: '#E35667',
  },
  {
    id: 'slice-5',
    label: 'Aile Sport Caméléon',
    hallId: 'decathlon',
    route: '/galerie-sport',
    pitch: 'Testez la métamorphose UX Chaussettes vs Gravel Van Rysel + IA Niveau 4.',
    color: '#8E6CEF',
  },
  {
    id: 'slice-6',
    label: 'Audit Audience /stats',
    hallId: 'stats',
    route: '/stats',
    pitch: 'Vérifiez en direct la mesure d’audience sans cookie ni IP (Conforme by Design).',
    color: '#2CB1BC',
  },
];
