import type { StoreOrderSummary } from './nutrition';
import { STORES } from '../data/stores';
import type { HouseholdProfile } from '../types';

export function buildShopifyInstantCartUrl(summary: StoreOrderSummary): string | null {
  const store = STORES[summary.storeId];
  if (store.platform !== 'shopify') return null;

  const dueWithVariants = summary.lines.filter(
    (l) => l.dueThisWeek && l.item.shopifyVariantId && l.scaledQtyPerOrder >= 1
  );
  if (dueWithVariants.length === 0) return null;

  const pairs = dueWithVariants
    .map((l) => `${l.item.shopifyVariantId}:${Math.max(1, Math.round(l.scaledQtyPerOrder))}`)
    .join(',');

  const base = store.url.replace(/\/$/, '');
  return `${base}/cart/${pairs}`;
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
      return `${idx + 1}. ${l.item.name} — Qty: ${l.scaledQtyPerOrder} (${l.item.unitLabel}) @ $${l.unitPriceEffective.toFixed(2)} | URL: ${l.item.productUrl}${hint}`;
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
