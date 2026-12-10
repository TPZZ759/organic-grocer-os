import React, { useEffect, useState } from 'react';
import {
  X,
  ShieldCheck,
  ExternalLink,
  MapPin,
  Clock,
  Leaf,
  CheckCircle2,
  FileCheck2,
  Plus,
  AlertTriangle,
  ChefHat,
  Zap,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import type { CatalogItem, LiveItemStatus } from '../types';
import { STORES } from '../data/stores';
import { buildSingleShopifyBuyUrl } from '../engine/dispatch';
import { getItemFodmap, fodmapBadgeText } from '../engine/fodmap';
import { checkItemLiveOnStore, formatRelativeSyncTime } from '../engine/liveSync';

interface ProductDossierModalProps {
  item: CatalogItem | null;
  liveStatus?: LiveItemStatus;
  onLiveStatusUpdate?: (itemId: string, status: LiveItemStatus) => void;
  onClose: () => void;
  onAddToBasket: (item: CatalogItem) => void;
}

export const ProductDossierModal: React.FC<ProductDossierModalProps> = ({
  item,
  liveStatus,
  onLiveStatusUpdate,
  onClose,
  onAddToBasket,
}) => {
  const [checkingLive, setCheckingLive] = useState(false);

  // Automatically verify live price & stock directly against the opposing Shopify store when opened!
  useEffect(() => {
    if (!item) return;
    const store = STORES[item.storeId];
    if (!store || store.platform !== 'shopify') return;

    let cancelled = false;
    setCheckingLive(true);
    checkItemLiveOnStore(item)
      .then((res) => {
        if (!cancelled && res && onLiveStatusUpdate) {
          onLiveStatusUpdate(item.id, res);
        }
      })
      .finally(() => {
        if (!cancelled) setCheckingLive(false);
      });

    return () => {
      cancelled = true;
    };
  }, [item?.id]);

  if (!item) return null;
  const store = STORES[item.storeId];
  const n = item.nutrientsPer100g;
  const effectivePrice = liveStatus?.priceAud ?? item.priceAud;
  const isOutOfStock = liveStatus ? !liveStatus.inStock : item.inStock === false;
  const directShopifyUrl = buildSingleShopifyBuyUrl(item, 1);
  const fodmap = getItemFodmap(item);

  const handleManualRecheck = async () => {
    setCheckingLive(true);
    const res = await checkItemLiveOnStore(item);
    if (res && onLiveStatusUpdate) onLiveStatusUpdate(item.id, res);
    setCheckingLive(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Hero Image + Title */}
        <div className="relative bg-[var(--bg-subtle)] flex flex-col sm:flex-row gap-5 p-6 border-b border-[var(--border-subtle)]">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--accent-forest)] cursor-pointer"
            aria-label="Close dossier"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="w-full sm:w-44 h-44 rounded-xl overflow-hidden bg-white border border-[var(--border-subtle)] shrink-0 flex items-center justify-center">
            {item.imageUrl ? (
              <img
                src={item.imageUrl}
                alt={item.name}
                className={`w-full h-full ${
                  item.isNonFood ? 'object-contain p-2' : 'object-cover'
                }`}
              />
            ) : (
              <div className="flex flex-col items-center justify-center text-[var(--text-secondary)] p-4 text-center">
                <Leaf className="w-10 h-10 text-emerald-600/60 mb-1" />
                <span className="text-[10px] uppercase tracking-wider font-semibold">
                  {item.category.replace('_', ' ')}
                </span>
              </div>
            )}
          </div>

          <div className="space-y-2 pr-6">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span
                className="px-2 py-0.5 rounded text-[10px] font-bold text-white"
                style={{ backgroundColor: store.accentColor }}
              >
                {store.name}
              </span>
              {item.shopifyVariantId && (
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[var(--accent-forest)] text-white dark:text-emerald-950 inline-flex items-center gap-1">
                  <Zap className="w-2.5 h-2.5" /> Direct Cart Ready
                </span>
              )}
              {item.ceresSlug && (
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500 text-black inline-flex items-center gap-1">
                  <Zap className="w-2.5 h-2.5" /> CERES Auto-Fill
                </span>
              )}
            </div>
            <h3 className="font-display text-xl font-bold leading-snug">{item.name}</h3>
            <div className="flex items-baseline gap-2 font-mono-num flex-wrap">
              <span className="text-2xl font-bold">${effectivePrice.toFixed(2)}</span>
              {liveStatus?.priceChangedFrom && (
                <span className="text-xs line-through text-[var(--text-secondary)]">
                  ${liveStatus.priceChangedFrom.toFixed(2)}
                </span>
              )}
              <span className="text-xs text-[var(--text-secondary)]">
                AUD · {item.unitLabel}
              </span>
            </div>

            {/* Live Direct-From-Store Status Bar */}
            {store.platform === 'shopify' && (
              <div className="flex items-center gap-2 text-xs pt-0.5">
                {checkingLive ? (
                  <span className="inline-flex items-center gap-1.5 text-[var(--text-secondary)]">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    Checking live price &amp; stock on {store.shortName}…
                  </span>
                ) : isOutOfStock ? (
                  <span className="inline-flex items-center gap-1.5 text-red-700 dark:text-red-400 font-bold">
                    ● Currently Out of Stock on {store.shortName}
                  </span>
                ) : liveStatus ? (
                  <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-semibold">
                    ● Live from {store.shortName}: In Stock ({formatRelativeSyncTime(liveStatus.checkedAtIso)})
                  </span>
                ) : (
                  <span className="text-[var(--text-secondary)]">
                    Synced from live store catalog
                  </span>
                )}
                {!checkingLive && (
                  <button
                    onClick={handleManualRecheck}
                    className="text-[11px] underline text-[var(--text-secondary)] hover:text-[var(--accent-forest)] cursor-pointer"
                  >
                    Re-check
                  </button>
                )}
              </div>
            )}

            <div className="flex flex-wrap gap-1 pt-0.5">
              {item.certBadges.map((b) => (
                <span
                  key={b}
                  className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[var(--bg-surface)] border border-[var(--border-subtle)]"
                >
                  {b}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Deep Research Dossier Body */}
        <div className="p-6 space-y-4 text-xs">
          {/* Monash-Aligned FODMAP Guide (Food Items) */}
          {fodmap.level !== 'na' && (
            <div
              className={`rounded-xl border p-3.5 space-y-1.5 ${
                fodmap.level === 'low'
                  ? 'bg-emerald-600/8 border-emerald-600/30'
                  : fodmap.level === 'moderate'
                  ? 'bg-amber-500/10 border-amber-500/35'
                  : 'bg-rose-500/10 border-rose-500/35'
              }`}
            >
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="text-[11px] uppercase tracking-wider font-bold flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  FODMAP Guide:{' '}
                  <span
                    className={
                      fodmap.level === 'low'
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : fodmap.level === 'moderate'
                        ? 'text-amber-800 dark:text-amber-300'
                        : 'text-rose-700 dark:text-rose-300'
                    }
                  >
                    {fodmapBadgeText(fodmap.level)}
                  </span>
                </div>
                {fodmap.triggers.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {fodmap.triggers.map((t) => (
                      <span
                        key={t}
                        className="px-2 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[10px] font-semibold"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <p className="text-xs text-[var(--text-primary)] leading-relaxed">
                {fodmap.safeServeNote}
              </p>
            </div>
          )}

          {/* Why Buy Organic / Toxin Risk Audit */}
          {item.research?.whyOrganicOrPurityRisk && (
            <div className="rounded-xl bg-amber-500/10 border border-amber-500/35 p-3.5 space-y-1">
              <div className="text-[10px] uppercase tracking-wider font-bold text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" /> Why Organic / Toxin-Risk Research
              </div>
              <p className="text-xs text-[var(--text-primary)] leading-relaxed font-medium">
                {item.research.whyOrganicOrPurityRisk}
              </p>
            </div>
          )}

          {/* Farm Origin & Certification */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] p-3.5 space-y-1">
              <div className="text-[10px] uppercase tracking-wider font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" /> Farm / Producer Origin
              </div>
              <p className="text-xs font-medium text-[var(--text-primary)] leading-relaxed">
                {item.research?.farmOrBrandOrigin ?? item.sourcingNote}
              </p>
            </div>
            <div className="rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] p-3.5 space-y-1">
              <div className="text-[10px] uppercase tracking-wider font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                <FileCheck2 className="w-3.5 h-3.5" /> Certification &amp; Audit
              </div>
              <p className="text-xs font-medium text-[var(--text-primary)] leading-relaxed">
                {item.research?.certificationDetails ?? item.certBadges.join(' · ')}
              </p>
            </div>
          </div>

          {/* Full Ingredients */}
          {item.research?.fullIngredients && (
            <div className="rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] p-3.5 space-y-1">
              <div className="text-[10px] uppercase tracking-wider font-bold text-[var(--text-secondary)]">
                Full Ingredient / Material Breakdown
              </div>
              <p className="text-xs leading-relaxed text-[var(--text-primary)]">
                {item.research.fullIngredients}
              </p>
            </div>
          )}

          {/* Confirmed Absent Toxins */}
          {item.research?.toxinsConfirmedAbsent && item.research.toxinsConfirmedAbsent.length > 0 && (
            <div className="space-y-2">
              <div className="text-[10px] uppercase tracking-wider font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" /> Toxin-Free Purity Audit (Confirmed Absent)
              </div>
              <div className="flex flex-wrap gap-1.5">
                {item.research.toxinsConfirmedAbsent.map((t) => (
                  <span
                    key={t}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600/10 text-emerald-800 dark:text-emerald-300 font-semibold text-[11px]"
                  >
                    <CheckCircle2 className="w-3 h-3" /> {t}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Prep & Storage Science */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {item.research?.prepAndUseTip && (
              <div className="rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] p-3.5 space-y-1">
                <div className="text-[10px] uppercase tracking-wider font-bold text-sky-700 dark:text-sky-400 flex items-center gap-1">
                  <ChefHat className="w-3.5 h-3.5" /> How to Prep, Cook &amp; Use
                </div>
                <p className="text-xs text-[var(--text-primary)] leading-relaxed">
                  {item.research.prepAndUseTip}
                </p>
              </div>
            )}

            {item.freshnessTip && (
              <div className="rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] p-3.5 space-y-1">
                <div className="text-[10px] uppercase tracking-wider font-bold text-amber-700 dark:text-amber-400 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> Freshness &amp; Storage (
                  {item.storage === 'freezer'
                    ? `Freezer ${item.freezerDays ?? 120}d`
                    : `${item.shelfLifeDays ?? 7}d`}
                  )
                </div>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  {item.freshnessTip}
                </p>
              </div>
            )}
          </div>

          {item.research?.auditNote && (
            <div className="rounded-xl bg-emerald-600/5 border border-emerald-600/25 p-3.5 space-y-1">
              <div className="text-[10px] uppercase tracking-wider font-bold text-emerald-700 dark:text-emerald-400">
                Biochemical / Value Audit Note
              </div>
              <p className="text-xs text-[var(--text-primary)] leading-relaxed">
                {item.research.auditNote}
              </p>
            </div>
          )}

          {/* Per-100g Nutritional Snapshot (Food items only) */}
          {!item.isNonFood && n.kcal > 0 && (
            <div className="rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] p-3.5 space-y-2">
              <div className="text-[10px] uppercase tracking-wider font-bold text-[var(--text-secondary)]">
                Verified Nutrition Profile (Per 100g Edible)
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 font-mono-num text-center">
                <div className="rounded-lg bg-[var(--bg-surface)] p-2">
                  <div className="text-[10px] text-[var(--text-secondary)]">Energy</div>
                  <div className="font-bold">{Math.round(n.kcal)} kcal</div>
                </div>
                <div className="rounded-lg bg-[var(--bg-surface)] p-2">
                  <div className="text-[10px] text-[var(--text-secondary)]">Protein</div>
                  <div className="font-bold">{n.protein.toFixed(1)} g</div>
                </div>
                <div className="rounded-lg bg-[var(--bg-surface)] p-2">
                  <div className="text-[10px] text-[var(--text-secondary)]">Fat</div>
                  <div className="font-bold">{n.fat.toFixed(1)} g</div>
                </div>
                <div className="rounded-lg bg-[var(--bg-surface)] p-2">
                  <div className="text-[10px] text-[var(--text-secondary)]">Fiber</div>
                  <div className="font-bold">{n.fiber.toFixed(1)} g</div>
                </div>
                <div className="rounded-lg bg-[var(--bg-surface)] p-2">
                  <div className="text-[10px] text-[var(--text-secondary)]">Calcium</div>
                  <div className="font-bold">{Math.round(n.calcium)} mg</div>
                </div>
                <div className="rounded-lg bg-[var(--bg-surface)] p-2">
                  <div className="text-[10px] text-[var(--text-secondary)]">EPA+DHA</div>
                  <div className="font-bold">{Math.round(n.epaDhaMg)} mg</div>
                </div>
              </div>
            </div>
          )}

          {/* Footer Actions */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-3 border-t border-[var(--border-subtle)]">
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={item.productUrl}
                target="_blank"
                rel="noreferrer"
                className="px-3.5 py-2 rounded-xl border border-[var(--border-subtle)] text-xs font-semibold hover:border-[var(--accent-forest)] inline-flex items-center gap-1.5"
              >
                Official Store Page <ExternalLink className="w-3.5 h-3.5" />
              </a>
              {directShopifyUrl && !isOutOfStock && (
                <a
                  href={directShopifyUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3.5 py-2 rounded-xl border border-emerald-600/40 bg-emerald-600/10 text-emerald-800 dark:text-emerald-300 text-xs font-bold hover:bg-emerald-600/20 inline-flex items-center gap-1.5"
                >
                  <Zap className="w-3.5 h-3.5" /> Direct 1-Item Checkout →
                </a>
              )}
            </div>
            <button
              disabled={isOutOfStock}
              onClick={() => {
                onAddToBasket(item);
                onClose();
              }}
              className="px-4 py-2 rounded-xl bg-[var(--accent-forest)] text-white dark:text-emerald-950 text-xs font-bold hover:opacity-90 disabled:opacity-45 disabled:cursor-not-allowed inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />{' '}
              {isOutOfStock ? 'Out of Stock' : 'Add to Basket'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
