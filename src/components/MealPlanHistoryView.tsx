import React from 'react';
import {
  Utensils,
  ShieldCheck,
  Package,
  History,
  Trash2,
  Fish,
  Beef,
  Sun,
} from 'lucide-react';
import type {
  CartLine,
  CatalogItem,
  HouseholdProfile,
  OrderHistoryRecord,
  PantryTrackerState,
} from '../types';
import type { BasketAnalysis } from '../engine/nutrition';

interface MealPlanHistoryViewProps {
  catalogMap: Record<string, CatalogItem>;
  cart: CartLine[];
  analysis: BasketAnalysis;
  profile: HouseholdProfile;
  pantryState: PantryTrackerState;
  orderHistory: OrderHistoryRecord[];
  onUpdatePantryStock: (itemId: string, stockPct: number) => void;
  onClearHistory: () => void;
}

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const MealPlanHistoryView: React.FC<MealPlanHistoryViewProps> = ({
  catalogMap,
  cart,
  analysis,
  profile,
  pantryState,
  orderHistory,
  onUpdatePantryStock,
  onClearHistory,
}) => {
  const hasItem = (substr: string) =>
    cart.some((l) => l.qtyPerOrder > 0 && l.itemId.includes(substr));

  const lunchProtein = 'Pasture-Raised Organic Eggs (2–3/person)';
  const lunchVeg = hasItem('zucchini')
    ? 'Wilted Baby Spinach + Sautéed Zucchini'
    : 'Wilted Baby Spinach / Rocket';
  const lunchFat = hasItem('avo') ? '½ Organic Hass Avocado + EVOO' : 'Cold-Pressed Organic EVOO';
  const lunchBowl = hasItem('wild_blueberries')
    ? 'Full-Fat Organic Pot-Set Yoghurt + Frozen Wild Blueberries + Organic Seed Crunch (Chia/Flax/Pepitas/Sunflower)'
    : 'Full-Fat Organic Greek Yoghurt + Organic Berries + Hemp Seeds';

  const dinnerBase = hasItem('roma') || hasItem('round_tomatoes') || hasItem('produce_bundle')
    ? hasItem('broccoli')
      ? 'Upgraded Greek Salad (Roma, Cucumber, Red Onion, Parsley, Lemon, Haloumi/Feta, EVOO + Dulse) + Steamed Broccoli & Roasted Sweet Potato'
      : 'Large Upgraded Greek Salad (Tomatoes, Lebanese Cucumber, Red Capsicum, Red Onion, Parsley, Lemon, Feta/Haloumi, Olives, EVOO + Dulse)'
    : 'Roasted Organic Gold Sweet Potato Chats + Sautéed Organic Green Cabbage & Carrots + Organic EVOO + Dulse Flakes';

  const redMeatLabel = hasItem('beef_liver')
    ? 'Grass-Fed Beef & 10% Lamb Liver Mince (Hagen’s)'
    : 'Grass-Fed Organic Beef Mince / Porterhouse';
  const lambLabel = hasItem('lamb_mince')
    ? 'Cherry Tree Organic Lamb Mince Patties (Oregano)'
    : 'Bultarra Saltbush Organic Lamb Chops';
  const wildFishLabel = hasItem('sardines')
    ? 'Wild-Caught Bone-In Sardines in Organic EVOO (Dinner Only)'
    : hasItem('mackerel')
    ? 'Wild-Caught Mackerel in Organic EVOO (Dinner Only)'
    : 'Wild-Caught Alaskan Salmon (Dinner Only)';

  // Schedule fresh meat Days 1–4, shelf-stable wild fish Days 5 & 7 for zero waste!
  const schedule = [
    { dayIdx: 0, dinnerType: 'meat' as const, protein: redMeatLabel, note: 'Freshness Day 1: Eat spinach/strawberries first!' },
    { dayIdx: 1, dinnerType: 'lamb' as const, protein: lambLabel, note: 'Freshness Day 2: Cook fresh lamb or thaw pack' },
    { dayIdx: 2, dinnerType: 'meat' as const, protein: redMeatLabel, note: 'Move firm avocados from fridge to counter' },
    { dayIdx: 3, dinnerType: 'lamb' as const, protein: lambLabel, note: 'Finish delicate greens/parsley' },
    { dayIdx: 4, dinnerType: 'fish' as const, protein: wildFishLabel, note: 'Wild Fish Dinner #1 (zero spoilage pantry/freezer!)' },
    { dayIdx: 5, dinnerType: 'meat' as const, protein: redMeatLabel, note: 'Thaw frozen mince pack overnight for Day 6' },
    { dayIdx: 6, dinnerType: 'fish' as const, protein: wildFishLabel, note: 'Wild Fish Dinner #2 + long-life roots/cabbage' },
  ];

  // Track multi-week & pantry items
  const trackedPantryItems = cart
    .filter((l) => l.qtyPerOrder > 0 && l.cadenceWeeks > 1)
    .map((l) => ({ line: l, item: catalogMap[l.itemId] }))
    .filter((x) => Boolean(x.item));

  const totalHistoricalSpend = orderHistory.reduce((acc, r) => acc + r.totalAud, 0);

  return (
    <div className="space-y-6">
      {/* 14-Meal Planner Header */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-semibold flex items-center gap-2">
              <Utensils className="w-5 h-5 text-emerald-600" />
              7-Day / {profile.mealsPerDay * 7}-Meal Ancestral Schedule (Scaled for{' '}
              {profile.peopleCount} {profile.peopleCount === 1 ? 'Person' : 'People'})
            </h2>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              Sequenced from your chosen delivery day to minimize spoilage while strictly locking
              wild-caught fish to 2 dinners/week.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-600/15 text-emerald-700 dark:text-emerald-300 text-xs font-bold">
            <ShieldCheck className="w-4 h-4" />
            Hard Rule Enforced: ZERO Fish at Lunch
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-7 gap-3">
          {schedule.map((slot) => {
            const actualDayIdx = (profile.primaryDeliveryDay - 1 + slot.dayIdx + 7) % 7;
            const dayName = WEEKDAYS[actualDayIdx];
            const isFish = slot.dinnerType === 'fish';

            return (
              <div
                key={slot.dayIdx}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-display font-bold text-sm">
                      Day {slot.dayIdx + 1} · {dayName}
                    </span>
                    <span
                      className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase ${
                        isFish
                          ? 'bg-sky-500/15 text-sky-700 dark:text-sky-300'
                          : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                      }`}
                    >
                      {isFish ? 'Wild Fish' : slot.dinnerType === 'lamb' ? 'Lamb' : 'Beef'}
                    </span>
                  </div>

                  {/* Lunch Block */}
                  <div className="rounded-lg bg-[var(--bg-surface)] p-2 border border-[var(--border-subtle)] space-y-1">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 flex items-center gap-1">
                      <Sun className="w-3 h-3" /> Lunch (No Fish)
                    </div>
                    <p className="text-[11px] leading-snug text-[var(--text-primary)]">
                      {lunchProtein} + {lunchVeg} + {lunchFat}
                    </p>
                    <p className="text-[10px] leading-snug text-[var(--text-secondary)]">
                      + {lunchBowl}
                    </p>
                  </div>

                  {/* Dinner Block */}
                  <div className="rounded-lg bg-[var(--bg-surface)] p-2 border border-[var(--border-subtle)] space-y-1">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                      {isFish ? <Fish className="w-3 h-3" /> : <Beef className="w-3 h-3" />}
                      Dinner
                    </div>
                    <p className="text-[11px] font-semibold leading-snug">{slot.protein}</p>
                    <p className="text-[10px] leading-snug text-[var(--text-secondary)]">
                      + {dinnerBase}
                    </p>
                  </div>
                </div>

                <div className="text-[10px] text-[var(--text-secondary)] border-t border-[var(--border-subtle)] pt-2">
                  {slot.note}
                </div>
              </div>
            );
          })}
        </div>

        <div className="text-xs text-[var(--text-secondary)] flex flex-wrap gap-4 pt-1 font-mono-num">
          <span>
            Avg Lunch: <strong>{Math.round(analysis.lunchDaily.kcal)} kcal</strong> (
            {analysis.lunchDaily.protein.toFixed(0)}g P)
          </span>
          <span>
            Avg Dinner: <strong>{Math.round(analysis.dinnerDaily.kcal)} kcal</strong> (
            {analysis.dinnerDaily.protein.toFixed(0)}g P)
          </span>
          <span>
            Daily Total / Person: <strong>{Math.round(analysis.perPersonDaily.kcal)} kcal</strong> (
            {analysis.perPersonDaily.protein.toFixed(0)}g P)
          </span>
        </div>
      </div>

      {/* Bottom 2-Column: Pantry & Freezer Inventory + Order Spend History */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Pantry & Freezer Stock Sliders */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-lg font-semibold flex items-center gap-2">
                <Package className="w-5 h-5 text-emerald-600" />
                Pantry, Freezer &amp; Home Stock Tracker
              </h3>
              <p className="text-xs text-[var(--text-secondary)]">
                Drag sliders as you use multi-week bulk items — alerts trigger below 25%.
              </p>
            </div>
            <span className="text-xs font-mono-num text-[var(--text-secondary)]">
              {trackedPantryItems.length} bulk items
            </span>
          </div>

          <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
            {trackedPantryItems.map(({ line, item }) => {
              const pct = pantryState[item.id]?.stockPct ?? 80;
              const low = pct <= 25;
              return (
                <div
                  key={item.id}
                  className={`rounded-xl border p-3 space-y-1.5 ${
                    low
                      ? 'border-amber-500/50 bg-amber-500/5'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold truncate">{item.name}</span>
                    <span
                      className={`font-mono-num font-bold shrink-0 ${
                        low ? 'text-amber-600' : 'text-emerald-700 dark:text-emerald-400'
                      }`}
                    >
                      {pct}% {low ? '· RESTOCK SOON' : ''}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={pct}
                    onChange={(e) => onUpdatePantryStock(item.id, Number(e.target.value))}
                    className="w-full accent-emerald-600 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-[var(--text-secondary)] font-mono-num">
                    <span>Cadence: every {line.cadenceWeeks} wks</span>
                    <span>
                      ~{((pct / 100) * line.cadenceWeeks).toFixed(1)} wks remaining
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Order History & Spend Log */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-lg font-semibold flex items-center gap-2">
                <History className="w-5 h-5 text-emerald-600" />
                Order History &amp; Spend Log
              </h3>
              <p className="text-xs text-[var(--text-secondary)]">
                Log orders from the Checkout Hub to track real spend over time (saved locally).
              </p>
            </div>
            {orderHistory.length > 0 && (
              <button
                onClick={onClearHistory}
                className="text-xs text-[var(--text-secondary)] hover:text-red-600 inline-flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" /> Clear
              </button>
            )}
          </div>

          <div className="rounded-xl bg-[var(--bg-subtle)] p-3 flex items-center justify-between text-xs">
            <span>Total Logged Spend ({orderHistory.length} orders)</span>
            <span className="text-base font-bold font-mono-num">
              ${totalHistoricalSpend.toFixed(2)} AUD
            </span>
          </div>

          <div className="space-y-2.5 max-h-[320px] overflow-y-auto pr-1">
            {orderHistory.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[var(--border-subtle)] p-6 text-center text-xs text-[var(--text-secondary)]">
                No orders logged yet. Click <strong>Log Placed</strong> on any store card inside{' '}
                <strong>Checkout Hub</strong> to record your orders automatically.
              </div>
            ) : (
              orderHistory.map((rec) => (
                <div
                  key={rec.id}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 space-y-1 text-xs"
                >
                  <div className="flex items-center justify-between font-semibold">
                    <span>
                      {rec.storeName}{' '}
                      <span className="font-mono-num text-[10px] text-[var(--text-secondary)]">
                        · W{rec.weekNumber} · {rec.dateIso}
                      </span>
                    </span>
                    <span className="font-mono-num font-bold">${rec.totalAud.toFixed(2)}</span>
                  </div>
                  <p className="text-[11px] text-[var(--text-secondary)] line-clamp-2">
                    {rec.summary}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
