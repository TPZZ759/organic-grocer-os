export type StoreId =
  | 'ceres'
  | 'peninsula'
  | 'hagens'
  | 'lod'
  | 'holy'
  | 'wholesome'
  | 'greensoul'
  | 'biome'
  | 'partandparcel'
  | 'sprayfree'
  | 'featherandbone'
  | 'dirtyclean'
  | 'specialty';

export type StorePlatform =
  | 'shopify'
  | 'ceres'
  | 'zupply'
  | 'woocommerce'
  | 'custom'
  | 'pickup';

export type Season = 'summer' | 'autumn' | 'winter' | 'spring';

export type StorageLocation = 'fridge' | 'freezer' | 'counter' | 'pantry' | 'home_care';

export type AuState = 'VIC' | 'NSW' | 'ACT' | 'QLD' | 'WA' | 'SA' | 'TAS' | 'NT' | 'NATIONAL';

export type DistributorCategory =
  | 'produce'
  | 'meat'
  | 'seafood'
  | 'dairy_eggs'
  | 'pantry'
  | 'non_toxic_home';

export interface AustraliaDistributor {
  id: string;
  name: string;
  state: AuState;
  hqCity: string;
  hqLat: number;
  hqLng: number;
  deliveryRadiusKm: number;
  deliveryZones: string;
  categories: DistributorCategory[];
  certifications: string[];
  isNotForProfit: boolean;
  deliveryDays: string;
  cutoff: string;
  minOrderAud: number | null;
  deliveryFeeAud: number | null;
  freeDeliveryOverAud: number | null;
  url: string;
  platform: string;
  highlights: string;
  linkedStoreId?: StoreId;
}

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
  deliveryDayIndices: number[];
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
  | 'bakery_grains'
  | 'pantry_seeds'
  | 'non_toxic_home';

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

export type FodmapLevel = 'low' | 'moderate' | 'high' | 'na';

export interface FodmapProfile {
  level: FodmapLevel;
  triggers: string[];
  safeServeNote: string;
}

export interface LiveItemStatus {
  priceAud: number;
  inStock: boolean;
  checkedAtIso: string;
  priceChangedFrom?: number;
  variantId?: string;
}

export interface ProductResearchDossier {
  farmOrBrandOrigin: string;
  certificationDetails: string;
  fullIngredients: string;
  toxinsConfirmedAbsent: string[];
  whyOrganicOrPurityRisk?: string;
  prepAndUseTip?: string;
  auditNote?: string;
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
  imageUrl?: string;
  certBadges: string[];
  sourcingNote: string;
  research?: ProductResearchDossier;
  productUrl: string;
  shopifyVariantId?: string;
  ceresSlug?: string;
  zupplyOrderHint?: string;
  mealSlot: MealSlot;
  isFish?: boolean;
  isStrictlyOrganic: boolean;
  isFarmedSeafood?: boolean;
  isNonFood?: boolean;
  defaultCadenceWeeks: number;
  shelfLifeDays?: number;
  freezerDays?: number;
  storage?: StorageLocation;
  freshnessTip?: string;
  peakSeasons?: Season[];
  fodmap?: FodmapProfile;
  inStock?: boolean;
  lastSyncedIso?: string;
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
  userLat: number;
  userLng: number;
  season: Season;
  primaryDeliveryDay: number;
  enforceNoFishLunch: boolean;
  enforceStrictOrganic: boolean;
  enforceZeroFarmedSalmon: boolean;
  enforceLowFodmap?: boolean;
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
