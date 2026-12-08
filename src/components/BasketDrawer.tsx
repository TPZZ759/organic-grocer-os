import React from 'react';
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight, Users, Truck, CheckCircle2 } from 'lucide-react';
import type { BasketAnalysis } from '../engine/nutrition';
import type { HouseholdProfile, MealSlot } from '../types';
import { STORES } from '../data/stores';

interface BasketDrawerProps {
  open: boolean;
  onClose: () => void;
  analysis: BasketAnalysis;
  profile: HouseholdProfile;
  onChangePeopleCount: (count: number) => void;
  onUpdateLine: (itemId: string, qty: number, cadenceWeeks?: number, mealSlot?: MealSlot) => void;
  onClearBasket: () => void;
  onGoToCheckout: () => void;
  onGoToHealth: () => void;
}

export const BasketDrawer: React.FC<BasketDrawerProps> = ({
  open,
  onClose,
  analysis,
  profile,
  onChangePeopleCount,
  onUpdateLine,
  onClearBasket,
  onGoToCheckout,
  onGoToHealth,
}) => {
  if (!open) return null;

  const totalUnits = analysis.storeSummaries.reduce(
    (sum, s) => sum + s.lines.length,
    0
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex justify-end"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md h-full bg-[var(--bg-surface)] border-l border-[var(--border-subtle)] shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="px-6 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-[var(--accent-forest)]" />
              Your Basket
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              {totalUnits} {totalUnits === 1 ? 'item' : 'items'} across{' '}
              {analysis.storeSummaries.length}{' '}
              {analysis.storeSummaries.length === 1 ? 'store' : 'stores'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full border border-[var(--border-subtle)] hover:bg-[var(--bg-subtle)] cursor-pointer"
            aria-label="Close basket"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Household Size Strip */}
        <div className="px-6 py-3 bg-[var(--bg-canvas)] border-b border-[var(--border-subtle)] flex items-center justify-between gap-3 text-sm">
          <div className="flex items-center gap-2 font-medium">
            <Users className="w-4 h-4 text-[var(--accent-forest)]" />
            <span>Shopping for:</span>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={profile.peopleCount}
              onChange={(e) => onChangePeopleCount(Number(e.target.value))}
              className="px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] font-semibold text-sm cursor-pointer"
              aria-label="Number of people"
            >
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? 'Person' : 'People'}
                </option>
              ))}
            </select>
            {totalUnits > 0 && (
              <button
                onClick={onClearBasket}
                className="text-xs text-[var(--text-secondary)] hover:text-red-600 underline cursor-pointer ml-1"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Basket Items Grouped by Store */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-5">
          {analysis.storeSummaries.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <ShoppingBag className="w-10 h-10 mx-auto text-[var(--text-secondary)] opacity-50" />
              <p className="font-display text-lg font-semibold">Your basket is empty</p>
              <p className="text-sm text-[var(--text-secondary)] max-w-xs mx-auto">
                Browse any aisle or pick a Starter Basket to fill your weekly shop in one click.
              </p>
            </div>
          ) : (
            analysis.storeSummaries.map((s) => {
              const store = STORES[s.storeId];
              const freeOver = store.freeDeliveryOverAud;
              const pct =
                freeOver && freeOver > 0
                  ? Math.min(100, (s.thisWeekFoodAud / freeOver) * 100)
                  : 100;

              return (
                <div key={s.storeId} className="space-y-3">
                  <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2">
                    <div>
                      <div className="font-bold text-sm">{store.name}</div>
                      <div className="text-xs text-[var(--text-secondary)]">
                        Delivers {store.deliveryDays}
                      </div>
                    </div>
                    <div className="text-right font-mono-num text-sm font-bold">
                      ${s.thisWeekFoodAud.toFixed(2)}
                    </div>
                  </div>

                  {freeOver && freeOver > 0 && s.thisWeekFoodAud > 0 && (
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs text-[var(--text-secondary)]">
                        <span className="inline-flex items-center gap-1">
                          {s.amountToFreeDelivery === 0 ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                              Free delivery unlocked
                            </>
                          ) : (
                            <>
                              <Truck className="w-3.5 h-3.5" />
                              Add ${s.amountToFreeDelivery?.toFixed(2)} for free delivery
                            </>
                          )}
                        </span>
                        <span className="font-mono-num">
                          ${s.thisWeekFoodAud.toFixed(0)} / ${freeOver}
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[var(--accent-forest)] transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  )}

                  <div className="space-y-3">
                    {s.lines.map(({ line, item, scaledQtyPerOrder, orderLineTotal }) => (
                      <div key={item.id} className="flex items-start gap-3">
                        {item.imageUrl && (
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                            className="w-14 h-14 rounded-lg object-cover bg-white border border-[var(--border-subtle)] shrink-0"
                          />
                        )}
                        <div className="flex-1 min-w-0 space-y-1">
                          <div className="text-sm font-semibold leading-snug">{item.name}</div>
                          <div className="text-xs text-[var(--text-secondary)]">
                            {item.unitLabel} ·{' '}
                            <span className="font-mono-num font-semibold text-[var(--text-primary)]">
                              ${orderLineTotal.toFixed(2)}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 pt-0.5">
                            <div className="inline-flex items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
                              <button
                                onClick={() =>
                                  onUpdateLine(
                                    item.id,
                                    Math.max(
                                      0,
                                      Number(
                                        (
                                          line.qtyPerOrder -
                                          (line.qtyPerOrder <= 2 && line.qtyPerOrder % 1 !== 0
                                            ? 0.5
                                            : 1)
                                        ).toFixed(2)
                                      )
                                    ),
                                    line.cadenceWeeks,
                                    line.mealSlot
                                  )
                                }
                                className="p-1.5 hover:bg-[var(--bg-subtle)] rounded-l-lg cursor-pointer"
                                aria-label="Decrease quantity"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="px-2.5 text-sm font-bold font-mono-num">
                                {scaledQtyPerOrder}
                              </span>
                              <button
                                onClick={() =>
                                  onUpdateLine(
                                    item.id,
                                    Number((line.qtyPerOrder + 1).toFixed(2)),
                                    line.cadenceWeeks,
                                    line.mealSlot
                                  )
                                }
                                className="p-1.5 hover:bg-[var(--bg-subtle)] rounded-r-lg cursor-pointer"
                                aria-label="Increase quantity"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <select
                              value={line.cadenceWeeks}
                              onChange={(e) =>
                                onUpdateLine(
                                  item.id,
                                  line.qtyPerOrder,
                                  Number(e.target.value),
                                  line.mealSlot
                                )
                              }
                              className="text-xs px-2 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] cursor-pointer"
                              aria-label="Reorder frequency"
                            >
                              <option value={1}>Weekly</option>
                              <option value={2}>Fortnightly</option>
                              <option value={3}>Every 3 wks</option>
                              <option value={4}>Monthly</option>
                              <option value={8}>Every 2 mo</option>
                              <option value={12}>Every 3 mo</option>
                              <option value={26}>Every 6 mo</option>
                              <option value={52}>Yearly</option>
                            </select>

                            <button
                              onClick={() => onUpdateLine(item.id, 0)}
                              className="ml-auto p-1.5 text-[var(--text-secondary)] hover:text-red-600 cursor-pointer"
                              aria-label="Remove item"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Sticky Checkout Footer */}
        {analysis.storeSummaries.length > 0 && (
          <div className="px-6 py-4 border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] space-y-3">
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-[var(--text-secondary)]">Average Weekly Cost</span>
                <span className="font-mono-num font-bold">
                  ${analysis.weeklyAmortizedTotalAud.toFixed(2)} / wk
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-secondary)]">This Week&apos;s Checkout Total</span>
                <span className="font-mono-num font-bold text-base">
                  ${analysis.thisWeekCashflowAud.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between text-xs text-[var(--text-secondary)] pt-0.5">
                <span>Daily Nutrition Score</span>
                <button
                  onClick={() => {
                    onClose();
                    onGoToHealth();
                  }}
                  className="font-semibold text-[var(--accent-forest)] hover:underline cursor-pointer"
                >
                  {analysis.nrvMetCount}/{analysis.nrvTotalCount} nutrients met →
                </button>
              </div>
            </div>

            <button
              onClick={() => {
                onClose();
                onGoToCheckout();
              }}
              className="w-full py-3.5 px-5 rounded-xl bg-[var(--accent-forest)] text-white dark:text-emerald-950 font-bold text-base hover:opacity-90 transition flex items-center justify-center gap-2 cursor-pointer"
            >
              Proceed to Checkout
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
