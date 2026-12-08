import React from 'react';
import {
  Clock,
  Flame,
  Leaf,
  Snowflake,
  Sun,
  CalendarDays,
  ArrowRightLeft,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import type { BasketAnalysis } from '../engine/nutrition';
import type { HouseholdProfile, Season } from '../types';
import { MELBOURNE_SEASONS } from '../data/seasonality';
import { STORES } from '../data/stores';

interface FreshnessSeasonViewProps {
  analysis: BasketAnalysis;
  profile: HouseholdProfile;
  onChangeSeason: (s: Season) => void;
  onChangeDeliveryDay: (dayIdx: number) => void;
  onSwapOffSeasonCapsicum: () => void;
  onSwapFreshStrawberriesToFrozen: () => void;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DELIVERY_DAY_OPTIONS = [
  { idx: 1, label: 'Monday (CERES / Holy)' },
  { idx: 3, label: 'Wednesday (LOD / CERES)' },
  { idx: 4, label: 'Thursday (Peninsula / Holy / CERES)' },
  { idx: 5, label: 'Friday (CERES / GreenSoul)' },
  { idx: 6, label: 'Saturday (CERES / GreenSoul)' },
];

export const FreshnessSeasonView: React.FC<FreshnessSeasonViewProps> = ({
  analysis,
  profile,
  onChangeSeason,
  onChangeDeliveryDay,
  onSwapOffSeasonCapsicum,
  onSwapFreshStrawberriesToFrozen,
}) => {
  const seasonMeta = MELBOURNE_SEASONS[profile.season];

  const dayOffsetLabel = (offsetDays: number) => {
    const idx = (profile.primaryDeliveryDay + offsetDays) % 7;
    return WEEKDAYS[idx];
  };

  const hasOffSeasonCapsicum = analysis.offSeasonItems.some((i) => i.id.includes('capsicum'));
  const hasFreshStrawberries = analysis.spoilageTimeline.urgentDays1to3.some((x) =>
    x.item.id.includes('strawberries')
  );

  return (
    <div className="space-y-6">
      {/* Top Controls: Delivery Day & Melbourne Season */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold flex items-center gap-2">
              <CalendarDays className="w-5 h-5 text-emerald-600" />
              Delivery-Day Freshness Planner
            </h2>
            <span className="text-xs font-mono-num px-2.5 py-1 rounded-full bg-emerald-600/15 text-emerald-700 dark:text-emerald-300 font-semibold">
              Drop Day: {WEEKDAYS[profile.primaryDeliveryDay]}
            </span>
          </div>
          <p className="text-xs text-[var(--text-secondary)]">
            Pick your primary Lyndhurst 3975 delivery day to map exact spoilage windows and eat-first
            sequence across your 7-day cycle (zero food waste).
          </p>
          <div className="flex flex-wrap gap-1.5">
            {DELIVERY_DAY_OPTIONS.map((opt) => (
              <button
                key={opt.idx}
                onClick={() => onChangeDeliveryDay(opt.idx)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                  profile.primaryDeliveryDay === opt.idx
                    ? 'bg-[var(--accent-forest)] text-white dark:text-emerald-950'
                    : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <div className="text-[11px] text-[var(--text-secondary)] pt-1">
            <strong>Store Drop Compatibility:</strong>{' '}
            {analysis.storeSummaries
              .map((s) => `${STORES[s.storeId].shortName} (${STORES[s.storeId].deliveryDays})`)
              .join(' · ')}
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold flex items-center gap-2">
              <Sun className="w-5 h-5 text-amber-500" />
              Melbourne Seasonality Engine
            </h2>
            <span className="text-xs font-mono-num px-2.5 py-1 rounded-full bg-emerald-600/15 text-emerald-700 dark:text-emerald-300 font-bold">
              {analysis.seasonalAlignmentPct}% Peak In-Season
            </span>
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {(['summer', 'autumn', 'winter', 'spring'] as Season[]).map((s) => (
              <button
                key={s}
                onClick={() => onChangeSeason(s)}
                className={`py-2 px-2 rounded-xl text-xs font-semibold capitalize transition cursor-pointer ${
                  profile.season === s
                    ? 'bg-[var(--accent-forest)] text-white dark:text-emerald-950'
                    : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {s}
                <div className="text-[9px] font-normal opacity-80">
                  {MELBOURNE_SEASONS[s].months}
                </div>
              </button>
            ))}
          </div>
          <p className="text-xs text-[var(--text-secondary)]">{seasonMeta.summary}</p>
        </div>
      </div>

      {/* 1-Click Freshness & Seasonality Optimizers */}
      {(hasOffSeasonCapsicum || hasFreshStrawberries) && (
        <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs">
              <div className="font-bold text-amber-900 dark:text-amber-200">
                Seasonal / High-Spoilage Swaps Available
              </div>
              <p className="text-amber-800/90 dark:text-amber-300/90 mt-0.5">
                Eliminate 3-day spoilage &amp; off-season markups with one click while improving
                micronutrient density.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {hasOffSeasonCapsicum && (
              <button
                onClick={onSwapOffSeasonCapsicum}
                className="px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-amber-600/40 text-xs font-bold hover:bg-emerald-700 hover:text-white transition inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowRightLeft className="w-3.5 h-3.5" />
                Swap Capsicums → Broccoli + Carrots (Save ~$10–$16/wk)
              </button>
            )}
            {hasFreshStrawberries && (
              <button
                onClick={onSwapFreshStrawberriesToFrozen}
                className="px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-amber-600/40 text-xs font-bold hover:bg-emerald-700 hover:text-white transition inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Snowflake className="w-3.5 h-3.5" />
                Swap 3-Day Strawberries → Frozen Wild Blueberries (Save ~$11–$14/wk)
              </button>
            )}
          </div>
        </div>
      )}

      {/* Eat-First Spoilage Countdown Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Bucket 1: Urgent Days 1–3 */}
        <div className="rounded-2xl border border-rose-500/30 bg-[var(--bg-surface)] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-semibold text-base text-rose-700 dark:text-rose-400 flex items-center gap-1.5">
              <Flame className="w-4 h-4" />
              Eat First: Days 1–3
            </h3>
            <span className="text-[11px] font-mono-num font-bold px-2 py-0.5 rounded bg-rose-500/15 text-rose-700 dark:text-rose-300">
              {dayOffsetLabel(0)} – {dayOffsetLabel(2)}
            </span>
          </div>
          <p className="text-[11px] text-[var(--text-secondary)]">
            Highest perishability — cook/eat first or freeze surplus immediately on{' '}
            <strong>{dayOffsetLabel(0)}</strong> arrival.
          </p>
          <div className="space-y-2">
            {analysis.spoilageTimeline.urgentDays1to3.length === 0 ? (
              <div className="text-xs text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5 py-2">
                <CheckCircle2 className="w-4 h-4" /> Zero 1–3 day spoilage traps in your basket!
              </div>
            ) : (
              analysis.spoilageTimeline.urgentDays1to3.map(({ item, shelfDays }) => (
                <div
                  key={item.id}
                  className="rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] p-3 text-xs space-y-1"
                >
                  <div className="flex justify-between gap-2 font-semibold">
                    <span>{item.name}</span>
                    <span className="font-mono-num text-rose-600 shrink-0">{shelfDays}d</span>
                  </div>
                  {item.freshnessTip && (
                    <p className="text-[11px] text-[var(--text-secondary)]">{item.freshnessTip}</p>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Bucket 2: Mid-Week Days 4–6 */}
        <div className="rounded-2xl border border-amber-500/30 bg-[var(--bg-surface)] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-semibold text-base text-amber-700 dark:text-amber-400 flex items-center gap-1.5">
              <Clock className="w-4 h-4" />
              Mid-Week: Days 4–6
            </h3>
            <span className="text-[11px] font-mono-num font-bold px-2 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300">
              {dayOffsetLabel(3)} – {dayOffsetLabel(5)}
            </span>
          </div>
          <p className="text-[11px] text-[var(--text-secondary)]">
            Stagger avocado ripening (counter + fridge crisper) and keep parsley stems in a glass of
            water to stay crisp through {dayOffsetLabel(5)}.
          </p>
          <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
            {analysis.spoilageTimeline.midWeekDays4to6.map(({ item, shelfDays }) => (
              <div
                key={item.id}
                className="rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] p-3 text-xs space-y-1"
              >
                <div className="flex justify-between gap-2 font-semibold">
                  <span>{item.name}</span>
                  <span className="font-mono-num text-amber-600 shrink-0">{shelfDays}d</span>
                </div>
                {item.freshnessTip && (
                  <p className="text-[11px] text-[var(--text-secondary)]">{item.freshnessTip}</p>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Bucket 3: Late-Week, Freezer & Zero-Spoilage */}
        <div className="rounded-2xl border border-emerald-600/30 bg-[var(--bg-surface)] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-semibold text-base text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
              <Snowflake className="w-4 h-4" />
              Days 6–7, Freezer &amp; Pantry
            </h3>
            <span className="text-[11px] font-mono-num font-bold px-2 py-0.5 rounded bg-emerald-600/15 text-emerald-700 dark:text-emerald-300">
              {dayOffsetLabel(5)} – {dayOffsetLabel(6)}+
            </span>
          </div>
          <p className="text-[11px] text-[var(--text-secondary)]">
            Anchor late-week dinners with 21-day roots (sweet potato, carrots, cabbage) + pantry
            wild sardines/mackerel + frozen meats &amp; wild blueberries.
          </p>
          <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
            {analysis.spoilageTimeline.longLifeAndFreezer.map(({ item, shelfDays }) => (
              <div
                key={item.id}
                className="rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] p-3 text-xs space-y-1"
              >
                <div className="flex justify-between gap-2 font-semibold">
                  <span>{item.name}</span>
                  <span className="font-mono-num text-emerald-600 shrink-0">
                    {item.storage === 'freezer'
                      ? `Freezer ${item.freezerDays ?? 120}d`
                      : `${shelfDays}d`}
                  </span>
                </div>
                {item.freshnessTip && (
                  <p className="text-[11px] text-[var(--text-secondary)]">{item.freshnessTip}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Victorian Seasonal Produce Guide Card */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="space-y-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
            <Leaf className="w-3.5 h-3.5" /> Peak {seasonMeta.label} Produce
          </h4>
          <ul className="space-y-1 text-xs text-[var(--text-primary)]">
            {seasonMeta.peakProduce.map((p) => (
              <li key={p}>• {p}</li>
            ))}
          </ul>
        </div>
        <div className="space-y-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
            Off-Season / Price-Spike Items
          </h4>
          <ul className="space-y-1 text-xs text-[var(--text-secondary)]">
            {seasonMeta.expensiveOffSeason.map((p) => (
              <li key={p}>• {p}</li>
            ))}
          </ul>
        </div>
        <div className="space-y-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400">
            Recommended {seasonMeta.label} Swaps
          </h4>
          <div className="space-y-2">
            {seasonMeta.smartSwaps.map((sw, i) => (
              <div key={i} className="rounded-xl bg-[var(--bg-canvas)] p-2.5 text-xs">
                <div className="font-semibold">
                  {sw.from} → <span className="text-emerald-700 dark:text-emerald-400">{sw.to}</span>
                </div>
                <div className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                  {sw.savingsHint}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
