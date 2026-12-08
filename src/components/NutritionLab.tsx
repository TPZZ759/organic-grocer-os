import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  Sparkles,
  Wrench,
  Activity,
} from 'lucide-react';
import type { BasketAnalysis, SafetyAlert } from '../engine/nutrition';
import type { HouseholdProfile } from '../types';
import { NRV_PROFILES } from '../data/nrv';

interface NutritionLabProps {
  analysis: BasketAnalysis;
  profile: HouseholdProfile;
  onExecuteFix: (fix: NonNullable<SafetyAlert['fixAction']>) => void;
  onQuickAdd: (itemId: string, qty: number, cadence: number) => void;
}

export const NutritionLab: React.FC<NutritionLabProps> = ({
  analysis,
  profile,
  onExecuteFix,
  onQuickAdd,
}) => {
  const nrvMeta = NRV_PROFILES[profile.nrvProfileId];
  const d = analysis.perPersonDaily;
  const totalMacroKcal = Math.max(1, d.protein * 4 + d.fat * 9 + Math.max(0, d.carbs - d.fiber) * 4 + d.fiber * 2);
  const protPct = ((d.protein * 4) / totalMacroKcal) * 100;
  const fatPct = ((d.fat * 9) / totalMacroKcal) * 100;
  const carbPct = 100 - protPct - fatPct;

  const deficientRows = analysis.nrvRows.filter(
    (r) => r.spec.key !== 'retinolUg' && r.spec.key !== 'sodium' && r.pctNrv < 99.5
  );

  // Suggest smart 1-click certified organic gap fixers
  const gapFixers: { gap: string; label: string; itemId: string; qty: number; cadence: number }[] = [];
  if (deficientRows.some((r) => r.spec.key === 'copper' || r.spec.key === 'vitARae')) {
    gapFixers.push({
      gap: 'Vit A / Copper',
      label: '+ Add Hagen’s Beef & Liver Mince (9-wk bulk)',
      itemId: 'hagens_beef_liver_mince',
      qty: 9,
      cadence: 9,
    });
  }
  if (deficientRows.some((r) => r.spec.key === 'calcium')) {
    gapFixers.push({
      gap: 'Calcium',
      label: '+ Add Tarago Valley 2kg Yoghurt (bi-wk)',
      itemId: 'peninsula_tarago_yoghurt_2kg',
      qty: 2,
      cadence: 2,
    });
  }
  if (deficientRows.some((r) => r.spec.key === 'fiber' || r.spec.key === 'b1')) {
    gapFixers.push({
      gap: 'Fiber / B1',
      label: '+ Add Organic Chia + Flaxseed Stack',
      itemId: 'pantry_chia_500g',
      qty: 1,
      cadence: 2.4,
    });
  }
  if (deficientRows.some((r) => r.spec.key === 'magnesium' || r.spec.key === 'iron')) {
    gapFixers.push({
      gap: 'Mg / Iron',
      label: '+ Add Organic Pepitas (500g / 2 wks)',
      itemId: 'pantry_pepitas_500g',
      qty: 1,
      cadence: 2,
    });
  }
  if (deficientRows.some((r) => r.spec.key === 'potassium')) {
    gapFixers.push({
      gap: 'Potassium',
      label: '+ Add Gold Sweet Potato Chats (1.5kg/wk)',
      itemId: 'ceres_sweet_potato_chats',
      qty: 1.5,
      cadence: 1,
    });
  }
  if (deficientRows.some((r) => r.spec.key === 'manganese')) {
    gapFixers.push({
      gap: 'Manganese',
      label: '+ Add Elgin Wild Organic Blueberries (1kg/4wk)',
      itemId: 'peninsula_elgin_wild_blueberries',
      qty: 1,
      cadence: 4,
    });
  }

  const groups: { id: 'lipid_fiber' | 'vitamin' | 'mineral'; title: string }[] = [
    { id: 'lipid_fiber', title: 'Fibre & Essential Fatty Acids' },
    { id: 'vitamin', title: 'Fat-Soluble & B-Complex Vitamins + Choline' },
    { id: 'mineral', title: 'Essential Minerals & Trace Elements (UL Guarded)' },
  ];

  return (
    <div className="space-y-6">
      {/* Safety & Upper Limit Alerts */}
      {analysis.safetyAlerts.length > 0 && (
        <div className="space-y-2.5">
          {analysis.safetyAlerts.map((alert) => (
            <div
              key={alert.id}
              className={`rounded-2xl border p-4 flex flex-wrap items-center justify-between gap-3 ${
                alert.severity === 'danger'
                  ? 'border-red-500/50 bg-red-500/10 text-red-900 dark:text-red-200'
                  : 'border-amber-500/50 bg-amber-500/10 text-amber-900 dark:text-amber-200'
              }`}
            >
              <div className="flex items-start gap-3">
                <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-bold">{alert.title}</div>
                  <div className="text-xs opacity-90 mt-0.5">{alert.detail}</div>
                </div>
              </div>
              {alert.fixAction && (
                <button
                  onClick={() => onExecuteFix(alert.fixAction!)}
                  className="px-3.5 py-2 rounded-xl bg-white dark:bg-black/40 text-xs font-bold shadow-xs border border-current/20 hover:opacity-90 cursor-pointer"
                >
                  {alert.fixAction.label}
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Macro + Ratio + Meal Split Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Daily Macros */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-semibold text-base">Daily Macros (Per Person)</h3>
            <span className="text-xs font-mono-num text-[var(--text-secondary)]">
              Target {profile.dailyKcalTarget} kcal
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono-num">{Math.round(d.kcal)}</span>
            <span className="text-xs text-[var(--text-secondary)]">kcal / day</span>
          </div>
          {/* Stacked macro bar */}
          <div className="h-3 w-full rounded-full overflow-hidden flex bg-[var(--bg-subtle)]">
            <div className="bg-emerald-600" style={{ width: `${protPct}%` }} title="Protein" />
            <div className="bg-amber-500" style={{ width: `${fatPct}%` }} title="Fat" />
            <div className="bg-sky-500" style={{ width: `${carbPct}%` }} title="Carbs" />
          </div>
          <div className="grid grid-cols-3 gap-2 text-xs">
            <div className="rounded-lg bg-[var(--bg-subtle)] p-2">
              <div className="text-emerald-700 dark:text-emerald-400 font-semibold">Protein</div>
              <div className="font-mono-num font-bold">{d.protein.toFixed(1)} g</div>
              <div className="text-[10px] text-[var(--text-secondary)]">{protPct.toFixed(0)}% kcal</div>
            </div>
            <div className="rounded-lg bg-[var(--bg-subtle)] p-2">
              <div className="text-amber-700 dark:text-amber-400 font-semibold">Fat</div>
              <div className="font-mono-num font-bold">{d.fat.toFixed(1)} g</div>
              <div className="text-[10px] text-[var(--text-secondary)]">SFA {d.sfa.toFixed(0)}g</div>
            </div>
            <div className="rounded-lg bg-[var(--bg-subtle)] p-2">
              <div className="text-sky-700 dark:text-sky-400 font-semibold">Carbs</div>
              <div className="font-mono-num font-bold">{d.carbs.toFixed(1)} g</div>
              <div className="text-[10px] text-[var(--text-secondary)]">
                Net {Math.max(0, d.carbs - d.fiber).toFixed(0)}g · Fib {d.fiber.toFixed(0)}g
              </div>
            </div>
          </div>
        </div>

        {/* Biochemical Ratios & Fatty Acid Balance */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-semibold text-base">Clinical Ratios &amp; Lipids</h3>
            <Activity className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="rounded-xl bg-[var(--bg-subtle)] p-2.5">
              <div className="text-[var(--text-secondary)]">Ω-6 : Ω-3 Ratio</div>
              <div className="text-base font-bold font-mono-num">
                {analysis.omega6To3Ratio.toFixed(2)} : 1
              </div>
              <div className="text-[10px] text-emerald-700 dark:text-emerald-400">
                {analysis.omega6To3Ratio <= 4 ? 'Optimal (<4:1)' : 'Moderate (add sardines/flax)'}
              </div>
            </div>
            <div className="rounded-xl bg-[var(--bg-subtle)] p-2.5">
              <div className="text-[var(--text-secondary)]">EPA + DHA</div>
              <div className="text-base font-bold font-mono-num">
                {Math.round(d.epaDhaMg)} mg/d
              </div>
              <div className="text-[10px] text-[var(--text-secondary)]">
                NHMRC SDT: 610M / 430F
              </div>
            </div>
            <div className="rounded-xl bg-[var(--bg-subtle)] p-2.5">
              <div className="text-[var(--text-secondary)]">Zinc : Copper</div>
              <div className="text-base font-bold font-mono-num">
                {analysis.znToCuRatio.toFixed(1)} : 1
              </div>
              <div className="text-[10px] text-[var(--text-secondary)]">Target 6–12 : 1</div>
            </div>
            <div className="rounded-xl bg-[var(--bg-subtle)] p-2.5">
              <div className="text-[var(--text-secondary)]">Calcium : Phos</div>
              <div className="text-base font-bold font-mono-num">
                {analysis.caToPRatio.toFixed(2)} : 1
              </div>
              <div className="text-[10px] text-[var(--text-secondary)]">Higher is better</div>
            </div>
          </div>
        </div>

        {/* Lunch vs Dinner Split + NRV Score */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-semibold text-base">NRV Benchmark &amp; Meal Split</h3>
            <span className="text-xs font-bold font-mono-num px-2 py-0.5 rounded-full bg-emerald-600/15 text-emerald-700 dark:text-emerald-300">
              {analysis.nrvMetCount} / {analysis.nrvTotalCount} Met
            </span>
          </div>
          <p className="text-xs text-[var(--text-secondary)]">{nrvMeta.description}</p>
          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="rounded-xl bg-[var(--bg-subtle)] p-2.5">
              <div className="font-semibold text-[var(--text-primary)]">Lunch (0g Fish)</div>
              <div className="font-mono-num font-bold mt-0.5">
                {Math.round(analysis.lunchDaily.kcal)} kcal
              </div>
              <div className="text-[10px] text-[var(--text-secondary)] font-mono-num">
                {analysis.lunchDaily.protein.toFixed(0)}g P · {analysis.lunchDaily.fiber.toFixed(1)}g Fib
              </div>
            </div>
            <div className="rounded-xl bg-[var(--bg-subtle)] p-2.5">
              <div className="font-semibold text-[var(--text-primary)]">Dinner (5 Meat + 2 Fish)</div>
              <div className="font-mono-num font-bold mt-0.5">
                {Math.round(analysis.dinnerDaily.kcal)} kcal
              </div>
              <div className="text-[10px] text-[var(--text-secondary)] font-mono-num">
                {analysis.dinnerDaily.protein.toFixed(0)}g P · {analysis.dinnerDaily.fiber.toFixed(1)}g Fib
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 1-Click Gap Fixer Chips */}
      {gapFixers.length > 0 && (
        <div className="rounded-2xl border border-emerald-600/30 bg-emerald-600/5 p-4 space-y-2.5">
          <div className="text-xs font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
            <Wrench className="w-4 h-4" />
            1-Click Certified Organic Gap Fixers (Auto-detected for {nrvMeta.shortLabel})
          </div>
          <div className="flex flex-wrap gap-2">
            {gapFixers.map((g) => (
              <button
                key={g.itemId}
                onClick={() => onQuickAdd(g.itemId, g.qty, g.cadence)}
                className="px-3 py-1.5 rounded-xl bg-[var(--bg-surface)] border border-emerald-600/40 text-xs font-semibold hover:bg-emerald-700 hover:text-white transition cursor-pointer"
              >
                <span className="opacity-70 mr-1">[{g.gap}]</span> {g.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Full 29-Row NHMRC NRV + UL Matrix */}
      <div className="space-y-5">
        {groups.map((grp) => {
          const rows = analysis.nrvRows.filter((r) => r.spec.group === grp.id);
          return (
            <div
              key={grp.id}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-3"
            >
              <h3 className="font-display font-semibold text-base flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-600" />
                {grp.title}
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {rows.map((row) => {
                  const isRetinolGuard = row.spec.key === 'retinolUg';
                  const barPct = isRetinolGuard
                    ? Math.min(100, row.pctUl ?? 0)
                    : Math.min(100, row.pctNrv);

                  const barColor =
                    row.status === 'ul_breach'
                      ? 'bg-red-600'
                      : row.status === 'ul_caution'
                      ? 'bg-amber-500'
                      : row.status === 'deficient'
                      ? 'bg-rose-500'
                      : row.status === 'borderline'
                      ? 'bg-amber-500'
                      : 'bg-emerald-600';

                  return (
                    <div
                      key={row.spec.key}
                      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                          {row.status === 'optimal' ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          ) : (
                            <AlertTriangle
                              className={`w-3.5 h-3.5 shrink-0 ${
                                row.status === 'ul_breach' || row.status === 'deficient'
                                  ? 'text-red-500'
                                  : 'text-amber-500'
                              }`}
                            />
                          )}
                          {row.spec.label}
                        </span>
                        <span className="font-mono-num font-bold">
                          {row.dailyValue >= 100
                            ? Math.round(row.dailyValue)
                            : row.dailyValue.toFixed(row.dailyValue < 10 ? 2 : 1)}{' '}
                          <span className="font-normal text-[var(--text-secondary)]">
                            {row.spec.unit}
                          </span>
                        </span>
                      </div>

                      <div className="h-2 w-full rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${barColor}`}
                          style={{ width: `${barPct}%` }}
                        />
                      </div>

                      <div className="flex items-center justify-between text-[10px] text-[var(--text-secondary)] font-mono-num">
                        <span>
                          {isRetinolGuard
                            ? `Retinol Safety: ${(row.pctUl ?? 0).toFixed(0)}% of 3,000 µg UL`
                            : `${row.pctNrv.toFixed(0)}% of ${row.spec.target} ${row.spec.unit} (${row.spec.targetType})`}
                        </span>
                        {row.spec.ul && !isRetinolGuard && (
                          <span
                            className={
                              (row.pctUl ?? 0) >= 75
                                ? 'text-amber-700 dark:text-amber-300 font-bold'
                                : ''
                            }
                          >
                            UL: {row.spec.ul} {row.spec.unit} ({(row.pctUl ?? 0).toFixed(0)}%)
                          </span>
                        )}
                      </div>
                      {row.spec.ulNote && (
                        <div className="text-[10px] text-[var(--text-secondary)] italic">
                          {row.spec.ulNote}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
