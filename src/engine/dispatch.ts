import type { StoreOrderSummary } from './nutrition';
import { STORES } from '../data/stores';
import type { CatalogItem, HouseholdProfile } from '../types';

export interface ShopifyCartDispatchInfo {
  url: string;
  matchedCount: number;
  totalDueCount: number;
  missingNames: string[];
}

export interface CeresAutoFillInfo {
  bookmarkletHref: string;
  consoleScript: string;
  matchedCount: number;
  totalDueCount: number;
  missingNames: string[];
}

export function buildSingleShopifyBuyUrl(item: CatalogItem, qty = 1): string | null {
  const store = STORES[item.storeId];
  if (!store || store.platform !== 'shopify' || !item.shopifyVariantId) return null;
  const base = store.url.replace(/\/$/, '');
  return `${base}/cart/${item.shopifyVariantId}:${Math.max(1, Math.round(qty))}`;
}

export function buildShopifyInstantCartInfo(
  summary: StoreOrderSummary
): ShopifyCartDispatchInfo | null {
  const store = STORES[summary.storeId];
  if (store.platform !== 'shopify') return null;

  const dueLines = summary.lines.filter((l) => l.dueThisWeek && l.scaledQtyPerOrder > 0);
  if (dueLines.length === 0) return null;

  const dueWithVariants = dueLines.filter((l) => Boolean(l.item.shopifyVariantId));
  if (dueWithVariants.length === 0) return null;

  const pairs = dueWithVariants
    .map((l) => `${l.item.shopifyVariantId}:${Math.max(1, Math.round(l.scaledQtyPerOrder))}`)
    .join(',');

  const base = store.url.replace(/\/$/, '');
  return {
    url: `${base}/cart/${pairs}`,
    matchedCount: dueWithVariants.length,
    totalDueCount: dueLines.length,
    missingNames: dueLines
      .filter((l) => !l.item.shopifyVariantId)
      .map((l) => l.item.name),
  };
}

export function buildShopifyInstantCartUrl(summary: StoreOrderSummary): string | null {
  return buildShopifyInstantCartInfo(summary)?.url ?? null;
}

export function buildCeresAutoFillInfo(summary: StoreOrderSummary): CeresAutoFillInfo | null {
  if (summary.storeId !== 'ceres') return null;
  const dueLines = summary.lines.filter((l) => l.dueThisWeek && l.scaledQtyPerOrder > 0);
  if (dueLines.length === 0) return null;

  const matched = dueLines.filter((l) => Boolean(l.item.ceresSlug));
  if (matched.length === 0) return null;

  const payload = matched.map((l) => ({
    slug: l.item.ceresSlug!,
    qty: Math.max(1, Math.round(l.scaledQtyPerOrder)),
    name: l.item.name.slice(0, 48),
  }));

  const payloadJson = JSON.stringify(payload);

  const consoleScript = `// VerdantOS — CERES Fair Food 1-Click Same-Origin Cart Auto-Fill
// Run on https://members.ceresfairfood.org.au/ (while signed in)
(async () => {
  if (!location.hostname.includes('ceresfairfood.org.au')) {
    alert('Open https://members.ceresfairfood.org.au/ first, sign in, then run this script.');
    return;
  }
  const csrf = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
  if (!csrf) {
    alert('Please sign in to CERES Fair Food first so your session CSRF token is active.');
    return;
  }
  const items = ${payloadJson};
  let ok = 0;
  const failed = [];
  for (const it of items) {
    try {
      const res = await fetch('/products/' + encodeURIComponent(it.slug) + '/subscriptions.json', {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          'X-CSRF-Token': csrf,
          'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
          'Accept': 'application/json',
        },
        body: 'subscription%5Bquantity%5D=' + encodeURIComponent(it.qty) + '&subscription%5Bmultiweek%5D=0',
      });
      if (res.ok) ok++;
      else failed.push(it.name + ' (HTTP ' + res.status + ')');
    } catch (e) {
      failed.push(it.name);
    }
  }
  if (failed.length) {
    alert('VerdantOS added ' + ok + '/' + items.length + ' items. Check stock on: ' + failed.join(', '));
  }
  location.href = '/cart';
})();`;

  const compactBookmarklet =
    'javascript:' +
    encodeURIComponent(
      `(async()=>{if(!location.hostname.includes('ceresfairfood.org.au')){alert('Open members.ceresfairfood.org.au & sign in first!');return;}const t=document.querySelector('meta[name="csrf-token"]')?.content;if(!t){alert('Sign in to CERES Fair Food first.');return;}const a=${payloadJson};let ok=0,bad=[];for(const x of a){try{const r=await fetch('/products/'+encodeURIComponent(x.slug)+'/subscriptions.json',{method:'POST',credentials:'same-origin',headers:{'X-CSRF-Token':t,'Content-Type':'application/x-www-form-urlencoded; charset=UTF-8','Accept':'application/json'},body:'subscription%5Bquantity%5D='+x.qty+'&subscription%5Bmultiweek%5D=0'});r.ok?ok++:bad.push(x.name);}catch{bad.push(x.name);}}if(bad.length)alert('Added '+ok+'/'+a.length+'. Check stock: '+bad.join(', '));location.href='/cart';})();`
    );

  return {
    bookmarkletHref: compactBookmarklet,
    consoleScript,
    matchedCount: matched.length,
    totalDueCount: dueLines.length,
    missingNames: dueLines.filter((l) => !l.item.ceresSlug).map((l) => l.item.name),
  };
}

