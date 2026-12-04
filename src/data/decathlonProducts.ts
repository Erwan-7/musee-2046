import type { DecathlonProduct } from '../types/museum';

/**
 * Decathlon Smart Description (Caméléon) Dataset — modeled directly on the challenge's
 * contrasting Van Rysel everyday socks vs ultra-technical Van Rysel Gravel bike.
 */
export const DECATHLON_PRODUCTS: DecathlonProduct[] = [
  {
    id: 'van-rysel-socks-rcr',
    archetype: 'simple',
    brand: 'Van Rysel — Decathlon',
    name: 'Chaussettes Vélo Route & Gravel RCR 500',
    tagline: 'L’essentiel textile haute durabilité — 28 g d’ingénierie anti-ampoules au quotidien.',
    priceEur: 9.99,
    rating: 4.7,
    reviewCount: 418,
    museumYear: 2024,
    museumSignificance:
      'Exposées dans l’Aile Ingénierie Sportive comme preuve qu’un objet simple du quotidien bénéficie autant de l’éco-conception qu’un prototype de compétition.',
    beginnerPitch:
      'Enfilez-les et oubliez vos pieds : elles évacuent la transpiration, ne glissent pas dans la chaussure et résistent à plus de 150 lavages sans se détendre.',
    expertPitch:
      'Tricotage double zone polyamide recyclé (68%) / élasthanne calibré, zone mesh dorsale 190 g/m² à transfert capillaire rapide, renfort talon-pointe anti-abrasion et bande de maintien médio-pied sans couture.',
    keyMetrics: [
      { label: 'Résistance à l’abrasion', value: '94 / 100', score: 94 },
      { label: 'Respirabilité mesh', value: '91 / 100', score: 91 },
      { label: 'Maintien sans compression', value: '89 / 100', score: 89 },
    ],
    packOptions: [
      { count: 1, label: '1 paire (Essai)', unitPrice: 9.99, discountPct: 0 },
      { count: 3, label: 'Lot de 3 paires (Semaine)', unitPrice: 8.49, discountPct: 15 },
      { count: 5, label: 'Lot de 5 paires (Club / Endurance)', unitPrice: 7.49, discountPct: 25 },
    ],
    careInstructions: [
      'Lavage machine 30 °C sur l’envers — pas de sèche-linge pour préserver l’élasthanne.',
      'Séchage air libre en moins de 45 minutes.',
      'Garantie 2 ans + collecte textile fin de vie en magasin Decathlon.',
    ],
    recommendedAccessories: [
      { name: 'Bidon Van Rysel 650 ml sans BPA', priceEur: 4.99, reason: 'Complète une sortie estivale légère' },
      { name: 'Couvre-chaussures pluie 500', priceEur: 24.99, reason: 'Garde les pieds secs sous averses' },
    ],
    reviews: [
      {
        id: 'rev-s1',
        author: 'Camille D.',
        rating: 5,
        profile: 'beginner',
        usage: 'Vélotaf & balades week-end',
        title: 'Super confortables dès la première sortie',
        comment: 'Aucune couture qui frotte, faciles à laver et le lot de 3 revient vraiment pas cher.',
        verified: true,
      },
      {
        id: 'rev-s2',
        author: 'Nolan R.',
        rating: 5,
        profile: 'expert',
        usage: 'Gran Fondo 140 km / 28 °C',
        title: 'Excellent transfert d’humidité et maintien tige haute',
        comment: 'La bande médio-pied évite tout glissement en danseuse et le mesh supérieur sèche vite après passage d’eau.',
        verified: true,
      },
      {
        id: 'rev-s3',
        author: 'Sonia M.',
        rating: 4,
        profile: 'beginner',
        usage: 'Home-trainer & sorties 30 km',
        title: 'Très bon rapport qualité-prix',
        comment: 'Ne serrent pas les mollets et gardent leur élasticité après 40 lavages.',
        verified: true,
      },
      {
        id: 'rev-s4',
        author: 'Théo V.',
        rating: 4,
        profile: 'expert',
        usage: 'Gravel engagé 80 km',
        title: 'Bonne tenue abrasion sur talon',
        comment: 'Renfort pointe efficace dans des chaussures rigides carbone, hauteur 17 cm conforme UCI.',
        verified: false,
      },
    ],
  },
  {
    id: 'van-rysel-gravel-af',
    archetype: 'technical',
    brand: 'Van Rysel — Decathlon',
    name: 'Vélo Gravel Van Rysel GRVL AF APEX 1x12',
    tagline: 'Châssis aluminium hydroformé + fourche carbone — conçu à Lille pour rouler de l’asphalte aux pistes.',
    priceEur: 1499.0,
    rating: 4.8,
    reviewCount: 164,
    museumYear: 2026,
    museumSignificance:
      'Artefact phare de l’ingénierie cycliste modulaire : cadre réparable, standards ouverts, compatibilité bikepacking intégrale et cycle Seconde Vie.',
    beginnerPitch:
      'Un seul vélo polyvalent pour tout faire : stable sur les chemins de gravier, rapide sur la route, freins rassurants sous la pluie et un seul levier de vitesse ultra-simple à comprendre.',
    expertPitch:
      'Cadre aluminium 6061 T6 double-butted (1 650 g en M), fourche full carbone 12x100 mm, groupe mono-plateau SRAM Apex Eagle 1x12 (40T x 11–50T), freinage hydraulique flat-mount 160 mm, dégagement pneumatique jusqu’à 45 mm tubeless-ready.',
    keyMetrics: [
      { label: 'Indice de réparabilité', value: '9.2 / 10', score: 92 },
      { label: 'Polyvalence route / pistes', value: '95 / 100', score: 95 },
      { label: 'Rendement transmission 1x12', value: '90 / 100', score: 90 },
    ],
    geometry: [
      { size: 'XS', riderHeightMin: 155, riderHeightMax: 165, topTubeMm: 525, reachMm: 372, stackMm: 545, wheelbaseMm: 1018 },
      { size: 'S', riderHeightMin: 166, riderHeightMax: 173, topTubeMm: 542, reachMm: 382, stackMm: 562, wheelbaseMm: 1030 },
      { size: 'M', riderHeightMin: 174, riderHeightMax: 181, topTubeMm: 558, reachMm: 392, stackMm: 580, wheelbaseMm: 1042 },
      { size: 'L', riderHeightMin: 182, riderHeightMax: 189, topTubeMm: 575, reachMm: 403, stackMm: 602, wheelbaseMm: 1056 },
      { size: 'XL', riderHeightMin: 190, riderHeightMax: 200, topTubeMm: 594, reachMm: 414, stackMm: 624, wheelbaseMm: 1072 },
    ],
    components: [
      {
        group: 'Transmission',
        spec: 'SRAM Apex 1x12 — Plateau 40 dents / Cassette 11–50T',
        beginnerNote: 'Un seul levier à droite : impossible de croiser la chaîne, et assez souple pour grimper des côtes raides.',
      },
      {
        group: 'Freinage',
        spec: 'Disques hydrauliques SRAM Apex 160 mm avant / arrière',
        beginnerNote: 'Freinage puissant et progressif d’un seul doigt, même sous la pluie ou dans la boue.',
      },
      {
        group: 'Roues & Pneus',
        spec: 'Jantes Tubeless Ready 23c • Pneus Hutchinson Touareg 700x40 (dégagement 45 mm)',
        beginnerNote: 'Pneus larges qui absorbent les vibrations des chemins tout en restant rapides sur bitume.',
      },
      {
        group: 'Points d’ancrage',
        spec: '3 porte-bidons, inserts fourche 3 kg/côté, œillets porte-bagages & garde-boue',
        beginnerNote: 'Prêt pour fixer des sacoches de voyage ou des garde-boue pour aller au travail.',
      },
    ],
    workshopStatus: {
      available: true,
      delay: 'Montage & réglage couple offert en 48h',
      nextSlot: 'Demain 10h30 — Atelier Decathlon (Révision 6 mois incluse)',
      repairabilityIndex: 9.2,
    },
    secondLife: {
      available: true,
      fromPriceEur: 1149,
      co2SavedKg: 118,
      warrantyMonths: 24,
    },
    terrainScenarios: [
      {
        name: 'Gravier roulant & pistes forestières',
        suitability: 98,
        tireBar: '2.6 – 3.0 bar (Tubeless)',
        note: 'Terrain de prédilection : géométrie stable (empattement long) et filtration de la fourche carbone.',
      },
      {
        name: 'Bikepacking multi-jours (sacoches 12 kg)',
        suitability: 93,
        tireBar: '3.2 – 3.5 bar',
        note: 'Développement 40x50 idéal chargé en col + inserts fourche et triangle avant spacieux.',
      },
      {
        name: 'Vélotaf 4 saisons & bitume rapide',
        suitability: 87,
        tireBar: '3.6 – 4.0 bar',
        note: 'Freins hydrauliques rassurants et œillets garde-boue natifs.',
      },
    ],
    recommendedAccessories: [
      { name: 'Sacoche de cadre Gravel IPX6 4L', priceEur: 49.99, reason: 'Étanche, exploitant le triangle avant du GRVL AF' },
      { name: 'Pompe à pied manomètre basse pression', priceEur: 34.99, reason: 'Indispensable pour ajuster précisément 2.6–3.8 bar' },
      { name: 'Kit réparation Tubeless + mèches', priceEur: 14.99, reason: 'Réparation en 60 secondes sur piste' },
    ],
    reviews: [
      {
        id: 'rev-g1',
        author: 'Lucas B.',
        rating: 5,
        profile: 'expert',
        usage: 'Ultra-gravel 220 km / D+ 3200 m',
        title: 'Géométrie équilibrée et dégagement 45 mm précieux',
        comment: 'Passé en tubeless 42 mm à 2.5 bar : le reach de 392 mm en M offre un excellent compromis stabilité/relance, et le 40x50 passe partout.',
        verified: true,
      },
      {
        id: 'rev-g2',
        author: 'Claire H.',
        rating: 5,
        profile: 'beginner',
        usage: 'Premier gravel — chemins de halage et vacances',
        title: 'Rassurant dès les premiers kilomètres',
        comment: 'Je craignais le cintre route mais il est super stable. Le mono-plateau simplifie vraiment la vie en montée !',
        verified: true,
      },
      {
        id: 'rev-g3',
        author: 'Mehdi K.',
        rating: 5,
        profile: 'expert',
        usage: 'Bikepacking Pyrénées (Seconde Vie)',
        title: 'Acheté en Seconde Vie, révisé impeccablement à l’atelier',
        comment: 'Cadre standard BSA fileté facile à entretenir soi-même, zéro craquement après 1 800 km.',
        verified: true,
      },
      {
        id: 'rev-g4',
        author: 'Élodie P.',
        rating: 4,
        profile: 'beginner',
        usage: 'Vélotaf 18 km/jour',
        title: 'Freinage top sous la pluie',
        comment: 'L’atelier m’a monté les garde-boue à la livraison, très pratique au quotidien.',
        verified: true,
      },
    ],
  },
];

export function recommendBikeSize(heightCm: number): 'XS' | 'S' | 'M' | 'L' | 'XL' {
  if (heightCm <= 165) return 'XS';
  if (heightCm <= 173) return 'S';
  if (heightCm <= 181) return 'M';
  if (heightCm <= 189) return 'L';
  return 'XL';
}
