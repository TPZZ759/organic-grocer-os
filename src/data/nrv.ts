import type { NrvProfileId, NutrientSpec } from '../types';

export interface NrvProfileMeta {
  id: NrvProfileId;
  label: string;
  shortLabel: string;
  description: string;
  defaultKcal: number;
  proteinTargetG: number;
  specs: NutrientSpec[];
}

function buildNrvSpecs(opts: {
  fiber: number;
  epaDha: number;
  ala: number;
  vitA: number;
  vitD: number;
  vitE: number;
  vitK: number;
  b1: number;
  b2: number;
  b3: number;
  b5: number;
  b6: number;
  b7: number;
  choline: number;
  calcium: number;
  iron: number;
  magnesium: number;
  potassium: number;
  zinc: number;
  copper: number;
  manganese: number;
  selenium: number;
}): NutrientSpec[] {
  return [
    { key: 'fiber', label: 'Dietary Fibre', unit: 'g', group: 'lipid_fiber', target: opts.fiber, targetType: 'AI', ul: null },
    { key: 'epaDhaMg', label: 'EPA + DHA (LC Ω-3)', unit: 'mg', group: 'lipid_fiber', target: opts.epaDha, targetType: 'SDT', ul: 3000, ulNote: 'NHMRC SDT for chronic disease prevention (AI is 160/90 mg)' },
    { key: 'alaG', label: 'ALA (Plant Ω-3)', unit: 'g', group: 'lipid_fiber', target: opts.ala, targetType: 'AI', ul: null },

    { key: 'vitARae', label: 'Vitamin A (RAE)', unit: 'µg', group: 'vitamin', target: opts.vitA, targetType: 'RDI', ul: null, ulNote: 'UL applies to Preformed Retinol only (3,000 µg/d)' },
    { key: 'retinolUg', label: 'Preformed Retinol (UL Guard)', unit: 'µg', group: 'vitamin', target: 1, targetType: 'AI', ul: 3000, ulNote: 'Keep safely under 3,000 µg/day UL (especially during pregnancy)' },
    { key: 'vitC', label: 'Vitamin C', unit: 'mg', group: 'vitamin', target: 45, targetType: 'RDI', ul: 1000, ulNote: '1,000 mg prudent upper intake' },
    { key: 'vitD', label: 'Vitamin D', unit: 'µg', group: 'vitamin', target: opts.vitD, targetType: 'AI', ul: 80, ulNote: 'NHMRC AI (1 µg = 40 IU); winter clinical target often 15 µg' },
    { key: 'vitE', label: 'Vitamin E (α-TE)', unit: 'mg', group: 'vitamin', target: opts.vitE, targetType: 'AI', ul: 300 },
    { key: 'vitK', label: 'Vitamin K (K1+K2)', unit: 'µg', group: 'vitamin', target: opts.vitK, targetType: 'AI', ul: null },
    { key: 'b1', label: 'Vitamin B1 (Thiamin)', unit: 'mg', group: 'vitamin', target: opts.b1, targetType: 'RDI', ul: null },
    { key: 'b2', label: 'Vitamin B2 (Riboflavin)', unit: 'mg', group: 'vitamin', target: opts.b2, targetType: 'RDI', ul: null },
    { key: 'b3', label: 'Vitamin B3 (Niacin)', unit: 'mg', group: 'vitamin', target: opts.b3, targetType: 'RDI', ul: null },
    { key: 'b5', label: 'Vitamin B5 (Pantothenic)', unit: 'mg', group: 'vitamin', target: opts.b5, targetType: 'AI', ul: null },
    { key: 'b6', label: 'Vitamin B6', unit: 'mg', group: 'vitamin', target: opts.b6, targetType: 'RDI', ul: 50 },
    { key: 'b7', label: 'Vitamin B7 (Biotin)', unit: 'µg', group: 'vitamin', target: opts.b7, targetType: 'AI', ul: null },
    { key: 'b9', label: 'Folate (B9 DFE)', unit: 'µg', group: 'vitamin', target: 400, targetType: 'RDI', ul: null, ulNote: '1,000 µg UL applies to synthetic folic acid only' },
    { key: 'b12', label: 'Vitamin B12', unit: 'µg', group: 'vitamin', target: 2.4, targetType: 'RDI', ul: null },
    { key: 'choline', label: 'Choline', unit: 'mg', group: 'vitamin', target: opts.choline, targetType: 'AI', ul: 3500 },

    { key: 'calcium', label: 'Calcium', unit: 'mg', group: 'mineral', target: opts.calcium, targetType: 'RDI', ul: 2500 },
    { key: 'iron', label: 'Iron', unit: 'mg', group: 'mineral', target: opts.iron, targetType: 'RDI', ul: 45 },
    { key: 'magnesium', label: 'Magnesium', unit: 'mg', group: 'mineral', target: opts.magnesium, targetType: 'RDI', ul: null, ulNote: '350 mg UL applies to supplemental Mg only (food Mg has no UL)' },
    { key: 'phosphorus', label: 'Phosphorus', unit: 'mg', group: 'mineral', target: 1000, targetType: 'RDI', ul: 4000 },
    { key: 'potassium', label: 'Potassium', unit: 'mg', group: 'mineral', target: opts.potassium, targetType: 'AI', ul: null },
    { key: 'sodium', label: 'Sodium (Food Base)', unit: 'mg', group: 'mineral', target: 460, targetType: 'AI', ul: 2000, ulNote: 'NHMRC SDT < 2,000 mg/day (active/low-carb needs vary)' },
    { key: 'zinc', label: 'Zinc', unit: 'mg', group: 'mineral', target: opts.zinc, targetType: 'RDI', ul: 40 },
    { key: 'copper', label: 'Copper', unit: 'mg', group: 'mineral', target: opts.copper, targetType: 'AI', ul: 10 },
    { key: 'manganese', label: 'Manganese', unit: 'mg', group: 'mineral', target: opts.manganese, targetType: 'AI', ul: 11, ulNote: 'US NAM UL = 11 mg/day' },
    { key: 'selenium', label: 'Selenium', unit: 'µg', group: 'mineral', target: opts.selenium, targetType: 'RDI', ul: 400, ulNote: 'Watch Brazil nuts! 2 nuts/day can spike near or over 400 µg UL' },
    { key: 'iodine', label: 'Iodine', unit: 'µg', group: 'mineral', target: 150, targetType: 'RDI', ul: 1100, ulNote: 'Use Dulse (not Kelp) to stay safely under 1,100 µg UL' },
  ];
}

