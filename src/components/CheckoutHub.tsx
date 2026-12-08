import React, { useEffect, useRef, useState } from 'react';
import {
  Calendar,
  Check,
  ClipboardCopy,
  ExternalLink,
  ShoppingBag,
  Sparkles,
  Truck,
  CheckCircle2,
  AlertCircle,
  Zap,
  Bookmark,
  Layers,
  Terminal,
} from 'lucide-react';
import type { BasketAnalysis, StoreOrderSummary } from '../engine/nutrition';
import type { HouseholdProfile, OrderHistoryRecord } from '../types';
import { STORES } from '../data/stores';
import {
  buildBraveAutoFillBrief,
  buildCeresAutoFillInfo,
  buildPlainChecklist,
  buildShopifyInstantCartInfo,
} from '../engine/dispatch';

interface CheckoutHubProps {
  analysis: BasketAnalysis;
  profile: HouseholdProfile;
  weekNumber: number;
  onChangeWeek: (w: number) => void;
  onLogOrder: (record: OrderHistoryRecord) => void;
  onToggleBaxterPickup: () => void;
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
          'Drag this button to your Brave/Chrome Bookmarks Bar, then click it while on https://members.ceresfairfood.org.au/ to auto-fill all ' +
            count +
            ' CERES items in 1 click!'
        );
      }}
      draggable
      className="py-2 px-3 rounded-xl border border-amber-500/50 bg-amber-500/15 text-amber-900 dark:text-amber-200 text-xs font-bold hover:bg-amber-500/25 inline-flex items-center gap-1.5 cursor-grab"
      title="Drag onto your browser Bookmarks Bar, then click it on members.ceresfairfood.org.au to fill your entire CERES cart automatically!"
    >
      <Bookmark className="w-3.5 h-3.5" />
      Drag: ⚡ Fill {count} CERES Items
    </a>
  );
};

