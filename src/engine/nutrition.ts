import type {
  CartLine,
  CatalogItem,
  HouseholdProfile,
  NutrientSpec,
  NutrientVector,
  StoreId,
} from '../types';
import { emptyNutrients } from '../data/catalog';
import { NRV_PROFILES } from '../data/nrv';
import { STORES } from '../data/stores';
import { getItemFodmap } from './fodmap';

export interface StoreOrderSummary {
  storeId: StoreId;
  lines: {
    line: CartLine;
    item: CatalogItem;
    scaledQtyPerOrder: number;
    unitPriceEffective: number;
    orderLineTotal: number;
    weeklyAmortizedAud: number;
    dueThisWeek: boolean;
  }[];
  weeklyAmortizedFoodAud: number;
  weeklyAmortizedDeliveryAud: number;
  thisWeekFoodAud: number;
  thisWeekDeliveryAud: number;
  thisWeekPackagingAud: number;
  thisWeekTotalAud: number;
  amountToFreeDelivery: number | null;
  meetsMinOrderThisWeek: boolean;
  hasItemsDueThisWeek: boolean;
}

export interface NutrientAuditRow {
  spec: NutrientSpec;
  dailyValue: number;
  pctNrv: number;
  pctUl: number | null;
  status: 'optimal' | 'borderline' | 'deficient' | 'ul_caution' | 'ul_breach';
}

export interface SafetyAlert {
  id: string;
  severity: 'danger' | 'warning' | 'info';
  title: string;
  detail: string;
  fixAction?: {
    label: string;
    type: 'remove_item' | 'swap_item' | 'add_item' | 'move_to_dinner';
    targetItemId: string;
    replacementItemId?: string;
    qty?: number;
    cadenceWeeks?: number;
  };
}

export interface BasketAnalysis {
  perPersonDaily: NutrientVector;
  lunchDaily: NutrientVector;
  dinnerDaily: NutrientVector;
  storeSummaries: StoreOrderSummary[];
  weeklyAmortizedFoodAud: number;
  weeklyAmortizedNonFoodAud: number;
  weeklyAmortizedDeliveryAud: number;
  weeklyAmortizedTotalAud: number;
  perPersonWeeklyTotalAud: number;
  costPerMealAud: number;
  costPer100gProteinAud: number;
  thisWeekCashflowAud: number;
  nrvRows: NutrientAuditRow[];
  nrvMetCount: number;
  nrvTotalCount: number;
  ulBreachCount: number;
  omega6To3Ratio: number;
  caToPRatio: number;
  znToCuRatio: number;
  purityScore: number;
  safetyAlerts: SafetyAlert[];
  spoilageTimeline: {
    urgentDays1to3: { item: CatalogItem; shelfDays: number }[];
    midWeekDays4to6: { item: CatalogItem; shelfDays: number }[];
    longLifeAndFreezer: { item: CatalogItem; shelfDays: number }[];
  };
  seasonalAlignmentPct: number;
  offSeasonItems: CatalogItem[];
}

function addScaledNutrients(
  target: NutrientVector,
  per100g: NutrientVector,
  grams: number
): void {
  const factor = grams / 100;
  (Object.keys(target) as (keyof NutrientVector)[]).forEach((k) => {
    target[k] += per100g[k] * factor;
  });
}

export function isDueInWeek(cadenceWeeks: number, weekNumber: number): boolean {
  const rounded = Math.max(1, Math.round(cadenceWeeks));
  return (weekNumber - 1) % rounded === 0;
}

