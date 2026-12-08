export type StoreId =
  | 'ceres'
  | 'peninsula'
  | 'hagens'
  | 'lod'
  | 'holy'
  | 'wholesome'
  | 'greensoul'
  | 'specialty';

export type StorePlatform =
  | 'shopify'
  | 'ceres'
  | 'zupply'
  | 'custom'
  | 'pickup';

export type Season = 'summer' | 'autumn' | 'winter' | 'spring';

export type StorageLocation = 'fridge' | 'freezer' | 'counter' | 'pantry' | 'home_gear';

export interface StoreMetadata {
  id: StoreId;
  name: string;
  shortName: string;
  tagline: string;
  url: string;
  cartUrl: string;
  platform: StorePlatform;
  isNotForProfit?: boolean;
  deliversTo3975: boolean;
  deliveryDays: string;
  deliveryDayIndices: number[]; // 0=Sun..6=Sat
  cutoffRule: string;
  minOrderAud: number;
  deliveryFeeAud: number;
  freeDeliveryOverAud: number | null;
  halfPriceDeliveryOverAud?: number | null;
  packagingFeeAud: number;
  pickupNote?: string;
  certConfidence: string;
  accentColor: string;
}

export type FoodCategory =
  | 'meat_organs'
  | 'wild_seafood'
  | 'eggs_dairy'
  | 'fresh_produce'
  | 'berries_fruit'
  | 'pantry_seeds'
  | 'non_toxic_home'
  | 'emf_circadian';

export type MealSlot = 'lunch' | 'dinner' | 'both' | 'pantry' | 'non_food';

export interface NutrientVector {
  kcal: number;
  protein: number;
  fat: number;
  sfa: number;
  mufa: number;
  pufa: number;
  epaDhaMg: number;
  alaG: number;
  laOmega6G: number;
  carbs: number;
  fiber: number;
  vitARae: number;
  retinolUg: number;
  vitC: number;
  vitD: number;
  vitE: number;
  vitK: number;
  b1: number;
  b2: number;
  b3: number;
  b5: number;
  b6: number;
  b7: number;
  b9: number;
  b12: number;
  choline: number;
  calcium: number;
  iron: number;
  magnesium: number;
  phosphorus: number;
  potassium: number;
  sodium: number;
  zinc: number;
  copper: number;
  manganese: number;
  selenium: number;
  iodine: number;
}

export interface CatalogItem {
  id: string;
  name: string;
  storeId: StoreId;
  category: FoodCategory;
  unitLabel: string;
  edibleGramsPerUnit: number;
  priceAud: number;
  priceBasis: 'live' | 'est';
  certBadges: string[];
  sourcingNote: string;
  productUrl: string;
  shopifyVariantId?: string;
  zupplyOrderHint?: string;
  mealSlot: MealSlot;
  isFish?: boolean;
  isStrictlyOrganic: boolean;
  isFarmedSeafood?: boolean;
  isNonFood?: boolean;
  defaultCadenceWeeks: number;
  shelfLifeDays?: number; // Fresh days after delivery before quality drops
  freezerDays?: number; // Days if frozen on arrival
  storage?: StorageLocation;
  freshnessTip?: string;
  peakSeasons?: Season[]; // Melbourne Southern Hemisphere peak seasons
  bulkDiscount?: {
    minQty: number;
    discountedUnitPriceAud: number;
    label: string;
  };
  nutrientsPer100g: NutrientVector;
  isCustom?: boolean;
}

export interface CartLine {
  itemId: string;
  qtyPerOrder: number;
  cadenceWeeks: number;
  mealSlot: MealSlot;
}

export type NrvProfileId =
  | 'male_19_50'
  | 'female_19_50'
  | 'male_51_70'
  | 'female_51_70'
  | 'mixed_couple'
  | 'athlete_male';

export interface HouseholdProfile {
  profileName: string;
  peopleCount: number;
  nrvProfileId: NrvProfileId;
  dailyKcalTarget: number;
  mealsPerDay: 2 | 3;
  postcode: string;
  suburb: string;
  season: Season;
  primaryDeliveryDay: number; // 1=Mon, 3=Wed, 4=Thu, 5=Fri, 6=Sat
  enforceNoFishLunch: boolean;
  enforceStrictOrganic: boolean;
  enforceZeroFarmedSalmon: boolean;
  useBaxterPickup: boolean;
  scaleWithHousehold: boolean;
}

export interface DietPreset {
  id: string;
  name: string;
  shortLabel: string;
  badge: string;
  tagline: string;
  description: string;
  approxWeeklyAud: number;
  lines: CartLine[];
}

export interface PantryTrackerState {
  [itemId: string]: {
    stockPct: number;
    lastRestockedIso: string;
    note?: string;
  };
}

export interface OrderHistoryRecord {
  id: string;
  dateIso: string;
  weekNumber: number;
  storeId: StoreId;
  storeName: string;
  totalAud: number;
  deliveryAud: number;
  itemCount: number;
  summary: string;
}

export interface NutrientSpec {
  key: keyof NutrientVector;
  label: string;
  unit: string;
  group: 'vitamin' | 'mineral' | 'lipid_fiber';
  target: number;
  targetType: 'RDI' | 'AI' | 'SDT';
  ul: number | null;
  ulNote?: string;
}

export interface EmfChecklistItem {
  id: string;
  title: string;
  zone: 'sleep' | 'workstation' | 'home_network' | 'circadian';
  impact: 'Critical (90%+ RF Cut)' | 'High' | 'Medium';
  costLabel: string;
  description: string;
  linkedItemId?: string;
}
