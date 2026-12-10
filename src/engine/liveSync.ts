import type { CatalogItem, LiveItemStatus, StoreId } from '../types';
import { STORES } from '../data/stores';

export interface LiveSyncMetadata {
  syncedAtIso: string;
  totalNationalItems: number;
  storeCounts: Record<string, number>;
  flagshipOverrides: Record<
    string,
    {
      priceAud: number;
      inStock: boolean;
      variantId?: string;
    }
  >;
}

const LIVE_STORE_ORIGINS: Partial<Record<StoreId, string>> = {
  hagens: 'https://hagensorganics.com.au',
  lod: 'https://localorganicdelivery.com.au',
  wholesome: 'https://australianorganicproducts.com.au',
  biome: 'https://www.biome.com.au',
  partandparcel: 'https://partandparcel.com.au',
  sprayfree: 'https://joywholefoods.com.au',
  featherandbone: 'https://featherandbone.com.au',
  dirtyclean: 'https://www.dirtycleanfood.com.au',
};

/**
 * Extracts a Shopify product handle from a productUrl (e.g. /products/organic-beef-mince?variant=123 -> organic-beef-mince)
 */
export function extractShopifyHandle(productUrl: string): string | null {
  try {
    const u = new URL(productUrl);
    const m = u.pathname.match(/\/products\/([^/?#]+)/i);
    return m ? m[1] : null;
  } catch {
    return null;
  }
}

/**
 * Fetches real-time price & stock DIRECTLY from the opposing Shopify store right in the browser!
 * All 8 verified Australian Shopify stores return Access-Control-Allow-Origin: *, so this works
 * live on both localhost AND static public GitHub Pages with zero backend server.
 */
export async function checkItemLiveOnStore(item: CatalogItem): Promise<LiveItemStatus | null> {
  const store = STORES[item.storeId];
  if (!store || store.platform !== 'shopify') return null;

  const handle = extractShopifyHandle(item.productUrl);
  const origin = LIVE_STORE_ORIGINS[item.storeId] ?? store.url.replace(/\/$/, '');
  if (!handle || !origin) return null;

  try {
    const res = await fetch(`${origin}/products/${encodeURIComponent(handle)}.js`, {
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const data = await res.json();
    const variants: Array<{ id: number | string; price: number; available: boolean }> =
      data.variants ?? [];

    const matched =
      (item.shopifyVariantId
        ? variants.find((v) => String(v.id) === String(item.shopifyVariantId))
        : null) ??
      variants.find((v) => v.available) ??
      variants[0];

    if (!matched) return null;

    // Shopify .js returns price in cents (integer)
    const livePriceAud = Number((Number(matched.price) / 100).toFixed(2));
    const priceChanged = Math.abs(livePriceAud - item.priceAud) >= 0.05;

    return {
      priceAud: livePriceAud > 0 ? livePriceAud : item.priceAud,
      inStock: Boolean(matched.available),
      checkedAtIso: new Date().toISOString(),
      priceChangedFrom: priceChanged ? item.priceAud : undefined,
      variantId: String(matched.id),
    };
  } catch {
    return null;
  }
}

/**
 * Verifies a batch of items (e.g. entire active basket or checkout cart) in parallel
 * directly against each opposing store's live Shopify servers.
 */
export async function verifyItemsLiveBatch(
  items: CatalogItem[]
): Promise<Record<string, LiveItemStatus>> {
  const results: Record<string, LiveItemStatus> = {};
  const shopifyItems = items.filter((i) => STORES[i.storeId]?.platform === 'shopify');

  // Concurrency-limited batch of 6 so we are respectful and fast
  const batchSize = 6;
  for (let idx = 0; idx < shopifyItems.length; idx += batchSize) {
    const slice = shopifyItems.slice(idx, idx + batchSize);
    const settled = await Promise.all(
      slice.map(async (item) => ({
        id: item.id,
        status: await checkItemLiveOnStore(item),
      }))
    );
    for (const s of settled) {
      if (s.status) results[s.id] = s.status;
    }
  }
  return results;
}

/**
 * Refreshes live prices & stock across ALL 8 Shopify stores right from the browser
 * (fetches page 1 live from each store in parallel and patches matching catalog SKUs in real time!).
 */
export async function refreshLiveStorePricesInBrowser(
  catalog: CatalogItem[]
): Promise<{
  updates: Record<string, LiveItemStatus>;
  storesChecked: number;
  checkedAtIso: string;
}> {
  const byVariant = new Map<string, CatalogItem>();
  for (const item of catalog) {
    if (item.shopifyVariantId) byVariant.set(item.shopifyVariantId, item);
  }

  const updates: Record<string, LiveItemStatus> = {};
  let storesChecked = 0;
  const checkedAtIso = new Date().toISOString();

  await Promise.all(
    (Object.entries(LIVE_STORE_ORIGINS) as [StoreId, string][]).map(async ([, origin]) => {
      try {
        const res = await fetch(`${origin}/products.json?limit=250&page=1`, {
          cache: 'no-store',
        });
        if (!res.ok) return;
        const json = await res.json();
        storesChecked++;
        for (const p of json.products ?? []) {
          for (const v of p.variants ?? []) {
            const vid = String(v.id);
            const matchedItem = byVariant.get(vid);
            if (!matchedItem) continue;
            const livePrice = Number(Number(v.price).toFixed(2));
            const priceChanged = Math.abs(livePrice - matchedItem.priceAud) >= 0.05;
            updates[matchedItem.id] = {
              priceAud: livePrice > 0 ? livePrice : matchedItem.priceAud,
              inStock: Boolean(v.available),
              checkedAtIso,
              priceChangedFrom: priceChanged ? matchedItem.priceAud : undefined,
              variantId: vid,
            };
          }
        }
      } catch {
        // ignore transient network errors on individual stores
      }
    })
  );

  return { updates, storesChecked, checkedAtIso };
}

/**
 * Loads the latest scheduled sync metadata from public/data/liveSyncMeta.json (cache-busted).
 */
export async function fetchLiveSyncMetadata(): Promise<LiveSyncMetadata | null> {
  try {
    const res = await fetch(`./data/liveSyncMeta.json?t=${Date.now()}`, {
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return (await res.json()) as LiveSyncMetadata;
  } catch {
    return null;
  }
}

export function formatRelativeSyncTime(iso: string | null | undefined): string {
  if (!iso) return 'Live store feed';
  const diffMs = Date.now() - new Date(iso).getTime();
  if (Number.isNaN(diffMs) || diffMs < 0) return 'Synced just now';
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Synced just now';
  if (mins < 60) return `Synced ${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `Synced ${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `Synced ${days}d ago`;
}