export const CheckoutHub: React.FC<CheckoutHubProps> = ({
  analysis,
  profile,
  weekNumber,
  onChangeWeek,
  onLogOrder,
  onToggleBaxterPickup,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [loggedStoreId, setLoggedStoreId] = useState<string | null>(null);
  const [showCeresHelp, setShowCeresHelp] = useState(false);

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

  // Compute all 1-click Shopify pre-filled carts ready this week
  const readyShopifyStores = analysis.storeSummaries
    .map((s) => ({
      summary: s,
      store: STORES[s.storeId],
      info: buildShopifyInstantCartInfo(s),
    }))
    .filter((x) => x.summary.hasItemsDueThisWeek && x.info !== null);

  const dueStoreCount = analysis.storeSummaries.filter((s) => s.hasItemsDueThisWeek).length;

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

  return (
    <div className="space-y-6">
      {/* Master One-Stop Direct Checkout Hero */}
      <div className="rounded-2xl border border-emerald-600/30 bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-900 text-white p-5 shadow-md space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 text-[11px] font-bold">
              <Zap className="w-3.5 h-3.5 text-amber-300" />
              Direct Store Pre-Fill Checkout · Stops Safely at Cart Review (Never Auto-Pays)
            </div>
            <h2 className="font-display text-2xl font-semibold flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-emerald-300" />
              One-Stop Checkout Hub — Week #{weekNumber}
            </h2>
            <p className="text-xs text-emerald-100/90 leading-relaxed">
              Every Shopify supplier (Hagen&apos;s, Local Organic Delivery, Australian Organic
              Products Keysborough, Biome) opens directly with <strong>all items &amp; quantities already inside the store cart</strong>. CERES Fair Food includes a <strong>1-Click Same-Origin Cart Auto-Fill</strong> bookmarklet &amp; script.
            </p>
          </div>

          <div className="flex flex-col items-end gap-2">
            <div className="rounded-xl bg-white/10 backdrop-blur-xs px-4 py-2.5 text-right">
              <div className="text-[10px] uppercase tracking-wider text-emerald-200 font-semibold">
                Week #{weekNumber} Cashflow · {dueStoreCount} Active Stores
              </div>
              <div className="text-2xl font-bold font-mono-num">
                ${analysis.thisWeekCashflowAud.toFixed(2)}
              </div>
            </div>

            {readyShopifyStores.length > 0 && (
              <button
                onClick={launchAllShopifyCarts}
                className="px-4 py-2 rounded-xl bg-amber-400 text-emerald-950 text-xs font-extrabold hover:bg-amber-300 transition inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <Zap className="w-4 h-4" />
                Launch All {readyShopifyStores.length} Pre-Filled Shopify Carts →
              </button>
            )}
          </div>
        </div>

        {/* Week Rotation & Pickup Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/15">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs font-medium text-emerald-100 mr-1 inline-flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" /> Rotation Week:
            </span>
            {Array.from({ length: 12 }, (_, i) => i + 1).map((w) => (
              <button
                key={w}
                onClick={() => onChangeWeek(w)}
                className={`px-2.5 py-1 rounded-lg text-xs font-mono-num font-bold transition cursor-pointer ${
                  weekNumber === w
                    ? 'bg-white text-emerald-950 shadow-xs'
                    : 'bg-white/10 text-emerald-100 hover:bg-white/20'
                }`}
              >
                W{w}
              </button>
            ))}
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15">
            <input
              type="checkbox"
              checked={profile.useBaxterPickup}
              onChange={onToggleBaxterPickup}
              className="accent-amber-400"
            />
            Peninsula Baxter Click &amp; Collect ($0 ship)
          </label>
        </div>
      </div>

      {/* Per-Store Direct Dispatch Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {analysis.storeSummaries.map((s) => {
          const store = STORES[s.storeId];
          const dueLines = s.lines.filter((l) => l.dueThisWeek);
          const skippedLines = s.lines.filter((l) => !l.dueThisWeek);
          const shopifyInfo = buildShopifyInstantCartInfo(s);
          const ceresInfo = buildCeresAutoFillInfo(s);

          return (
            <div
              key={s.storeId}
              className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 transition ${
                s.hasItemsDueThisWeek
                  ? 'border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-sm'
                  : 'border-dashed border-[var(--border-subtle)] bg-[var(--bg-canvas)] opacity-75'
              }`}
            >
              <div className="space-y-3">
                {/* Store Header */}
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span
                        className="px-2 py-0.5 rounded-md text-[11px] font-bold text-white"
                        style={{ backgroundColor: store.accentColor }}
                      >
                        {store.shortName}
                      </span>
                      {store.isNotForProfit && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-600/15 text-emerald-700 dark:text-emerald-300">
                          Not-for-Profit
                        </span>
                      )}
                      {shopifyInfo && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-600 text-white inline-flex items-center gap-1">
                          <Zap className="w-2.5 h-2.5" />
                          1-Click Pre-Filled ({shopifyInfo.matchedCount}/{shopifyInfo.totalDueCount})
                        </span>
                      )}
                      {ceresInfo && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-black inline-flex items-center gap-1">
                          <Zap className="w-2.5 h-2.5" />
                          1-Click CERES Auto-Fill ({ceresInfo.matchedCount}/{ceresInfo.totalDueCount})
                        </span>
                      )}
                      {!s.hasItemsDueThisWeek && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
                          No order due W{weekNumber}
                        </span>
                      )}
                    </div>
                    <h3 className="font-display font-semibold text-base mt-1">{store.name}</h3>
                    <p className="text-[11px] text-[var(--text-secondary)]">
                      Delivers: <strong>{store.deliveryDays}</strong> · Cutoff:{' '}
                      <strong>{store.cutoffRule}</strong>
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-xl font-bold font-mono-num">
                      ${s.thisWeekTotalAud.toFixed(2)}
                    </div>
                    <div className="text-[10px] text-[var(--text-secondary)] font-mono-num">
                      Avg ${(s.weeklyAmortizedFoodAud + s.weeklyAmortizedDeliveryAud).toFixed(2)}/wk
                    </div>
                  </div>
                </div>

                {/* Delivery & Min-Order Status */}
                {s.hasItemsDueThisWeek && (
                  <div className="flex flex-wrap gap-2 text-[11px]">
                    {!s.meetsMinOrderThisWeek && (
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-red-500/15 text-red-700 dark:text-red-300 font-semibold">
                        <AlertCircle className="w-3.5 h-3.5" />
                        Below ${store.minOrderAud} min order (need $
                        {(store.minOrderAud - s.thisWeekFoodAud).toFixed(2)} more)
                      </span>
                    )}
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg font-medium ${
                        s.thisWeekDeliveryAud === 0
                          ? 'bg-emerald-600/15 text-emerald-700 dark:text-emerald-300'
                          : 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                      }`}
                    >
                      <Truck className="w-3.5 h-3.5" />
                      Delivery: ${s.thisWeekDeliveryAud.toFixed(2)}
                      {s.thisWeekPackagingAud > 0 ? ` + $${s.thisWeekPackagingAud.toFixed(2)} pkg` : ''}
                      {s.amountToFreeDelivery && s.amountToFreeDelivery > 0
                        ? ` (Add $${s.amountToFreeDelivery.toFixed(2)} for FREE)`
                        : ''}
                    </span>
                  </div>
                )}

                {/* Items Due This Week (with product thumbnails!) */}
                {dueLines.length > 0 && (
                  <div className="rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] p-3 space-y-2">
                    <div className="flex items-center justify-between text-[10px] uppercase tracking-wider font-bold text-[var(--text-secondary)]">
                      <span>Due Week #{weekNumber} ({dueLines.length} items)</span>
                      <span>Direct Store Cart Mapping</span>
                    </div>
                    {dueLines.map(({ item, scaledQtyPerOrder, orderLineTotal, unitPriceEffective }) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-2.5 text-xs py-1.5 border-b last:border-b-0 border-[var(--border-subtle)]"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          {item.imageUrl && (
                            <img
                              src={item.imageUrl}
                              alt={item.name}
                              className="w-9 h-9 rounded-lg object-cover bg-white border border-[var(--border-subtle)] shrink-0"
                            />
                          )}
                          <div className="min-w-0">
                            <a
                              href={item.productUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="font-medium hover:text-emerald-700 dark:hover:text-emerald-400 inline-flex items-center gap-1"
                            >
                              <span className="font-mono-num font-bold text-emerald-700 dark:text-emerald-400">
                                {scaledQtyPerOrder}×
                              </span>{' '}
                              <span className="truncate">{item.name}</span>
                              <ExternalLink className="w-2.5 h-2.5 shrink-0 opacity-60" />
                            </a>
                            <div className="flex items-center gap-1.5 flex-wrap mt-0.5">
                              {item.shopifyVariantId && (
                                <span className="text-[9px] font-mono-num px-1.5 py-0.2 rounded bg-emerald-600/10 text-emerald-700 dark:text-emerald-300 font-semibold">
                                  Variant #{item.shopifyVariantId.slice(-6)}
                                </span>
                              )}
                              {item.ceresSlug && (
                                <span className="text-[9px] font-mono-num px-1.5 py-0.2 rounded bg-amber-500/15 text-amber-800 dark:text-amber-300 font-semibold">
                                  CERES Auto-Fill Ready
                                </span>
                              )}
                              {item.zupplyOrderHint && (
                                <span className="text-[10px] text-blue-700 dark:text-blue-300 font-mono-num">
                                  Zupply: {item.zupplyOrderHint}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="font-mono-num font-semibold shrink-0 text-right">
                          ${orderLineTotal.toFixed(2)}
                          {unitPriceEffective < item.priceAud && (
                            <div className="text-[9px] text-emerald-600">Bulk rate</div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* CERES 1-Click Same-Origin Auto-Fill Panel */}
                {ceresInfo && s.hasItemsDueThisWeek && (
                  <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 space-y-2 text-[11px]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-amber-900 dark:text-amber-200 flex items-center gap-1">
                        <Zap className="w-3.5 h-3.5" /> CERES Direct Cart Auto-Fill (Rails CSRF Safe)
                      </span>
                      <button
                        onClick={() => setShowCeresHelp((v) => !v)}
                        className="text-[10px] font-semibold underline cursor-pointer text-amber-800 dark:text-amber-300"
                      >
                        {showCeresHelp ? 'Hide steps' : 'How it works'}
                      </button>
                    </div>
                    {showCeresHelp && (
                      <ol className="list-decimal list-inside space-y-1 text-amber-900/90 dark:text-amber-200/90">
                        <li>
                          Click <strong>Open CERES</strong> (you are already signed in inside Brave).
                        </li>
                        <li>
                          Either click your dragged <strong>⚡ Fill CERES</strong> bookmarklet, OR paste the copied script into DevTools Console (<code>F12 → Console → Enter</code>).
                        </li>
                        <li>
                          All {ceresInfo.matchedCount} items POST directly to CERES&apos;s cart and redirect you to <code>/cart</code> ready to check out!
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
                        className="py-2 px-3 rounded-xl border border-emerald-600/40 bg-[var(--bg-surface)] text-xs font-bold hover:border-emerald-600 inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        {copiedId === 'ceres_script' ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600" /> Copied 1-Click Script!
                          </>
                        ) : (
                          <>
                            <Terminal className="w-3.5 h-3.5 text-emerald-600" /> Copy CERES Auto-Fill Script
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {/* Skipped/Bulk-Covered Items */}
                {skippedLines.length > 0 && (
                  <div className="text-[11px] text-[var(--text-secondary)]">
                    <strong>Already stocked this week (multi-week cadence):</strong>{' '}
                    {skippedLines
                      .map((l) => `${l.item.name.split('(')[0].trim()} (every ${l.line.cadenceWeeks}w)`)
                      .join(' · ')}
                  </div>
                )}
              </div>

              {/* Dispatch Action Buttons */}
              {s.hasItemsDueThisWeek && (
                <div className="flex flex-wrap gap-2 pt-3 border-t border-[var(--border-subtle)]">
                  {shopifyInfo ? (
                    <a
                      href={shopifyInfo.url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex-1 min-w-[210px] py-2.5 px-3.5 rounded-xl bg-[var(--accent-forest)] text-white dark:text-emerald-950 text-xs font-extrabold text-center hover:opacity-90 inline-flex items-center justify-center gap-1.5 shadow-xs"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      Checkout on {store.shortName} ({shopifyInfo.matchedCount} Pre-Filled) →
                    </a>
                  ) : s.storeId === 'specialty' && dueLines.length === 1 ? (
                    <a
                      href={dueLines[0].item.productUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="flex-1 min-w-[160px] py-2.5 px-3 rounded-xl bg-[var(--accent-forest)] text-white dark:text-emerald-950 text-xs font-bold text-center hover:opacity-90 inline-flex items-center justify-center gap-1.5"
                    >
                      Open Direct Brand Store <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    <>
                      <a
                        href={store.cartUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="flex-1 min-w-[140px] py-2.5 px-3 rounded-xl bg-[var(--accent-forest)] text-white dark:text-emerald-950 text-xs font-bold text-center hover:opacity-90 inline-flex items-center justify-center gap-1.5"
                      >
                        Open {store.shortName} Cart <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                      {s.storeId !== 'ceres' && dueLines.length > 1 && (
                        <button
                          onClick={() => openAllProductTabs(s)}
                          className="py-2 px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-xs font-semibold hover:border-emerald-600 inline-flex items-center gap-1 cursor-pointer"
                          title="Open every due product page for this store in new tabs"
                        >
                          <Layers className="w-3.5 h-3.5" /> Open {dueLines.length} Tabs
                        </button>
                      )}
                    </>
                  )}

                  <button
                    onClick={() =>
                      copyText(`brave_${s.storeId}`, buildBraveAutoFillBrief(s, profile, weekNumber))
                    }
                    className="py-2 px-3 rounded-xl border border-emerald-600/40 bg-emerald-600/10 text-emerald-800 dark:text-emerald-300 text-xs font-semibold hover:bg-emerald-600/20 inline-flex items-center gap-1.5 cursor-pointer"
                    title="Copy structured prompt for Antigravity Chrome Connector to populate your live Brave cart automatically"
                  >
                    {copiedId === `brave_${s.storeId}` ? (
                      <>
                        <Check className="w-3.5 h-3.5" /> Copied Brave Brief!
                      </>
                    ) : (
                      <>
                        <ClipboardCopy className="w-3.5 h-3.5" /> Brave Auto-Fill
                      </>
                    )}
                  </button>

                  <button
                    onClick={() =>
                      copyText(`list_${s.storeId}`, buildPlainChecklist(s, weekNumber))
                    }
                    className="py-2 px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-xs font-medium hover:border-emerald-600 inline-flex items-center gap-1 cursor-pointer"
                  >
                    {copiedId === `list_${s.storeId}` ? 'Copied!' : 'Sheet'}
                  </button>

                  <button
                    onClick={() => handleLog(s)}
                    className="py-2 px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs font-semibold hover:border-emerald-600 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    {loggedStoreId === s.storeId ? 'Logged!' : 'Log Placed'}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
