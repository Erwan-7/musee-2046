export type HallId = 'communs' | 'resilience' | 'symbiose' | 'horizon';

export interface Exhibit {
  id: string;
  year: number;
  hallId: HallId;
  title: string;
  subtitle: string;
  origin: string;
  category: string;
  status: 'real' | 'projected';
  summary: string;
  story: string;
  anecdote: string;
  impact: string;
  fadingClue: string;
  tokenCost: number;
  schematicType: 'network' | 'dna' | 'solar' | 'bio' | 'neural' | 'quantum';
}

export interface MuseumHall {
  id: HallId;
  roman: string;
  period: string;
  title: string;
  tagline: string;
  curatorIntro: string;
  accent: string;
}

export interface BluffCard {
  id: string;
  year: number;
  title: string;
  claim: string;
  isAuthentic: boolean;
  confidenceBase: number;
  aiHint: string;
  revealExplanation: string;
  linkedHallId: HallId;
}

export interface RouletteSlice {
  id: string;
  label: string;
  hallId: HallId | 'decathlon' | 'stats';
  route: string;
  pitch: string;
  color: string;
}

export type ProductArchetype = 'simple' | 'technical';
export type UserExpertise = 'beginner' | 'expert';

export interface ProductReview {
  id: string;
  author: string;
  rating: number;
  profile: UserExpertise;
  usage: string;
  title: string;
  comment: string;
  verified: boolean;
}

export interface BikeGeometryRow {
  size: 'XS' | 'S' | 'M' | 'L' | 'XL';
  riderHeightMin: number;
  riderHeightMax: number;
  topTubeMm: number;
  reachMm: number;
  stackMm: number;
  wheelbaseMm: number;
}

export interface DecathlonProduct {
  id: string;
  archetype: ProductArchetype;
  brand: string;
  name: string;
  tagline: string;
  priceEur: number;
  rating: number;
  reviewCount: number;
  museumYear: number;
  museumSignificance: string;
  beginnerPitch: string;
  expertPitch: string;
  keyMetrics: { label: string; value: string; score: number }[];
  // Simple archetype fields
  packOptions?: { count: number; label: string; unitPrice: number; discountPct: number }[];
  careInstructions?: string[];
  // Technical archetype fields
  geometry?: BikeGeometryRow[];
  components?: { group: string; spec: string; beginnerNote: string }[];
  workshopStatus?: { available: boolean; delay: string; nextSlot: string; repairabilityIndex: number };
  secondLife?: { available: boolean; fromPriceEur: number; co2SavedKg: number; warrantyMonths: number };
  terrainScenarios?: { name: string; suitability: number; tireBar: string; note: string }[];
  recommendedAccessories?: { name: string; priceEur: number; reason: string }[];
  reviews: ProductReview[];
}

export interface AnalyticsEntry {
  path: string;
  date: string;
}

export interface AnalyticsSnapshot {
  totalVisits: number;
  byPath: Record<string, number>;
  byDate: Record<string, number>;
  lastRecorded: AnalyticsEntry | null;
  source: 'api' | 'local-session';
}
