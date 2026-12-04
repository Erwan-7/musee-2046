import type { Exhibit, MuseumHall } from '../types/museum';

export const MUSEUM_HALLS: MuseumHall[] = [
  {
    id: 'communs',
    roman: 'Salle I',
    period: '2006 – 2016',
    title: 'La Galerie des Pionniers & des Communs',
    tagline: 'Quand la coopération ouverte, les ateliers citoyens et la biologie de précision changent d’échelle.',
    curatorIntro:
      'En poussant les premières portes de marbre, vous remontez en 2006. Ici naissent les grands communs : des inconnus aux quatre coins du globe choisissent de partager leurs cartes, leurs schémas électroniques et leurs découvertes plutôt que de les garder sous clé.',
    accent: '#8C5E1A',
  },
  {
    id: 'resilience',
    roman: 'Salle II',
    period: '2017 – 2026',
    title: 'La Nef de la Résilience & de la Sobriété',
    tagline: 'De la solidarité scientifique ARNm aux villages solaires, jusqu’à la 20e Nuit de l’Info.',
    curatorIntro:
      'Traversez l’arche centrale vers 2017–2026. Face aux crises sanitaires et climatiques, l’Humanité apprend à unir science patiente, énergie partagée et logiciels sobres — jusqu’à cette nuit de décembre 2026 où vous venez tout juste de revenir.',
    accent: '#1C6B53',
  },
  {
    id: 'symbiose',
    roman: 'Salle III',
    period: '2027 – 2036',
    title: 'Le Péristyle des Villes Vivantes',
    tagline: 'Vos premiers souvenirs du futur : matériaux auto-cicatrisants, eau douce solaire et langues sauvées.',
    curatorIntro:
      'La lumière change : vous entrez dans la décennie 2027–2036 que vous avez entrevue lors de votre saut temporel. Les villes ne luttent plus contre la nature — elles construisent avec le vivant, réparent leurs ponts et protègent la mémoire des peuples.',
    accent: '#1D558C',
  },
  {
    id: 'horizon',
    roman: 'Salle IV',
    period: '2037 – 2046',
    title: 'La Rotonde Lumineuse de 2046',
    tagline: 'Vos visions les plus précieuses — et les plus fragiles — de l’Humanité ingénieuse de 2046.',
    curatorIntro:
      'Voici le cœur du palais : 2037–2046. Ces tableaux vacillent encore dans votre mémoire. Approchez-vous des cadres dorés et utilisez vos Jetons de Mémoire pour fixer ces histoires avant qu’elles ne disparaissent au lever du jour.',
    accent: '#9E2A3B',
  },
];