export function computeStoreShipping(
  storeId: StoreId,
  subtotalAud: number,
  useBaxterPickup: boolean
): { delivery: number; packaging: number; toFree: number | null; meetsMin: boolean } {
  if (subtotalAud <= 0) {
    return { delivery: 0, packaging: 0, toFree: null, meetsMin: true };
  }
  const store = STORES[storeId];
  const meetsMin = subtotalAud >= store.minOrderAud;
  const packaging = store.packagingFeeAud;

  if (storeId === 'peninsula' && useBaxterPickup) {
    return { delivery: 0, packaging: 0, toFree: 0, meetsMin: true };
  }

  if (store.freeDeliveryOverAud !== null) {
    if (subtotalAud >= store.freeDeliveryOverAud) {
      return { delivery: 0, packaging, toFree: 0, meetsMin };
    }
    return {
      delivery: store.deliveryFeeAud,
      packaging,
      toFree: Math.max(0, store.freeDeliveryOverAud - subtotalAud),
      meetsMin,
    };
  }

  if (store.halfPriceDeliveryOverAud && subtotalAud >= store.halfPriceDeliveryOverAud) {
    return { delivery: store.deliveryFeeAud / 2, packaging, toFree: null, meetsMin };
  }

  return { delivery: store.deliveryFeeAud, packaging, toFree: null, meetsMin };
}