export function buildBraveAutoFillBrief(
  summary: StoreOrderSummary,
  profile: HouseholdProfile,
  weekNumber: number
): string {
  const store = STORES[summary.storeId];
  const dueLines = summary.lines.filter((l) => l.dueThisWeek);
  const itemsText = dueLines
    .map((l, idx) => {
      const hint = l.item.zupplyOrderHint ? ` [Zupply note: ${l.item.zupplyOrderHint}]` : '';
      const slug = l.item.ceresSlug ? ` [CERES slug: ${l.item.ceresSlug}]` : '';
      const variant = l.item.shopifyVariantId ? ` [Shopify variant: ${l.item.shopifyVariantId}]` : '';
      return `${idx + 1}. ${l.item.name} — Qty: ${l.scaledQtyPerOrder} (${l.item.unitLabel}) @ $${l.unitPriceEffective.toFixed(2)} | URL: ${l.item.productUrl}${variant}${slug}${hint}`;
    })
    .join('\n');

  return [
    `Please populate my ${store.name} cart in my open Brave browser using antigravity-chrome (DO NOT pay or finalize checkout — stop at the cart/checkout review screen).`,
    ``,
    `Delivery Target: ${profile.suburb} VIC ${profile.postcode} | Rotation Week #${weekNumber}`,
    `Store Cart URL: ${store.cartUrl}`,
    `Delivery Schedule: ${store.deliveryDays} (Cutoff: ${store.cutoffRule})`,
    `Expected Subtotal: $${summary.thisWeekFoodAud.toFixed(2)} + $${(summary.thisWeekDeliveryAud + summary.thisWeekPackagingAud).toFixed(2)} delivery/pkg = $${summary.thisWeekTotalAud.toFixed(2)}`,
    ``,
    `Items to Add:`,
    itemsText || '(No items due this week for this store)',
  ].join('\n');
}

export function buildPlainChecklist(summary: StoreOrderSummary, weekNumber: number): string {
  const store = STORES[summary.storeId];
  const dueLines = summary.lines.filter((l) => l.dueThisWeek);
  return [
    `=== ${store.name} — Week #${weekNumber} Order Sheet ===`,
    `Delivery: ${store.deliveryDays} | Cutoff: ${store.cutoffRule}`,
    ...dueLines.map(
      (l) =>
        `[ ] ${l.scaledQtyPerOrder} × ${l.item.name} (${l.item.unitLabel}) — $${l.orderLineTotal.toFixed(2)}${
          l.item.zupplyOrderHint ? ` (${l.item.zupplyOrderHint})` : ''
        }`
    ),
    `------------------------------------`,
    `Subtotal: $${summary.thisWeekFoodAud.toFixed(2)}`,
    `Delivery + Pkg: $${(summary.thisWeekDeliveryAud + summary.thisWeekPackagingAud).toFixed(2)}`,
    `Total Due: $${summary.thisWeekTotalAud.toFixed(2)}`,
  ].join('\n');
}