export const EXHIBITS: Exhibit[] = [
  {
    id: 'osm-2006',
    year: 2006,
    hallId: 'communs',
    title: 'Cartographie Citoyenne & Communs Numériques',
    subtitle: 'La planète dessinée rue par rue par ses habitants',
    origin: 'Collectifs open-source internationaux (2006)',
    category: 'Communs numériques',
    status: 'real',
    summary:
      'L’essor d’OpenStreetMap et des licences libres prouve qu’une communauté distribuée peut bâtir une infrastructure vitale utilisée lors des crises humanitaires.',
    story:
      'En 2006, les cartes précises du monde appartenaient à quelques géants ou administrations payantes. Une poignée de cyclistes et de développeurs équipés de petits GPS ont décidé de cartographier eux-mêmes chaque ruelle, chaque puits et chaque sentier. Quelques années plus tard, lors de séismes majeurs, des milliers de volontaires traçaient en 48 heures les routes praticables pour guider les équipes de secours sur le terrain.',
    anecdote:
      'Les tout premiers kilomètres de la carte libre ont été relevés à vélo autour de Regent’s Park à Londres, puis complétés lors de « cartoparties » conviviales dans les villages.',
    impact: 'Des millions de kilomètres de routes et points d’eau cartographiés librement pour les secours.',
    fadingClue: 'Archive fondatrice déjà stabilisée dans votre mémoire.',
    tokenCost: 0,
    schematicType: 'network',
  },
  {
    id: 'arduino-2008',
    year: 2008,
    hallId: 'communs',
    title: 'Microcontrôleurs Libres & FabLabs',
    subtitle: 'L’électronique ouverte aux inventeurs et au Concours Lépine',
    origin: 'Mouvement Maker, FabLabs & inventeurs indépendants',
    category: 'Matériel libre',
    status: 'real',
    summary:
      'En démocratisant le prototypage matériel, les cartes libres ont permis à des lycéens, artisans et collectifs de créer des capteurs de qualité de l’air et des aides techniques accessibles.',
    story:
      'Avant les cartes électroniques ouvertes, inventer un objet connecté coûtait des milliers d’euros et nécessitait un laboratoire industriel. En publiant les schémas sous licence libre dans un petit café d’Ivrea en Italie, des enseignants ont déclenché une vague mondiale d’ateliers partagés. Dans les FabLabs et les allées du Concours Lépine, des équipes bricolent soudain des ruches connectées, des prothèses imprimées en 3D et des capteurs citoyens.',
    anecdote:
      'La carte Arduino porte tout simplement le nom du bar d’Ivrea où ses créateurs se retrouvaient le soir pour dessiner les premiers prototypes sur des serviettes en papier.',
    impact: 'Baisse drastique du coût de prototypage et naissance de milliers de FabLabs de quartier.',
    fadingClue: 'Un souvenir de capteur citoyen assemblé en une nuit.',
    tokenCost: 15,
    schematicType: 'solar',
  },
  {
    id: 'crispr-2012',
    year: 2012,
    hallId: 'communs',
    title: 'Ciseaux Moléculaires CRISPR-Cas9',
    subtitle: 'Un hasard de microbiologie devenu révolution thérapeutique',
    origin: 'Emmanuelle Charpentier, Jennifer Doudna & équipes mondiales',
    category: 'Biotechnologie',
    status: 'real',
    summary:
      'Issu de l’étude du système immunitaire bactérien, cet outil d’édition génétique précise ouvre la voie à des traitements ciblés contre des maladies génétiques rares.',
    story:
      'Tout a commencé par une curiosité en apparence modeste : comment les bactéries du yaourt se défendent-elles contre les virus ? En déchiffrant ce mécanisme naturel, Emmanuelle Charpentier et Jennifer Doudna ont compris en 2012 qu’on pouvait programmer une enzyme comme une paire de ciseaux moléculaires d’une précision inédite, offrant un espoir concret contre des maladies héréditaires jusque-là incurables.',
    anecdote:
      'Leur collaboration décisive est née d’une discussion informelle dans un café de Porto Rico lors d’un congrès scientifique en 2011.',
    impact: 'Premières thérapies validées contre la drépanocytose dès la décennie suivante.',
    fadingClue: 'Double hélice lumineuse et séquences de réparation.',
    tokenCost: 15,
    schematicType: 'dna',
  },
  {
    id: 'mrna-2020',
    year: 2020,
    hallId: 'resilience',
    title: 'Plateformes Vaccinales ARNm Modulaires',
    subtitle: 'Trente ans de persévérance scientifique au service du monde',
    origin: 'Katalin Karikó, Drew Weissman & consortiums de recherche',
    category: 'Santé publique',
    status: 'real',
    summary:
      'Des décennies de recherche fondamentale patiente ont permis de concevoir des vaccins programmables en quelques mois, puis d’accélérer l’immunothérapie personnalisée.',
    story:
      'Pendant près de trente ans, les demandes de financement de Katalin Karikó sur l’ARN messager ont été refusées les unes après les autres. En modifiant une seule brique moléculaire avec Drew Weissman pour éviter la réaction inflammatoire, ils ont rendu l’ARNm utilisable chez l’humain. En 2020, ce travail patient a permis une réponse médicale d’une rapidité sans précédent et ouvert la porte à des traitements sur mesure contre certains cancers.',
    anecdote:
      'Katalin Karikó et Drew Weissman se sont rencontrés par hasard devant la photocopieuse de leur université en 1997, où ils se disputaient l’accès aux articles scientifiques.',
    impact: 'Des millions de vies protégées et une nouvelle génération de traitements ciblés.',
    fadingClue: 'Archive médicale déjà verrouillée dans le musée.',
    tokenCost: 0,
    schematicType: 'dna',
  },
  {
    id: 'microgrid-2023',
    year: 2023,
    hallId: 'resilience',
    title: 'Micro-Réseaux Solaires & Autoconsommation Collective',
    subtitle: 'Partager le kilowatt-heure à l’échelle d’un village',
    origin: 'Coopératives énergétiques citoyennes',
    category: 'Énergie sobre',
    status: 'real',
    summary:
      'Couplés à des onduleurs intelligents et des batteries de seconde vie issues de véhicules, les micro-réseaux locaux sécurisent l’alimentation d’écoles et d’hôpitaux ruraux.',
    story:
      'Plutôt que de laisser chaque toit produire isolément, des communes et des habitants ont créé des boucles d’énergie locales. Quand l’école est fermée le dimanche, ses panneaux alimentent la boulangerie et les logements voisins ; la nuit, des batteries issues de véhicules électriques reconditionnés prennent le relais. L’énergie redevient un bien commun de proximité.',
    anecdote:
      'Dans plusieurs villages pilotes, le surplus solaire d’été finance directement l’isolation thermique des habitations les plus modestes.',
    impact: 'Autonomie énergétique locale et division par trois des pertes réseau.',
    fadingClue: 'Toitures photovoltaïques reliées en boucle de quartier.',
    tokenCost: 20,
    schematicType: 'solar',
  },
  {
    id: 'frugal-2026',
    year: 2026,
    hallId: 'resilience',
    title: 'Logiciels Frugaux & 20e Nuit de l’Info',
    subtitle: 'Coder léger, accessible et respectueux de la vie privée dès la conception',
    origin: 'Nuitudiants 2026 — 20e édition nationale',
    category: 'Numérique responsable',
    status: 'real',
    summary:
      'En 2026, la sobriété logicielle devient un standard d’ingénierie : applications sous 300 Mo de RAM, zéro pistage publicitaire et qualité continue inspirée du TPS.',
    story:
      'Pendant vingt ans, des milliers d’étudiants ont veillé du coucher au lever du soleil lors de la Nuit de l’Info pour imaginer un numérique plus humain. À la 20e édition, un basculement culturel s’affirme : la performance ne consiste plus à alourdir les sites avec des gigaoctets de scripts, mais à bâtir des expériences riches, accessibles à tous, sans traceur et capables de tourner sur un ordinateur vieux de dix ans.',
    anecdote:
      'Ce musée lui-même applique ces règles : aucune police externe, zéro cookie, schémas vectoriels purs et moins de 45 Mo de mémoire vive !',
    impact: 'Prolongation de la durée de vie de millions d’ordinateurs et smartphones existants.',
    fadingClue: 'Une nuit entière de décembre où 20 ans d’idées se rencontrent.',
    tokenCost: 15,
    schematicType: 'network',
  },
  {
    id: 'bioconcrete-2029',
    year: 2029,
    hallId: 'symbiose',
    title: 'Béton Bio-Minéralisé Auto-Cicatrisant',
    subtitle: 'Des ponts et logements qui referment leurs propres fissures',
    origin: 'Laboratoires matériaux bas-carbone (2029)',
    category: 'Architecture durable',
    status: 'projected',
    summary:
      'Des spores bactériennes inoffensives encapsulées dans un liant bas-carbone s’activent au contact de la pluie pour précipiter du calcaire et colmater chaque fissure.',
    story:
      'Dans votre souvenir de 2029, les échafaudages qui bloquaient sans cesse les vieux viaducs ont presque disparu. Inspirés par la cicatrisation des os humains, des chercheurs et maçons ont incorporé des micro-capsules minérales vivantes au cœur du béton recyclé. Dès qu’une goutte de pluie s’infiltre dans une fissure millimétrique, la paroi se referme d’elle-même en quelques jours.',
    anecdote:
      'Les architectes de 2029 laissent volontairement les veines de calcaire doré visibles, à la manière du kintsugi japonais qui sublime les réparations.',
    impact: 'Durée de vie des ouvrages doublée et baisse de 60 % des émissions liées au ciment.',
    fadingClue: 'Souvenir de 2029 qui s’estompe : parois minérales vivantes.',
    tokenCost: 20,
    schematicType: 'bio',
  },
  {
    id: 'desal-2032',
    year: 2032,
    hallId: 'symbiose',
    title: 'Dessalement Solaire Basse Pression Zéro Saumure',
    subtitle: 'De l’eau potable côtière sans perturber les écosystèmes marins',
    origin: 'Ingénieurs méditerranéens & sahéliens (2032)',
    category: 'Eau & Climat',
    status: 'projected',
    summary:
      'Des membranes graphène-cellulose alimentées directement par chaleur solaire extraient l’eau douce tout en valorisant les minéraux marins en matériaux de construction.',
    story:
      'Longtemps, dessaler l’eau de mer consommait énormément d’électricité et rejetait une saumure brûlante nocive pour les fonds marins. En 2032, un consortium d’ingénieurs du pourtour méditerranéen et d’Afrique de l’Ouest déploie des serres solaires modulaires à basse pression : le soleil évapore l’eau douce pour les cultures et les villes, tandis que le sel et le magnésium cristallisés servent à fabriquer des briques écologiques.',
    anecdote:
      'La première unité pilote a été assemblée dans un ancien chantier naval reconverti par des pêcheurs et des étudiants en thermodynamique.',
    impact: 'Accès résilient à l’eau potable pour 180 millions d’habitants côtiers.',
    fadingClue: 'Condenseurs modulaires posés le long d’un port ensoleillé.',
    tokenCost: 25,
    schematicType: 'solar',
  },
  {
    id: 'lang-2035',
    year: 2035,
    hallId: 'symbiose',
    title: 'Traducteur Hors-Ligne des Langues en Danger',
    subtitle: 'Préserver 2 400 langues humaines sur un boîtier basse consommation',
    origin: 'Linguistes communautaires & IA frugale (2035)',
    category: 'Patrimoine & Inclusion',
    status: 'projected',
    summary:
      'Des modèles vocaux compacts co-construits avec les locuteurs natifs permettent d’archiver contes, savoirs botaniques et chants sans dépendre du cloud.',
    story:
      'Au début du siècle, une langue humaine disparaissait toutes les deux semaines, emportant avec elle des savoirs uniques sur les plantes, les étoiles et la poésie. En 2035, des linguistes et développeurs créent un petit carnet vocal open-source qui fonctionne sans internet et appartient aux communautés elles-mêmes : grands-parents et enfants y enregistrent récits et chansons, faisant revivre des langues rares dans les écoles.',
    anecdote:
      'Un simple bouton physique sur le boîtier permet aux anciens de choisir si un récit reste privé au village ou partagé avec le musée mondial.',
    impact: 'Transmission intergénérationnelle vivante dans les écoles rurales.',
    fadingClue: 'Voix enregistrées dans un carnet numérique autonome.',
    tokenCost: 25,
    schematicType: 'neural',
  },
  {
    id: 'ocean-2039',
    year: 2039,
    hallId: 'horizon',
    title: 'Forêts de Kelp & Captage Carbone Régénératif',
    subtitle: 'Réparer les océans tout en créant des biomatériaux compostables',
    origin: 'Coopératives maritimes de l’Atlantique & du Pacifique (2039)',
    category: 'Biodiversité',
    status: 'projected',
    summary:
      'Des récifs d’algues géantes suivis par drones acoustiques non intrusifs restaurent les nurseries marines et fournissent des emballages 100 % biodégradables.',
    story:
      'Dans votre mémoire de 2039, les côtes autrefois désertifiées abritent de véritables cathédrales sous-marines d’algues géantes. Poussant jusqu’à trente centimètres par jour sans engrais ni eau douce, ces forêts de kelp abritent à nouveau poissons et crustacés, protègent les rivages des tempêtes et remplacent les plastiques jetables par des films marins compostables en quelques jours.',
    anecdote:
      'Les anciens chalutiers reconvertis ont baptisé leurs récoltes les « vendanges bleues » d’automne.',
    impact: 'Reconstitution mesurée de 40 % de biomasse halieutique côtière.',
    fadingClue: 'Vision floue de 2039 : rubans émeraude sous la houle.',
    tokenCost: 30,
    schematicType: 'bio',
  },
  {
    id: 'prosthetics-2042',
    year: 2042,
    hallId: 'horizon',
    title: 'Prothèses Neuro-Haptiques Open-Source',
    subtitle: 'Retrouver le toucher grâce à des capteurs imprimables et réparables',
    origin: 'Collectifs médico-sportifs & designers inclusifs (2042)',
    category: 'Santé & Sport inclusif',
    status: 'projected',
    summary:
      'Fabriquées localement et calibrées par une IA embarquée frugale, ces prothèses restituent la sensation de pression et permettent la pratique sportive de haut niveau.',
    story:
      'Vous vous souvenez de cette scène saisissante de 2042 : sur une piste d’athlétisme et des sentiers gravel, des athlètes équipés de prothèses modulaires sentent pour la première fois le grain du gravier et la chaleur du soleil sous leurs pas. Publiés en plans ouverts et réparables dans n’importe quel atelier de proximité, ces capteurs haptiques ont aboli la frontière entre haute technologie médicale et sport pour tous.',
    anecdote:
      'Un adolescent de 15 ans a contribué au capteur de pression le plus précis en adaptant un ressort issu d’un dérailleur de vélo recyclé.',
    impact: 'Accessibilité divisée par dix en coût et maintenance locale en atelier.',
    fadingClue: 'Un coureur sur piste sentant le grain du gravier.',
    tokenCost: 30,
    schematicType: 'neural',
  },
  {
    id: 'memorial-2046',
    year: 2046,
    hallId: 'horizon',
    title: 'Mémorial Optique en Verre des Savoir-Faire Humains',
    subtitle: 'L’archive millénaire que vous avez aperçue juste avant votre retour en 2026',
    origin: 'Consortium des Bibliothèques du Monde (2046)',
    category: 'Patrimoine 2046',
    status: 'projected',
    summary:
      'Gravée au laser dans du quartz recyclé, cette bibliothèque sans électricité stocke plans de réparation, partitions musicales, recettes et découvertes scientifiques pour mille ans.',
    story:
      'C’est le dernier lieu que vous avez visité en 2046 avant d’être ramené à la 20e Nuit de l’Info : une salle baignée de lumière naturelle où reposent des disques de verre de quartz recyclé. À l’intérieur de chaque disque, des millions de pages de savoirs — de la réparation d’un vélo aux symphonies, en passant par les découvertes médicales — sont gravées pour mille ans, lisibles à l’aide d’une simple loupe optique sans serveur ni batterie.',
    anecdote:
      'Sur le premier disque gravé en 2046 figurent les prénoms de milliers d’étudiants et d’artisans ayant prouvé qu’un futur sobre et joyeux était possible.',
    impact: 'La preuve vivante qu’en 2046 l’Humanité a choisi de transmettre plutôt que d’oublier.',
    fadingClue: 'Le tout dernier souvenir avant votre réveil devant la vidéo de 2026.',
    tokenCost: 35,
    schematicType: 'quantum',
  },
];
