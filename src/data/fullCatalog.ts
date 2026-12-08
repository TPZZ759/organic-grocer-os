import type { CatalogItem } from '../types';
import { BASE_CATALOG } from './catalog';
import { FRESHNESS_META, NON_TOXIC_AND_EMF_ITEMS } from './seasonality';

export const FULL_CATALOG: CatalogItem[] = [
  ...BASE_CATALOG.map((item) => {
    const meta = FRESHNESS_META[item.id];
    if (!meta) return item;
    return {
      ...item,
      shelfLifeDays: meta.shelfLifeDays,
      freezerDays: meta.freezerDays,
      storage: meta.storage,
      peakSeasons: meta.peakSeasons,
      freshnessTip: meta.freshnessTip,
    };
  }),
  ...NON_TOXIC_AND_EMF_ITEMS,
];
