import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  FileSearch,
  Home,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { CartLine, CatalogItem } from '../types';
import { STORES } from '../data/stores';
import type { BasketAnalysis } from '../engine/nutrition';

interface NonToxicHomeViewProps {
  catalog: CatalogItem[];
  cart: CartLine[];
  analysis: BasketAnalysis;
  onUpdateLine: (itemId: string, qty: number, cadenceWeeks?: number) => void;
  onAddBundle: (itemIds: string[]) => void;
  onInspectItem: (item: CatalogItem) => void;
}

export const NonToxicHomeView: React.FC<NonToxicHomeViewProps> = ({
  catalog,
  cart,
  analysis,
  onUpdateLine,
  onAddBundle,
  onInspectItem,
}) => {
  const nonToxicItems = catalog.filter((i) => i.category === 'non_toxic_home');
  const inCartSet = new Set(cart.filter((l) => l.qtyPerOrder > 0).map((l) => l.itemId));

  return (
    <div className="space-y-6">
      {/* Ancestral Zero-Toxin Home Hero */}
      <div className="rounded-2xl border border-emerald-600/30 bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-900 text-white p-6 shadow-md">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 text-[11px] font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" />
              Full-INCI Audited · Zero Fluoride · Zero SLS · Zero PFAS · Zero Seed Oils · Zero PEGs
            </div>
            <h2 className="font-display text-2xl font-semibold">
              Non-Toxic Home, Personal Care &amp; Kitchen Purity (12 Audited Champions)
            </h2>
            <p className="text-xs text-emerald-100/90 leading-relaxed">
              Every product below passed a strict ingredient-by-ingredient Australian audit (10/12
              items support <strong>1-Click Pre-Filled Shopify Cart</strong> at Australian Organic
              Products Keysborough &amp; Biome Eco Stores). Click <strong>Research Dossier</strong>{' '}
              on any card to inspect the full INCI breakdown, toxin-risk science, and usage tips.
            </p>
          </div>

          <div className="flex flex-col items-end gap-2">
            <div className="rounded-xl bg-white/10 backdrop-blur-xs px-4 py-2.5 text-right">
              <div className="text-[10px] uppercase tracking-wider text-emerald-200">
                Purity Score · Amortized Home Care
              </div>
              <div className="text-2xl font-bold font-mono-num">
                {analysis.purityScore}% · ${analysis.weeklyAmortizedNonFoodAud.toFixed(2)}/wk
              </div>
            </div>
            <button
              onClick={() =>
                onAddBundle([
                  'nt_dr_bronner_toothpaste',
                  'nt_turtle_tribe_floss_brush',
                  'nt_soapberries_laundry',
                  'nt_abode_kinkin_dish',
                  'nt_dr_bronners_castile',
                  'nt_no_pong_deodorant',
                  'nt_koala_eco_surface',
                ])
              }
              className="px-3.5 py-2 rounded-xl bg-white text-emerald-950 text-xs font-bold hover:bg-emerald-50 transition inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              + Add 7-Item Daily Non-Toxic Starter (~$11.30/wk)
            </button>
          </div>
        </div>
      </div>

      {/* Audit Disqualification Callout */}
      <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 flex items-start gap-3 text-xs">
        <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold text-amber-900 dark:text-amber-200">
            Why Deep Product Research Matters — Disqualified Greenwashed Trap:
          </span>{' '}
          <span className="text-amber-900/90 dark:text-amber-200/90">
            During full-INCI TGA verification, <em>SurfMud Mineral Sunscreen SPF 50+</em> was
            disqualified for containing <code>Dimeticone 350</code> (silicone),{' '}
            <code>PEG-30 Dipolyhydroxystearate</code>, and <code>Polyethylene</code> (microplastic).
            Only 100% clean TGA-listed <strong>SunButter SPF 50 (AUST L 378139)</strong> &amp;{' '}
            <strong>Little Urchin Clear Zinc (AUST L 375131)</strong> passed.
          </span>
        </div>
      </div>

      {/* 12 Audited Non-Toxic Product Cards with Images */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {nonToxicItems.map((item) => {
          const added = inCartSet.has(item.id);
          const store = STORES[item.storeId];
          return (
            <div
              key={item.id}
              className={`rounded-2xl border overflow-hidden flex flex-col justify-between transition ${
                added
                  ? 'border-emerald-600 bg-[var(--bg-surface)] ring-1 ring-emerald-600/20 shadow-sm'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-emerald-600/40'
              }`}
            >
              <div>
                {/* Product Image Header */}
                <div
                  onClick={() => onInspectItem(item)}
                  className="h-44 w-full bg-white border-b border-[var(--border-subtle)] relative overflow-hidden cursor-pointer group flex items-center justify-center"
                >
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      loading="lazy"
                      className="w-full h-full object-contain p-3 group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-teal-700/50 p-4 text-center">
                      <Home className="w-10 h-10 mb-1" />
                      <span className="text-[10px] font-semibold uppercase tracking-wider">
                        Audited Non-Toxic
                      </span>
                    </div>
                  )}
                  <span
                    className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md text-[10px] font-bold text-white shadow-xs"
                    style={{ backgroundColor: store.accentColor }}
                  >
                    {store.shortName}
                  </span>
                  {item.shopifyVariantId && (
                    <span className="absolute bottom-2 left-2 px-1.5 py-0.5 rounded bg-emerald-600 text-white text-[9px] font-bold shadow-xs">
                      ⚡ 1-Click Cart
                    </span>
                  )}
                  <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md text-[10px] font-mono-num font-bold bg-black/75 text-white">
                    ~${(item.priceAud / item.defaultCadenceWeeks).toFixed(2)}/wk
                  </span>
                </div>

                <div className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <h3
                      onClick={() => onInspectItem(item)}
                      className="text-sm font-bold leading-snug cursor-pointer hover:text-emerald-700 dark:hover:text-emerald-400"
                    >
                      {item.name}
                    </h3>
                    <div className="text-right shrink-0 font-mono-num">
                      <div className="text-base font-bold">${item.priceAud.toFixed(2)}</div>
                      <div className="text-[10px] text-[var(--text-secondary)]">
                        /{item.defaultCadenceWeeks}w
                      </div>
                    </div>
                  </div>

                  <p className="text-[11px] text-[var(--text-secondary)]">{item.unitLabel}</p>

                  {/* Confirmed Absent Toxin Pills */}
                  {item.research && (
                    <div className="flex flex-wrap gap-1">
                      {item.research.toxinsConfirmedAbsent.slice(0, 4).map((t) => (
                        <span
                          key={t}
                          className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-600/10 text-emerald-800 dark:text-emerald-300"
                        >
                          <CheckCircle2 className="w-2.5 h-2.5" /> {t}
                        </span>
                      ))}
                    </div>
                  )}

                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed line-clamp-2">
                    {item.research?.whyOrganicOrPurityRisk ?? item.sourcingNote}
                  </p>
                </div>
              </div>

              <div className="px-4 py-3 border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <button
                    onClick={() => onInspectItem(item)}
                    className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <FileSearch className="w-3.5 h-3.5" /> Research Dossier
                  </button>
                  <a
                    href={item.productUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[11px] text-[var(--text-secondary)] hover:text-emerald-600 inline-flex items-center gap-0.5"
                  >
                    Site <ExternalLink className="w-3 h-3" />
                  </a>
                </div>

                {added ? (
                  <button
                    onClick={() => onUpdateLine(item.id, 0)}
                    className="px-2.5 py-1.5 rounded-xl bg-emerald-600/15 text-emerald-700 dark:text-emerald-300 text-xs font-bold inline-flex items-center gap-1 hover:bg-red-500/15 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" /> In Basket
                  </button>
                ) : (
                  <button
                    onClick={() => onUpdateLine(item.id, 1, item.defaultCadenceWeeks)}
                    className="px-3 py-1.5 rounded-xl bg-[var(--accent-forest)] text-white dark:text-emerald-950 text-xs font-bold inline-flex items-center gap-1 hover:opacity-90 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
