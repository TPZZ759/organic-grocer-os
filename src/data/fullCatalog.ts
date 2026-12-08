import type { CatalogItem } from '../types';
import { BASE_CATALOG } from './catalog';
import { FRESHNESS_META, NON_TOXIC_HOME_ITEMS } from './seasonality';
import { FOOD_MEDIA_AND_DOSSIERS } from './productMediaDossiers';

export const FULL_CATALOG: CatalogItem[] = [
  ...BASE_CATALOG.map((item) => {
    const fresh = FRESHNESS_META[item.id];
    const media = FOOD_MEDIA_AND_DOSSIERS[item.id];
    return {
      ...item,
      ...(fresh
        ? {
            shelfLifeDays: fresh.shelfLifeDays,
            freezerDays: fresh.freezerDays,
            storage: fresh.storage,
            peakSeasons: fresh.peakSeasons,
            freshnessTip: fresh.freshnessTip,
          }
        : {}),
      ...(media
        ? {
            imageUrl: media.imageUrl ?? item.imageUrl,
            shopifyVariantId: media.shopifyVariantId ?? item.shopifyVariantId,
            research: media.research,
          }
        : {}),
    };
  }),
  ...NON_TOXIC_HOME_ITEMS,
];