export function analyzeBasket(
  lines: CartLine[],
  catalogMap: Record<string, CatalogItem>,
  profile: HouseholdProfile,
  weekNumber: number
): BasketAnalysis {
  const people = Math.max(1, profile.peopleCount);
  const scaleFactor = profile.scaleWithHousehold ? people : 1;

  const perPersonDaily = emptyNutrients();
  const lunchDaily = emptyNutrients();
  const dinnerDaily = emptyNutrients();

  const byStore = new Map<StoreId, StoreOrderSummary['lines']>();
  let weeklyAmortizedFoodAud = 0;
  let weeklyAmortizedNonFoodAud = 0;

  const safetyAlerts: SafetyAlert[] = [];
  const urgentDays1to3: { item: CatalogItem; shelfDays: number }[] = [];
  const midWeekDays4to6: { item: CatalogItem; shelfDays: number }[] = [];
  const longLifeAndFreezer: { item: CatalogItem; shelfDays: number }[] = [];
  const offSeasonItems: CatalogItem[] = [];
  let produceSeasonalChecked = 0;
  let produceInSeason = 0;

  let nonOrganicCount = 0;
  let farmedSeafoodCount = 0;

  for (const line of lines) {
    const item = catalogMap[line.itemId];
    if (!item || line.qtyPerOrder <= 0) continue;

    // Non-food household items scale gently with household size
    const lineScale = item.isNonFood
      ? Math.max(1, Math.ceil(scaleFactor * 0.7))
      : scaleFactor;

    const scaledQty = Number((line.qtyPerOrder * lineScale).toFixed(2));
    const unitPriceEffective =
      item.bulkDiscount && scaledQty >= item.bulkDiscount.minQty
        ? item.bulkDiscount.discountedUnitPriceAud
        : item.priceAud;

    const orderLineTotal = scaledQty * unitPriceEffective;
    const cadence = Math.max(0.5, line.cadenceWeeks);
    const weeklyAmortized = orderLineTotal / cadence;
    const dueThisWeek = isDueInWeek(cadence, weekNumber);

    if (item.isNonFood) {
      weeklyAmortizedNonFoodAud += weeklyAmortized;
    } else {
      weeklyAmortizedFoodAud += weeklyAmortized;
    }

    if (!byStore.has(item.storeId)) {
      byStore.set(item.storeId, []);
    }
    byStore.get(item.storeId)!.push({
      line,
      item,
      scaledQtyPerOrder: scaledQty,
      unitPriceEffective,
      orderLineTotal,
      weeklyAmortizedAud: weeklyAmortized,
      dueThisWeek,
    });

    // Hard rule & purity checks
    if (!item.isStrictlyOrganic) nonOrganicCount++;
    if (item.isFarmedSeafood) {
      farmedSeafoodCount++;
      if (profile.enforceZeroFarmedSalmon) {
        safetyAlerts.push({
          id: `farmed_${item.id}`,
          severity: 'danger',
          title: `Farmed Seafood Violation: ${item.name}`,
          detail: 'Farmed Atlantic/aquaculture salmon violates your strict Wild-Caught Seafood constraint.',
          fixAction: {
            label: 'Swap to MSC Wild Sardines',
            type: 'swap_item',
            targetItemId: item.id,
            replacementItemId: 'ceres_wild_sardines',
            qty: 2,
            cadenceWeeks: 1,
          },
        });
      }
    }

    if (item.isFish && line.mealSlot === 'lunch' && profile.enforceNoFishLunch) {
      safetyAlerts.push({
        id: `fish_lunch_${item.id}`,
        severity: 'danger',
        title: `Hard Rule Violation: Fish Assigned to Lunch (${item.name})`,
        detail: 'Your hard rule states: NO fish for lunch. Fish must be dinner-only (2 nights/week).',
        fixAction: {
          label: 'Move to Dinner Slot',
          type: 'move_to_dinner',
          targetItemId: item.id,
        },
      });
    }

    // Freshness & spoilage classification (food items only)
    if (!item.isNonFood && item.shelfLifeDays !== undefined) {
      const shelfDays = item.shelfLifeDays;
      if (item.storage === 'freezer' && item.freezerDays && item.freezerDays > 30) {
        longLifeAndFreezer.push({ item, shelfDays });
      } else if (shelfDays <= 3) {
        urgentDays1to3.push({ item, shelfDays });
      } else if (shelfDays <= 6) {
        midWeekDays4to6.push({ item, shelfDays });
      } else {
        longLifeAndFreezer.push({ item, shelfDays });
      }
    }

    // Seasonality check on fresh produce & fresh berries
    if (
      (item.category === 'fresh_produce' || item.category === 'berries_fruit') &&
      item.storage !== 'freezer' &&
      item.peakSeasons
    ) {
      produceSeasonalChecked++;
      if (item.peakSeasons.includes(profile.season)) {
        produceInSeason++;
      } else {
        offSeasonItems.push(item);
      }
    }

    // Nutrition accumulation (per person, per day)
    if (!item.isNonFood && item.edibleGramsPerUnit > 0) {
      const weeklyGramsPerPerson = (scaledQty / people) * (item.edibleGramsPerUnit / cadence);
      const dailyGramsPerPerson = weeklyGramsPerPerson / 7;
      addScaledNutrients(perPersonDaily, item.nutrientsPer100g, dailyGramsPerPerson);

      if (line.mealSlot === 'lunch') {
        addScaledNutrients(lunchDaily, item.nutrientsPer100g, dailyGramsPerPerson);
      } else if (line.mealSlot === 'dinner') {
        addScaledNutrients(dinnerDaily, item.nutrientsPer100g, dailyGramsPerPerson);
      } else {
        // 'both' or 'pantry' split 40% lunch / 60% dinner
        addScaledNutrients(lunchDaily, item.nutrientsPer100g, dailyGramsPerPerson * 0.4);
        addScaledNutrients(dinnerDaily, item.nutrientsPer100g, dailyGramsPerPerson * 0.6);
      }
    }
  }

  // Per-store shipping & weekly amortized delivery
  const storeSummaries: StoreOrderSummary[] = [];
  let weeklyAmortizedDeliveryAud = 0;
  let thisWeekCashflowAud = 0;

  byStore.forEach((storeLines, storeId) => {
    const weeklyFood = storeLines.reduce((acc, l) => acc + l.weeklyAmortizedAud, 0);
    const thisWeekFood = storeLines
      .filter((l) => l.dueThisWeek)
      .reduce((acc, l) => acc + l.orderLineTotal, 0);

    // Representative single-checkout subtotal (sum of typical order totals for store's dominant cadence)
    const minCadence = Math.min(...storeLines.map((l) => Math.max(1, l.line.cadenceWeeks)));
    const typicalOrderSubtotal = storeLines.reduce(
      (acc, l) => acc + l.weeklyAmortizedAud * minCadence,
      0
    );
    const typicalShip = computeStoreShipping(storeId, typicalOrderSubtotal, profile.useBaxterPickup);
    const amortizedDel = (typicalShip.delivery + typicalShip.packaging) / minCadence;

    const thisWeekShip = computeStoreShipping(storeId, thisWeekFood, profile.useBaxterPickup);
    const thisWeekTotal = thisWeekFood + thisWeekShip.delivery + thisWeekShip.packaging;

    weeklyAmortizedDeliveryAud += amortizedDel;
    thisWeekCashflowAud += thisWeekTotal;

    storeSummaries.push({
      storeId,
      lines: storeLines,
      weeklyAmortizedFoodAud: weeklyFood,
      weeklyAmortizedDeliveryAud: amortizedDel,
      thisWeekFoodAud: thisWeekFood,
      thisWeekDeliveryAud: thisWeekShip.delivery,
      thisWeekPackagingAud: thisWeekShip.packaging,
      thisWeekTotalAud: thisWeekTotal,
      amountToFreeDelivery: thisWeekShip.toFree,
      meetsMinOrderThisWeek: thisWeekShip.meetsMin,
      hasItemsDueThisWeek: thisWeekFood > 0,
    });
  });

  storeSummaries.sort((a, b) => b.weeklyAmortizedFoodAud - a.weeklyAmortizedFoodAud);

  const weeklyAmortizedTotalAud =
    weeklyAmortizedFoodAud + weeklyAmortizedNonFoodAud + weeklyAmortizedDeliveryAud;
  const perPersonWeeklyTotalAud = weeklyAmortizedTotalAud / people;
  const mealsPerWeekPerPerson = profile.mealsPerDay * 7;
  const costPerMealAud =
    (weeklyAmortizedFoodAud + weeklyAmortizedDeliveryAud) / (people * mealsPerWeekPerPerson);
  const weeklyProteinPerPerson = perPersonDaily.protein * 7;
  const costPer100gProteinAud =
    weeklyProteinPerPerson > 0
      ? ((weeklyAmortizedFoodAud + weeklyAmortizedDeliveryAud) / people / weeklyProteinPerPerson) *
        100
      : 0;

  // NRV & UL Audit
  const nrvMeta = NRV_PROFILES[profile.nrvProfileId];
  const nrvRows: NutrientAuditRow[] = [];
  let nrvMetCount = 0;
  let nrvTotalCount = 0;
  let ulBreachCount = 0;

  for (const spec of nrvMeta.specs) {
    const val = perPersonDaily[spec.key];
    const pctNrv = (val / spec.target) * 100;
    const pctUl = spec.ul ? (val / spec.ul) * 100 : null;

    let status: NutrientAuditRow['status'] = 'optimal';
    if (pctUl !== null && pctUl >= 100 && spec.key !== 'sodium') {
      status = 'ul_breach';
      ulBreachCount++;
    } else if (pctUl !== null && pctUl >= 75 && (spec.key === 'selenium' || spec.key === 'iodine' || spec.key === 'retinolUg')) {
      status = 'ul_caution';
    } else if (spec.key !== 'retinolUg') {
      if (pctNrv < 85) status = 'deficient';
      else if (pctNrv < 100) status = 'borderline';
      else status = 'optimal';
    }

    if (spec.key !== 'retinolUg' && spec.key !== 'sodium') {
      nrvTotalCount++;
      if (pctNrv >= 99.5 && status !== 'ul_breach') nrvMetCount++;
    }

    nrvRows.push({ spec, dailyValue: val, pctNrv, pctUl, status });
  }

  // Clinical Safety Alerts (Selenium, Iodine, Retinol)
  if (perPersonDaily.selenium >= 300) {
    safetyAlerts.push({
      id: 'selenium_ul',
      severity: perPersonDaily.selenium >= 400 ? 'danger' : 'warning',
      title: `Selenium Near/Over Upper Limit (${perPersonDaily.selenium.toFixed(0)} µg / 400 µg UL)`,
      detail:
        'Your pasture eggs, wild fish, and grass-fed meat already supply >170% Selenium RDI. Daily Brazil nuts can spike above the 400 µg UL.',
      fixAction: lines.some((l) => l.itemId === 'pantry_brazil_nuts')
        ? { label: 'Remove Brazil Nuts', type: 'remove_item', targetItemId: 'pantry_brazil_nuts' }
        : undefined,
    });
  }

  if (perPersonDaily.iodine >= 900) {
    safetyAlerts.push({
      id: 'iodine_ul',
      severity: perPersonDaily.iodine >= 1100 ? 'danger' : 'warning',
      title: `Iodine Over Safe Limit (${perPersonDaily.iodine.toFixed(0)} µg / 1,100 µg UL)`,
      detail: 'Kelp flakes contain ~2,000 µg iodine/g and risk thyroid dysfunction. Switch to 0.5 g/day Atlantic Dulse flakes (~230 µg total).',
      fixAction: lines.some((l) => l.itemId === 'pantry_kelp_trap')
        ? {
            label: 'Swap Kelp → Safe Dulse',
            type: 'swap_item',
            targetItemId: 'pantry_kelp_trap',
            replacementItemId: 'pantry_dulse_flakes',
            qty: 1,
            cadenceWeeks: 10,
          }
        : undefined,
    });
  }

  if (perPersonDaily.retinolUg >= 2500) {
    safetyAlerts.push({
      id: 'retinol_ul',
      severity: perPersonDaily.retinolUg >= 3000 ? 'danger' : 'warning',
      title: `Preformed Retinol High (${perPersonDaily.retinolUg.toFixed(0)} µg / 3,000 µg UL)`,
      detail: 'Keep liver intake moderate (~50–150 g/week) so preformed retinol stays safely below 3,000 µg/day.',
    });
  }

  // Optional Low-FODMAP Mode Guardrail
  if (profile.enforceLowFodmap) {
    for (const line of lines) {
      if (line.qtyPerOrder <= 0) continue;
      const item = catalogMap[line.itemId];
      if (!item || item.isNonFood) continue;
      const fodmap = getItemFodmap(item);
      if (fodmap.level === 'high') {
        safetyAlerts.push({
          id: `fodmap_high_${item.id}`,
          severity: 'warning',
          title: `High FODMAP: ${item.name} (${fodmap.triggers.join(', ')})`,
          detail: fodmap.safeServeNote,
          fixAction: {
            label: 'Remove from Basket',
            type: 'remove_item',
            targetItemId: item.id,
          },
        });
      }
    }
  }

  // Ratios
  const totalOmega3G = perPersonDaily.alaG + perPersonDaily.epaDhaMg / 1000;
  const omega6To3Ratio = totalOmega3G > 0 ? perPersonDaily.laOmega6G / totalOmega3G : 0;
  const caToPRatio =
    perPersonDaily.phosphorus > 0 ? perPersonDaily.calcium / perPersonDaily.phosphorus : 0;
  const znToCuRatio = perPersonDaily.copper > 0 ? perPersonDaily.zinc / perPersonDaily.copper : 0;

  // Purity Score (0–100): penalize non-organic, farmed seafood, UL breaches, fish-in-lunch
  let purityScore = 100;
  purityScore -= nonOrganicCount * 15;
  purityScore -= farmedSeafoodCount * 20;
  purityScore -= ulBreachCount * 10;
  if (safetyAlerts.some((a) => a.id.startsWith('fish_lunch_'))) purityScore -= 15;
  purityScore = Math.max(0, Math.min(100, purityScore));

  const seasonalAlignmentPct =
    produceSeasonalChecked > 0 ? Math.round((produceInSeason / produceSeasonalChecked) * 100) : 100;

  return {
    perPersonDaily,
    lunchDaily,
    dinnerDaily,
    storeSummaries,
    weeklyAmortizedFoodAud,
    weeklyAmortizedNonFoodAud,
    weeklyAmortizedDeliveryAud,
    weeklyAmortizedTotalAud,
    perPersonWeeklyTotalAud,
    costPerMealAud,
    costPer100gProteinAud,
    thisWeekCashflowAud,
    nrvRows,
    nrvMetCount,
    nrvTotalCount,
    ulBreachCount,
    omega6To3Ratio,
    caToPRatio,
    znToCuRatio,
    purityScore,
    safetyAlerts,
    spoilageTimeline: {
      urgentDays1to3,
      midWeekDays4to6,
      longLifeAndFreezer,
    },
    seasonalAlignmentPct,
    offSeasonItems,
  };
}
