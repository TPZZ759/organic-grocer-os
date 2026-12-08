import type { CatalogItem } from '../types';
import { BASE_CATALOG } from './catalog';
import { FRESHNESS_META, NON_TOXIC_HOME_ITEMS } from './seasonality';
import { FOOD_MEDIA_AND_DOSSIERS } from './productMediaDossiers';
import { EXPANDED_AU_CATALOG } from './expandedCatalog';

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
            productUrl: media.productUrl ?? item.productUrl,
            priceAud: media.priceAud ?? item.priceAud,
            priceBasis: media.priceBasis ?? item.priceBasis,
            shopifyVariantId: media.shopifyVariantId ?? item.shopifyVariantId,
            ceresSlug: media.ceresSlug ?? item.ceresSlug,
            research: media.research,
          }
        : {}),
    };
  }),
  ...EXPANDED_AU_CATALOG,
  ...NON_TOXIC_HOME_ITEMS,
];