export const NRV_PROFILES: Record<NrvProfileId, NrvProfileMeta> = {
  male_19_50: {
    id: 'male_19_50',
    label: 'Adult Male (19–50y)',
    shortLabel: 'Male 19–50',
    description: 'NHMRC Australia/NZ NRVs (31–50y Mg 420 mg, K 3,800 mg, Zn 14 mg, Fe 8 mg)',
    defaultKcal: 2100,
    proteinTargetG: 95,
    specs: buildNrvSpecs({
      fiber: 30, epaDha: 610, ala: 1.3, vitA: 900, vitD: 5, vitE: 10, vitK: 70,
      b1: 1.2, b2: 1.3, b3: 16, b5: 6, b6: 1.3, b7: 30, choline: 550,
      calcium: 1000, iron: 8, magnesium: 420, potassium: 3800, zinc: 14, copper: 1.7, manganese: 5.5, selenium: 70,
    }),
  },
  female_19_50: {
    id: 'female_19_50',
    label: 'Adult Female (19–50y)',
    shortLabel: 'Female 19–50',
    description: 'NHMRC Australia/NZ NRVs (pre-menopausal Iron 18 mg, Mg 320 mg, K 2,800 mg, Zn 8 mg)',
    defaultKcal: 1800,
    proteinTargetG: 80,
    specs: buildNrvSpecs({
      fiber: 25, epaDha: 430, ala: 0.8, vitA: 700, vitD: 5, vitE: 7, vitK: 60,
      b1: 1.1, b2: 1.1, b3: 14, b5: 4, b6: 1.3, b7: 25, choline: 425,
      calcium: 1000, iron: 18, magnesium: 320, potassium: 2800, zinc: 8, copper: 1.2, manganese: 5.0, selenium: 60,
    }),
  },
  mixed_couple: {
    id: 'mixed_couple',
    label: 'Strictest M+F Combined (Universal)',
    shortLabel: 'Universal M+F',
    description: 'Simultaneously clears 100% of BOTH Male (K 3,800 / Mg 420 / Zn 14) & Female (Fe 18 mg) NRVs',
    defaultKcal: 1950,
    proteinTargetG: 95,
    specs: buildNrvSpecs({
      fiber: 30, epaDha: 610, ala: 1.3, vitA: 900, vitD: 5, vitE: 10, vitK: 70,
      b1: 1.2, b2: 1.3, b3: 16, b5: 6, b6: 1.3, b7: 30, choline: 550,
      calcium: 1000, iron: 18, magnesium: 420, potassium: 3800, zinc: 14, copper: 1.7, manganese: 5.5, selenium: 70,
    }),
  },
  male_51_70: {
    id: 'male_51_70',
    label: 'Adult Male (51–70y)',
    shortLabel: 'Male 51–70',
    description: 'NHMRC 51–70y Male NRVs (Vitamin D AI 10 µg, B6 1.7 mg)',
    defaultKcal: 2000,
    proteinTargetG: 95,
    specs: buildNrvSpecs({
      fiber: 30, epaDha: 610, ala: 1.3, vitA: 900, vitD: 10, vitE: 10, vitK: 70,
      b1: 1.2, b2: 1.3, b3: 16, b5: 6, b6: 1.7, b7: 30, choline: 550,
      calcium: 1000, iron: 8, magnesium: 420, potassium: 3800, zinc: 14, copper: 1.7, manganese: 5.5, selenium: 70,
    }),
  },
  female_51_70: {
    id: 'female_51_70',
    label: 'Adult Female (51–70y)',
    shortLabel: 'Female 51–70',
    description: 'NHMRC 51–70y Female NRVs (Calcium 1,300 mg, Vit D 10 µg, Iron 8 mg, B6 1.5 mg)',
    defaultKcal: 1750,
    proteinTargetG: 80,
    specs: buildNrvSpecs({
      fiber: 25, epaDha: 430, ala: 0.8, vitA: 700, vitD: 10, vitE: 7, vitK: 60,
      b1: 1.1, b2: 1.1, b3: 14, b5: 4, b6: 1.5, b7: 25, choline: 425,
      calcium: 1300, iron: 8, magnesium: 320, potassium: 2800, zinc: 8, copper: 1.2, manganese: 5.0, selenium: 60,
    }),
  },
  athlete_male: {
    id: 'athlete_male',
    label: 'Active / Strength Athlete',
    shortLabel: 'Athlete',
    description: 'Elevated targets for heavy training (135 g protein, 2,600 kcal, Mg 450 mg, K 4,200 mg)',
    defaultKcal: 2600,
    proteinTargetG: 135,
    specs: buildNrvSpecs({
      fiber: 35, epaDha: 1000, ala: 1.6, vitA: 900, vitD: 10, vitE: 12, vitK: 70,
      b1: 1.4, b2: 1.6, b3: 18, b5: 6, b6: 1.7, b7: 30, choline: 550,
      calcium: 1100, iron: 10, magnesium: 450, potassium: 4200, zinc: 15, copper: 1.7, manganese: 5.5, selenium: 70,
    }),
  },
};

export const NRV_PROFILE_LIST = Object.values(NRV_PROFILES);
