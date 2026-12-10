import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  ExternalLink,
  Truck,
  CheckCircle2,
  AlertCircle,
  Bookmark,
  Layers,
  Terminal,
  ShieldCheck,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';
import type { BasketAnalysis, StoreOrderSummary } from '../engine/nutrition';
import type { HouseholdProfile, LiveItemStatus, OrderHistoryRecord } from '../types';
import { STORES } from '../data/stores';
import {
  buildCeresAutoFillInfo,
  buildPlainChecklist,
  buildShopifyInstantCartInfo,
} from '../engine/dispatch';

interface CheckoutHubProps {
  analysis: BasketAnalysis;
  profile: HouseholdProfile;
  weekNumber: number;
  liveStatuses: Record<string, LiveItemStatus>;
  isVerifyingCart: boolean;
  onVerifyCartLive: () => void;
  onChangeWeek: (w: number) => void;
  onLogOrder: (record: OrderHistoryRecord) => void;
  onToggleBaxterPickup: () => void;
  onBackToShop: () => void;
}

const CeresBookmarkletAnchor: React.FC<{ href: string; count: number }> = ({ href, count }) => {
  const ref = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    if (ref.current) {
      ref.current.setAttribute('href', href);
    }
  }, [href]);

  return (
    <a
      ref={ref}
      onClick={(e) => {
        e.preventDefault();
        alert(
          'Drag this button to your browser Bookmarks Bar, then click it while signed into members.ceresfairfood.org.au to fill all ' +
            count +
            ' CERES items automatically.'
        );
      }}
      draggable
      className="py-2 px-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-semibold hover:border-[var(--accent-forest)] inline-flex items-center gap-1.5 cursor-grab"
      title="Drag onto your Bookmarks Bar, then click it on CERES Fair Food to fill your cart automatically"
    >
      <Bookmark className="w-3.5 h-3.5 text-[var(--accent-forest)]" />
      Drag Bookmarklet ({count} items)
    </a>
  );
};

