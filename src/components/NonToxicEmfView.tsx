import React from 'react';
import {
  CheckCircle2,
  Circle,
  ExternalLink,
  Home,
  Plus,
  Radio,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { CartLine, CatalogItem } from '../types';
import { EMF_AND_CIRCADIAN_PROTOCOL } from '../data/seasonality';
import { STORES } from '../data/stores';
import type { BasketAnalysis } from '../engine/nutrition';

interface NonToxicEmfViewProps {
  catalog: CatalogItem[];
  cart: CartLine[];
  analysis: BasketAnalysis;
  emfChecklistDone: Record<string, boolean>;
  onToggleEmfCheck: (id: string) => void;
  onUpdateLine: (itemId: string, qty: number, cadenceWeeks?: number) => void;
  onAddBundle: (itemIds: string[]) => void;
}

export const NonToxicEmfView: React.FC<NonToxicEmfViewProps> = ({
  catalog,
  cart,
  analysis,
  emfChecklistDone,
  onToggleEmfCheck,
  onUpdateLine,
  onAddBundle,
}) => {
  const nonToxicItems = catalog.filter((i) => i.category === 'non_toxic_home');
  const emfItems = catalog.filter((i) => i.category === 'emf_circadian');
  const inCartSet = new Set(cart.filter((l) => l.qtyPerOrder > 0).map((l) => l.itemId));

  const doneCount = EMF_AND_CIRCADIAN_PROTOCOL.filter((c) => emfChecklistDone[c.id]).length;

  return (
    <div className="space-y-6">
      {/* Ancestral Human Environment Banner */}
      <div className="rounded-2xl border border-emerald-600/30 bg-gradient-to-br from-emerald-950/95 via-emerald-900/90 to-teal-900/90 text-white p-6 shadow-md">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 text-[11px] font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" />
              Zero Pesticides · Zero GMOs · Zero Seed Oils · Zero Endocrine Disruptors
            </div>
            <h2 className="font-display text-2xl font-semibold">
              Ancestral Non-Toxic Home &amp; Low-EMF One-Stop Shop
            </h2>
            <p className="text-xs text-emerald-100/90 leading-relaxed">
              Bundle fluoride-free toothpaste, fragrance-free laundry &amp; dish detergents,
              Castile soap, tallow balm, and water filtration right into your existing CERES /
              Wholesome Market / Keysborough carts — plus pair free inverse-square-law RF reduction
              with practical low-EMF &amp; circadian gear.
            </p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <div className="rounded-xl bg-white/10 backdrop-blur-xs px-4 py-2.5 text-right">
              <div className="text-[10px] uppercase tracking-wider text-emerald-200">
                Purity Score · Home/EMF Spend
              </div>
              <div className="text-2xl font-bold font-mono-num">
                {analysis.purityScore}% · ${analysis.weeklyAmortizedNonFoodAud.toFixed(2)}/wk
              </div>
            </div>
            <button
              onClick={() =>
                onAddBundle([
                  'nt_toothpaste_nha',
                  'nt_laundry_detergent',
                  'nt_dish_liquid',
                  'nt_dr_bronners_castile',
                  'nt_deodorant_natural',
                ])
              }
              className="px-3.5 py-2 rounded-xl bg-white text-emerald-950 text-xs font-bold hover:bg-emerald-50 transition inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              + Add Core Non-Toxic Home Starter (~$9.80/wk)
            </button>
          </div>
        </div>
      </div>

      {/* SECTION 1: Non-Toxic Personal Care, Laundry, Dish & Kitchen */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-semibold flex items-center gap-2">
            <Home className="w-5 h-5 text-teal-600" />
            Non-Toxic Oral Care, Detergents, Body &amp; Water Purity
          </h3>
          <span className="text-xs text-[var(--text-secondary)]">
            Amortized across 6–52 week replacement cycles
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3.5">
          {nonToxicItems.map((item) => {
            const added = inCartSet.has(item.id);
            const store = STORES[item.storeId];
            return (
              <div
                key={item.id}
                className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 transition ${
                  added
                    ? 'border-emerald-600 bg-[var(--bg-surface)] ring-1 ring-emerald-600/20'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[10px]">
                    <span
                      className="px-2 py-0.5 rounded font-bold text-white"
                      style={{ backgroundColor: store.accentColor }}
                    >
                      {store.shortName}
                    </span>
                    <span className="font-mono-num text-[var(--text-secondary)]">
                      ~${(item.priceAud / item.defaultCadenceWeeks).toFixed(2)}/wk
                    </span>
                  </div>
                  <h4 className="text-sm font-semibold leading-snug">{item.name}</h4>
                  <div className="text-xs font-mono-num font-bold">
                    ${item.priceAud.toFixed(2)}{' '}
                    <span className="font-normal text-[var(--text-secondary)]">
                      · {item.unitLabel}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {item.certBadges.map((b) => (
                      <span
                        key={b}
                        className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-teal-500/15 text-teal-800 dark:text-teal-300"
                      >
                        {b}
                      </span>
                    ))}
                  </div>
                  <p className="text-[11px] text-[var(--text-secondary)]">{item.sourcingNote}</p>
                </div>

                <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between">
                  <a
                    href={item.productUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[11px] text-[var(--text-secondary)] hover:text-emerald-600 inline-flex items-center gap-1"
                  >
                    View <ExternalLink className="w-3 h-3" />
                  </a>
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
                      className="px-3 py-1.5 rounded-xl bg-[var(--bg-subtle)] hover:bg-[var(--accent-forest)] hover:text-white dark:hover:text-emerald-950 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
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

      {/* SECTION 2: Low-EMF & Circadian Environment Protocol + Hardware */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Free-First Physics & Circadian Checklist */}
        <div className="lg:col-span-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-lg font-semibold flex items-center gap-2">
                <Radio className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                Low-EMF &amp; Circadian Hygiene Protocol
              </h3>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                Start with distance &amp; source elimination (free, &gt;90% RF drop via inverse-square
                law) before spending on shielding.
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full text-xs font-mono-num font-bold bg-indigo-500/15 text-indigo-700 dark:text-indigo-300">
              {doneCount}/{EMF_AND_CIRCADIAN_PROTOCOL.length}
            </span>
          </div>

          <div className="space-y-2.5">
            {EMF_AND_CIRCADIAN_PROTOCOL.map((chk) => {
              const checked = Boolean(emfChecklistDone[chk.id]);
              return (
                <div
                  key={chk.id}
                  onClick={() => onToggleEmfCheck(chk.id)}
                  className={`rounded-xl border p-3.5 transition cursor-pointer flex items-start gap-3 ${
                    checked
                      ? 'border-emerald-600/40 bg-emerald-600/5'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-indigo-500/40'
                  }`}
                >
                  {checked ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="w-5 h-5 text-[var(--text-secondary)] shrink-0 mt-0.5" />
                  )}
                  <div className="flex-1 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`text-xs font-bold ${
                          checked ? 'line-through opacity-70' : ''
                        }`}
                      >
                        {chk.title}
                      </span>
                      <div className="flex items-center gap-1.5 text-[10px]">
                        <span className="px-1.5 py-0.5 rounded bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 font-semibold">
                          {chk.impact}
                        </span>
                        <span className="font-mono-num text-[var(--text-secondary)]">
                          {chk.costLabel}
                        </span>
                      </div>
                    </div>
                    <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">
                      {chk.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Curated Low-EMF & Circadian Hardware Cart */}
        <div className="lg:col-span-6 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-semibold">
              Curated Low-EMF &amp; Circadian Hardware (One-Time Upgrades)
            </h3>
            <button
              onClick={() =>
                onAddBundle(['emf_router_timer', 'emf_ethernet_kit', 'emf_circadian_bulbs'])
              }
              className="text-xs font-bold text-indigo-700 dark:text-indigo-300 hover:underline cursor-pointer"
            >
              + Add Essential 3-Piece Kit ($147 one-time)
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {emfItems.map((item) => {
              const added = inCartSet.has(item.id);
              return (
                <div
                  key={item.id}
                  className={`rounded-2xl border p-4 flex flex-col justify-between gap-2.5 ${
                    added
                      ? 'border-indigo-500 bg-[var(--bg-surface)] ring-1 ring-indigo-500/20'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="px-2 py-0.5 rounded font-bold bg-indigo-600 text-white">
                        One-Time Upgrade
                      </span>
                      <span className="font-mono-num text-[var(--text-secondary)]">
                        ${(item.priceAud / 52).toFixed(2)}/wk amort.
                      </span>
                    </div>
                    <h4 className="text-xs font-bold leading-snug">{item.name}</h4>
                    <div className="text-sm font-mono-num font-bold">${item.priceAud.toFixed(2)}</div>
                    <p className="text-[11px] text-[var(--text-secondary)]">{item.sourcingNote}</p>
                    {item.freshnessTip && (
                      <p className="text-[10px] text-indigo-700 dark:text-indigo-300 italic">
                        Tip: {item.freshnessTip}
                      </p>
                    )}
                  </div>

                  <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between">
                    <a
                      href={item.productUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[11px] text-[var(--text-secondary)] hover:text-indigo-600 inline-flex items-center gap-1"
                    >
                      Source <ExternalLink className="w-3 h-3" />
                    </a>
                    {added ? (
                      <button
                        onClick={() => onUpdateLine(item.id, 0)}
                        className="px-2.5 py-1 rounded-xl bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 text-xs font-bold cursor-pointer"
                      >
                        In Basket ✓
                      </button>
                    ) : (
                      <button
                        onClick={() => onUpdateLine(item.id, 1, 52)}
                        className="px-2.5 py-1 rounded-xl bg-[var(--bg-subtle)] hover:bg-indigo-600 hover:text-white text-xs font-semibold cursor-pointer inline-flex items-center gap-1"
                      >
                        <Plus className="w-3 h-3" /> Add
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
