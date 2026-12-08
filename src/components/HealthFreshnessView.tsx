import React, { useState } from 'react';
import { HeartPulse, Clock, Utensils } from 'lucide-react';
import type { BasketAnalysis, SafetyAlert } from '../engine/nutrition';
import type {
  CartLine,
  CatalogItem,
  HouseholdProfile,
  NrvProfileId,
  OrderHistoryRecord,
  PantryTrackerState,
  Season,
} from '../types';
import { NRV_PROFILE_LIST } from '../data/nrv';
import { NutritionLab } from './NutritionLab';
import { FreshnessSeasonView } from './FreshnessSeasonView';
import { MealPlanHistoryView } from './MealPlanHistoryView';

interface HealthFreshnessViewProps {
  analysis: BasketAnalysis;
  profile: HouseholdProfile;
  cart: CartLine[];
  catalogMap: Record<string, CatalogItem>;
  pantryState: PantryTrackerState;
  orderHistory: OrderHistoryRecord[];
  onChangeNrvProfile: (id: NrvProfileId) => void;
  onChangeSeason: (s: Season) => void;
  onChangeDeliveryDay: (dayIdx: number) => void;
  onExecuteFix: (fix: NonNullable<SafetyAlert['fixAction']>) => void;
  onQuickAdd: (itemId: string, qty: number, cadenceWeeks: number) => void;
  onSwapOffSeasonCapsicum: () => void;
  onSwapFreshStrawberriesToFrozen: () => void;
  onUpdatePantryStock: (itemId: string, stockPct: number) => void;
  onClearHistory: () => void;
}

export const HealthFreshnessView: React.FC<HealthFreshnessViewProps> = ({
  analysis,
  profile,
  cart,
  catalogMap,
  pantryState,
  orderHistory,
  onChangeNrvProfile,
  onChangeSeason,
  onChangeDeliveryDay,
  onExecuteFix,
  onQuickAdd,
  onSwapOffSeasonCapsicum,
  onSwapFreshStrawberriesToFrozen,
  onUpdatePantryStock,
  onClearHistory,
}) => {
  const [section, setSection] = useState<'freshness' | 'nutrition' | 'meals'>('freshness');

  return (
    <div className="space-y-6">
      {/* Clean Plain-English Summary Header */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <h1 className="font-display text-2xl font-bold">Nutrition &amp; Freshness Guide</h1>
            <p className="text-sm text-[var(--text-secondary)]">
              Check what to eat first so nothing goes off, see what is in season across Australia,
              and review your basket&apos;s vitamins and minerals.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="text-xs font-medium text-[var(--text-secondary)] flex items-center gap-2">
              Age &amp; Health Target:
              <select
                value={profile.nrvProfileId}
                onChange={(e) => onChangeNrvProfile(e.target.value as NrvProfileId)}
                className="px-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm font-semibold text-[var(--text-primary)] cursor-pointer"
              >
                {NRV_PROFILE_LIST.map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.shortLabel}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {/* 3 Clear Plain-English Numbers */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-[var(--border-subtle)]">
          <div className="rounded-xl bg-[var(--bg-canvas)] p-4">
            <div className="text-xs font-medium text-[var(--text-secondary)]">
              Essential Vitamins &amp; Minerals
            </div>
            <div className="text-2xl font-bold font-mono-num mt-1 text-[var(--accent-forest)]">
              {analysis.nrvMetCount} of {analysis.nrvTotalCount} met
            </div>
            <div className="text-xs text-[var(--text-secondary)] mt-0.5">
              {Math.round(analysis.perPersonDaily.kcal)} kcal ·{' '}
              {Math.round(analysis.perPersonDaily.protein)}g protein per person / day
            </div>
          </div>

          <div className="rounded-xl bg-[var(--bg-canvas)] p-4">
            <div className="text-xs font-medium text-[var(--text-secondary)]">
              In-Season Alignment
            </div>
            <div className="text-2xl font-bold font-mono-num mt-1">
              {analysis.seasonalAlignmentPct}%
            </div>
            <div className="text-xs text-[var(--text-secondary)] mt-0.5 capitalize">
              Australian {profile.season} produce &amp; storage timing
            </div>
          </div>

          <div className="rounded-xl bg-[var(--bg-canvas)] p-4">
            <div className="text-xs font-medium text-[var(--text-secondary)]">
              Organic &amp; Purity Score
            </div>
            <div className="text-2xl font-bold font-mono-num mt-1">
              {analysis.purityScore}%
            </div>
            <div className="text-xs text-[var(--text-secondary)] mt-0.5">
              {analysis.safetyAlerts.length === 0
                ? 'All organic & safety checks passed'
                : `${analysis.safetyAlerts.length} tip(s) to improve your basket`}
            </div>
          </div>
        </div>

        {/* Simple 3-Way Sub-Switcher */}
        <div className="flex flex-wrap gap-2 pt-1">
          <button
            onClick={() => setSection('freshness')}
            className={`px-4 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2 transition cursor-pointer ${
              section === 'freshness'
                ? 'bg-[var(--accent-forest)] text-white dark:text-emerald-950'
                : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Clock className="w-4 h-4" />
            Eat-First Freshness &amp; Seasons
          </button>

          <button
            onClick={() => setSection('nutrition')}
            className={`px-4 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2 transition cursor-pointer ${
              section === 'nutrition'
                ? 'bg-[var(--accent-forest)] text-white dark:text-emerald-950'
                : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <HeartPulse className="w-4 h-4" />
            Full Vitamin &amp; Mineral Report
          </button>

          <button
            onClick={() => setSection('meals')}
            className={`px-4 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2 transition cursor-pointer ${
              section === 'meals'
                ? 'bg-[var(--accent-forest)] text-white dark:text-emerald-950'
                : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Utensils className="w-4 h-4" />
            Weekly Meals &amp; Pantry Tracker
          </button>
        </div>
      </div>

      {/* Active Sub-Section */}
      {section === 'freshness' && (
        <FreshnessSeasonView
          analysis={analysis}
          profile={profile}
          onChangeSeason={onChangeSeason}
          onChangeDeliveryDay={onChangeDeliveryDay}
          onSwapOffSeasonCapsicum={onSwapOffSeasonCapsicum}
          onSwapFreshStrawberriesToFrozen={onSwapFreshStrawberriesToFrozen}
        />
      )}

      {section === 'nutrition' && (
        <NutritionLab
          analysis={analysis}
          profile={profile}
          onExecuteFix={onExecuteFix}
          onQuickAdd={onQuickAdd}
        />
      )}

      {section === 'meals' && (
        <MealPlanHistoryView
          catalogMap={catalogMap}
          cart={cart}
          analysis={analysis}
          profile={profile}
          pantryState={pantryState}
          orderHistory={orderHistory}
          onUpdatePantryStock={onUpdatePantryStock}
          onClearHistory={onClearHistory}
        />
      )}
    </div>
  );
};
