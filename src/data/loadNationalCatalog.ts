import type { CatalogItem } from '../types';
import { emptyNutrients } from './catalog';

let cachedPromise: Promise<CatalogItem[]> | null = null;

export function loadNationalCatalog(): Promise<CatalogItem[]> {
  if (!cachedPromise) {
    cachedPromise = import('./nationalCatalog.json').then((mod) => {
      const raw = (mod.default ?? mod) as Omit<CatalogItem, 'nutrientsPer100g'>[];
      const zero = emptyNutrients();
      return raw.map((item) => ({
        ...item,
        nutrientsPer100g: zero,
      })) as CatalogItem[];
    });
  }
  return cachedPromise;
}