export const CheckoutHub: React.FC<CheckoutHubProps> = ({
  analysis,
  profile,
  weekNumber,
  liveStatuses = {},
  isVerifyingCart,
  onVerifyCartLive,
  onChangeWeek,
  onLogOrder,
  onToggleBaxterPickup,
  onBackToShop,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [loggedStoreId, setLoggedStoreId] = useState<string | null>(null);
  const [showCeresHelp, setShowCeresHelp] = useState(false);

  // Auto-verify all Shopify items in the basket directly against opposing stores when entering Checkout!
  useEffect(() => {
    onVerifyCartLive();
  }, []);

  const allDueItems = analysis.storeSummaries.flatMap((s) =>
    s.lines.filter((l) => l.dueThisWeek).map((l) => l.item)
  );
  const verifiedLiveItems = allDueItems.filter((i) => Boolean(liveStatuses[i.id]));
  const outOfStockItems = allDueItems.filter((i) => liveStatuses[i.id]?.inStock === false);
  const priceChangedItems = allDueItems.filter((i) => Boolean(liveStatuses[i.id]?.priceChangedFrom));

  const copyText = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(key);
    setTimeout(() => setCopiedId(null), 2400);
  };

  const handleLog = (s: StoreOrderSummary) => {
    const store = STORES[s.storeId];
    const dueLines = s.lines.filter((l) => l.dueThisWeek);
    onLogOrder({
      id: `ord_${Date.now()}_${s.storeId}`,
      dateIso: new Date().toISOString().slice(0, 10),
      weekNumber,
      storeId: s.storeId,
      storeName: store.name,
      totalAud: Number(s.thisWeekTotalAud.toFixed(2)),
      deliveryAud: Number((s.thisWeekDeliveryAud + s.thisWeekPackagingAud).toFixed(2)),
      itemCount: dueLines.length,
      summary: dueLines
        .map((l) => `${l.scaledQtyPerOrder}× ${l.item.name.split('(')[0].trim()}`)
        .join(', '),
    });
    setLoggedStoreId(s.storeId);
    setTimeout(() => setLoggedStoreId(null), 2500);
  };

  const activeStores = analysis.storeSummaries.filter((s) => s.hasItemsDueThisWeek);
  const readyShopifyStores = activeStores
    .map((s) => ({
      summary: s,
      store: STORES[s.storeId],
      info: buildShopifyInstantCartInfo(s),
    }))
    .filter((x) => x.info !== null);

  const launchAllShopifyCarts = () => {
    readyShopifyStores.forEach(({ info }) => {
      if (info?.url) {
        window.open(info.url, '_blank', 'noopener,noreferrer');
      }
    });
  };

  const openAllProductTabs = (s: StoreOrderSummary) => {
    const urls = Array.from(
      new Set(s.lines.filter((l) => l.dueThisWeek).map((l) => l.item.productUrl))
    );
    urls.forEach((u) => window.open(u, '_blank', 'noopener,noreferrer'));
  };

  if (analysis.storeSummaries.length === 0) {
    return (
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-12 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold">Your basket is empty</h1>
        <p className="text-sm text-[var(--text-secondary)] max-w-md mx-auto">
          Add products from the shop or load a Starter Basket first, then return here to send your
          items straight to each Australian store&apos;s checkout.
        </p>
        <button
          onClick={onBackToShop}
          className="px-5 py-3 rounded-xl bg-[var(--accent-forest)] text-white dark:text-emerald-950 text-sm font-bold cursor-pointer"
        >
          Return to Shop
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Clean Daylight Checkout Header */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <h1 className="font-display text-2xl font-bold">Checkout Directly with Each Store</h1>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              Real Food Australia never processes payments, adds markups, or shows ads. Clicking any
              store button below opens that Australian store&apos;s official checkout with your
              items ready to review and pay.
            </p>
          </div>

          <div className="text-right space-y-2">
            <div>
              <div className="text-xs text-[var(--text-secondary)]">
                Week {weekNumber} Total ({activeStores.length}{' '}
                {activeStores.length === 1 ? 'store' : 'stores'})
              </div>
              <div className="text-3xl font-bold font-mono-num">
                ${analysis.thisWeekCashflowAud.toFixed(2)}
              </div>
              <div className="text-xs text-[var(--text-secondary)]">
                Averages ${analysis.weeklyAmortizedTotalAud.toFixed(2)} / week across all items
              </div>
            </div>

            {readyShopifyStores.length > 1 && (
              <button
                onClick={launchAllShopifyCarts}
                className="px-4 py-2.5 rounded-xl bg-[var(--accent-forest)] text-white dark:text-emerald-950 text-sm font-bold hover:opacity-90 transition inline-flex items-center gap-2 cursor-pointer"
              >
                Open All {readyShopifyStores.length} Pre-Filled Carts
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Live Pre-Checkout Store Verification Bar */}
        <div className="rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 flex-wrap">
            {isVerifyingCart ? (
              <span className="inline-flex items-center gap-2 font-semibold text-[var(--accent-forest)]">
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                Checking live stock &amp; prices directly on opposing Australian stores…
              </span>
            ) : outOfStockItems.length > 0 ? (
              <span className="inline-flex items-center gap-1.5 font-bold text-red-700 dark:text-red-400">
                <AlertCircle className="w-4 h-4" />
                {outOfStockItems.length} item(s) currently out of stock on store (marked below)
              </span>
            ) : verifiedLiveItems.length > 0 ? (
              <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="w-4 h-4" />
                Live-verified {verifiedLiveItems.length} Shopify item(s) in stock directly from stores
                {priceChangedItems.length > 0
                  ? ` · ${priceChangedItems.length} price(s) updated live`
                  : ''}
              </span>
            ) : (
              <span className="text-[var(--text-secondary)]">
                Ready to check live store stock &amp; pricing before checkout.
              </span>
            )}
          </div>

          <button
            onClick={onVerifyCartLive}
            disabled={isVerifyingCart}
            className="px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] font-semibold hover:border-[var(--accent-forest)] disabled:opacity-50 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isVerifyingCart ? 'animate-spin' : ''}`} />
            Verify Live Now
          </button>
        </div>

        {/* Simple Week Selector & Pickup Option */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[var(--border-subtle)]">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs font-semibold text-[var(--text-secondary)] mr-1">
              Preview Shopping Week:
            </span>
            {Array.from({ length: 8 }, (_, i) => i + 1).map((w) => (
              <button
                key={w}
                onClick={() => onChangeWeek(w)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono-num font-bold transition cursor-pointer ${
                  weekNumber === w
                    ? 'bg-[var(--accent-forest)] text-white dark:text-emerald-950'
                    : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Week {w}
              </button>
            ))}
          </div>

          {analysis.storeSummaries.some((s) => s.storeId === 'peninsula') && (
            <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={profile.useBaxterPickup}
                onChange={onToggleBaxterPickup}
                className="w-4 h-4 accent-[var(--accent-forest)]"
              />
              Peninsula Baxter Click &amp; Collect (Free pickup)
            </label>
          )}
        </div>
      </div>

      {/* Store-by-Store Step Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {analysis.storeSummaries.map((s, idx) => {
          const store = STORES[s.storeId];
          const dueLines = s.lines.filter((l) => l.dueThisWeek);
          const skippedLines = s.lines.filter((l) => !l.dueThisWeek);
          const shopifyInfo = buildShopifyInstantCartInfo(s);
          const ceresInfo = buildCeresAutoFillInfo(s);

          return (
            <div
              key={s.storeId}
              className={`rounded-2xl border p-6 flex flex-col justify-between gap-5 ${
                s.hasItemsDueThisWeek
                  ? 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
                  : 'border-dashed border-[var(--border-subtle)] bg-[var(--bg-canvas)] opacity-75'
              }`}
            >
              <div className="space-y-4">
                {/* Store Header */}
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="text-xs font-semibold text-[var(--accent-forest)]">
                      Store {idx + 1} of {analysis.storeSummaries.length}
                      {shopifyInfo ? ' · Items Pre-Filled Automatically' : ''}
                      {ceresInfo ? ' · Same-Origin Auto-Fill Available' : ''}
                    </div>
                    <h2 className="font-display text-xl font-bold">{store.name}</h2>
                    <p className="text-xs text-[var(--text-secondary)]">
                      Delivers {store.deliveryDays} · Cutoff: {store.cutoffRule}
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-2xl font-bold font-mono-num">
                      ${s.thisWeekTotalAud.toFixed(2)}
                    </div>
                    <div className="text-xs text-[var(--text-secondary)]">
                      {s.thisWeekDeliveryAud === 0
                        ? 'Free delivery'
                        : `Includes $${s.thisWeekDeliveryAud.toFixed(2)} delivery`}
                    </div>
                  </div>
                </div>

                {/* Delivery / Minimum Notice */}
                {s.hasItemsDueThisWeek && (
                  <div className="flex flex-wrap gap-2 text-xs">
                    {!s.meetsMinOrderThisWeek && (
                      <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/10 text-red-700 dark:text-red-300 font-semibold">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        Add ${(store.minOrderAud - s.thisWeekFoodAud).toFixed(2)} more to reach $
                        {store.minOrderAud} store minimum
                      </div>
                    )}
                    {s.amountToFreeDelivery && s.amountToFreeDelivery > 0 ? (
                      <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg-subtle)] text-[var(--text-secondary)] font-medium">
                        <Truck className="w-4 h-4 shrink-0" />
                        Add ${s.amountToFreeDelivery.toFixed(2)} for free delivery
                      </div>
                    ) : null}
                  </div>
                )}

                {/* Product List */}
                {dueLines.length > 0 && (
                  <div className="divide-y divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
                    {dueLines.map(({ item, scaledQtyPerOrder, orderLineTotal }) => (
                      <div key={item.id} className="py-2.5 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          {item.imageUrl && (
                            <img
                              src={item.imageUrl}
                              alt={item.name}
                              className="w-10 h-10 rounded-lg object-cover bg-white border border-[var(--border-subtle)] shrink-0"
                            />
                          )}
                          <div className="min-w-0">
                            <a
                              href={item.productUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="text-sm font-medium hover:text-[var(--accent-forest)] inline-flex items-center gap-1"
                            >
                              <span className="font-mono-num font-bold">
                                {scaledQtyPerOrder}×
                              </span>{' '}
                              <span className="truncate">{item.name}</span>
                              <ExternalLink className="w-3 h-3 shrink-0 opacity-50" />
                            </a>
                            {item.zupplyOrderHint && (
                              <div className="text-xs text-[var(--text-secondary)]">
                                Order note: {item.zupplyOrderHint}
                              </div>
                            )}
                            {liveStatuses[item.id]?.inStock === false && (
                              <div className="text-xs font-bold text-red-700 dark:text-red-400">
                                Out of stock on store right now
                              </div>
                            )}
                            {liveStatuses[item.id]?.priceChangedFrom && (
                              <div className="text-xs font-semibold text-[var(--accent-forest)]">
                                Price updated live from ${liveStatuses[item.id].priceChangedFrom?.toFixed(2)}
                              </div>
                            )}
                          </div>
                        </div>
                        <span className="text-sm font-mono-num font-semibold shrink-0">
                          ${orderLineTotal.toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {/* CERES 1-Click Auto-Fill Helper */}
                {ceresInfo && s.hasItemsDueThisWeek && (
                  <div className="rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] p-4 space-y-2.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[var(--text-primary)]">
                        Auto-Fill Your CERES Cart ({ceresInfo.matchedCount} items ready)
                      </span>
                      <button
                        onClick={() => setShowCeresHelp((v) => !v)}
                        className="underline font-semibold text-[var(--accent-forest)] cursor-pointer"
                      >
                        {showCeresHelp ? 'Hide steps' : 'How to use'}
                      </button>
                    </div>
                    {showCeresHelp && (
                      <ol className="list-decimal list-inside space-y-1 text-[var(--text-secondary)] leading-relaxed">
                        <li>Open CERES Fair Food below and make sure you are signed in.</li>
                        <li>
                          Click your dragged bookmarklet (or paste the copied script into your
                          browser Console) to add all {ceresInfo.matchedCount} items automatically.
                        </li>
                      </ol>
                    )}
                    <div className="flex flex-wrap gap-2">
                      <CeresBookmarkletAnchor
                        href={ceresInfo.bookmarkletHref}
                        count={ceresInfo.matchedCount}
                      />
                      <button
                        onClick={() => copyText('ceres_script', ceresInfo.consoleScript)}
                        className="py-2 px-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-semibold hover:border-[var(--accent-forest)] inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        {copiedId === 'ceres_script' ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600" /> Copied Script
                          </>
                        ) : (
                          <>
                            <Terminal className="w-3.5 h-3.5" /> Copy Auto-Fill Script
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {skippedLines.length > 0 && (
                  <p className="text-xs text-[var(--text-secondary)]">
                    Already stocked this week:{' '}
                    {skippedLines
                      .map((l) => `${l.item.name.split('(')[0].trim()} (every ${l.line.cadenceWeeks} wks)`)
                      .join(', ')}
                  </p>
                )}
              </div>

              {/* Primary Checkout Actions */}
              {s.hasItemsDueThisWeek && (
                <div className="space-y-2.5 pt-2">
                  {shopifyInfo ? (
                    <a
                      href={shopifyInfo.url}
                      target="_blank"
                      rel="noreferrer"
                      className="w-full py-3.5 px-5 rounded-xl bg-[var(--accent-forest)] text-white dark:text-emerald-950 text-sm font-bold text-center hover:opacity-90 transition inline-flex items-center justify-center gap-2"
                    >
                      Go to {store.name} Checkout ({shopifyInfo.matchedCount} items pre-filled)
                      <ArrowRight className="w-4 h-4" />
                    </a>
                  ) : s.storeId === 'specialty' && dueLines.length === 1 ? (
                    <a
                      href={dueLines[0].item.productUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="w-full py-3.5 px-5 rounded-xl bg-[var(--accent-forest)] text-white dark:text-emerald-950 text-sm font-bold text-center hover:opacity-90 transition inline-flex items-center justify-center gap-2"
                    >
                      Visit Official Brand Store
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      <a
                        href={store.cartUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="flex-1 py-3.5 px-4 rounded-xl bg-[var(--accent-forest)] text-white dark:text-emerald-950 text-sm font-bold text-center hover:opacity-90 transition inline-flex items-center justify-center gap-2"
                      >
                        Open {store.name}
                        <ExternalLink className="w-4 h-4" />
                      </a>
                      {s.storeId !== 'ceres' && dueLines.length > 1 && (
                        <button
                          onClick={() => openAllProductTabs(s)}
                          className="py-3.5 px-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm font-semibold hover:border-[var(--accent-forest)] inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Layers className="w-4 h-4" />
                          Open {dueLines.length} Items
                        </button>
                      )}
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-2 text-xs">
                    <button
                      onClick={() =>
                        copyText(`list_${s.storeId}`, buildPlainChecklist(s, weekNumber))
                      }
                      className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] underline cursor-pointer"
                    >
                      {copiedId === `list_${s.storeId}`
                        ? 'Shopping list copied!'
                        : 'Copy printable list'}
                    </button>

                    <button
                      onClick={() => handleLog(s)}
                      className="inline-flex items-center gap-1 font-semibold text-[var(--accent-forest)] hover:underline cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {loggedStoreId === s.storeId ? 'Order saved to history' : 'Mark order placed'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Calm Security & Independence Note */}
      <div className="rounded-xl bg-[var(--bg-subtle)] px-5 py-3.5 flex items-center gap-3 text-xs text-[var(--text-secondary)]">
        <ShieldCheck className="w-5 h-5 text-[var(--accent-forest)] shrink-0" />
        <span>
          <strong>Independent &amp; Ad-Free:</strong> All checkout links go directly to each
          verified Australian store. You always review delivery fees and pay directly on the
          store&apos;s own secure website.
        </span>
      </div>
    </div>
  );
};
