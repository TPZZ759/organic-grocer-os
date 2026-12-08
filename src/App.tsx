import React, { useEffect, useMemo, useState } from 'react';
import {
  Leaf,
  ShoppingCart,
  Activity,
  Truck,
  Clock,
  ShieldCheck,
  Utensils,
  Moon,
  Sun,
  Users,
  Download,
  Upload,
  RotateCcw,
  Globe2,
} from 'lucide-react';
import type {
  CartLine,
  CatalogItem,
  HouseholdProfile,
  MealSlot,
  NrvProfileId,
  OrderHistoryRecord,
  PantryTrackerState,
  Season,
  StoreId,
} from './types';
import { FULL_CATALOG } from './data/fullCatalog';
import { DIET_PRESETS } from './data/presets';
import { NRV_PROFILE_LIST, NRV_PROFILES } from './data/nrv';
import { AUSTRALIA_DISTRIBUTORS } from './data/australiaDistributors';
import { analyzeBasket, type SafetyAlert } from './engine/nutrition';
import { ShopView } from './components/ShopView';
import { NutritionLab } from './components/NutritionLab';
import { CheckoutHub } from './components/CheckoutHub';
import { FreshnessSeasonView } from './components/FreshnessSeasonView';
import { NonToxicHomeView } from './components/NonToxicHomeView';
import { AustraliaMapView } from './components/AustraliaMapView';
import { MealPlanHistoryView } from './components/MealPlanHistoryView';
import { ProductDossierModal } from './components/ProductDossierModal';

type TabId = 'shop' | 'map' | 'nutrition' | 'checkout' | 'freshness' | 'nontoxic' | 'meals';

const STORAGE_KEY = 'verdant_os_state_v2';

const DEFAULT_PROFILE: HouseholdProfile = {
  profileName: 'Lyndhurst Organic OS',
  peopleCount: 1,
  nrvProfileId: 'mixed_couple',
  dailyKcalTarget: 1950,
  mealsPerDay: 2,
  postcode: '3975',
  suburb: 'Lyndhurst',
  userLat: -38.075,
  userLng: 145.249,
  season: 'summer',
  primaryDeliveryDay: 4,
  enforceNoFishLunch: true,
  enforceStrictOrganic: true,
  enforceZeroFarmedSalmon: true,
  useBaxterPickup: false,
  scaleWithHousehold: true,
};

interface PersistedState {
  profile: HouseholdProfile;
  activePresetId: string;
  cart: CartLine[];
  customItems: CatalogItem[];
  weekNumber: number;
  darkMode: boolean;
  pantryState: PantryTrackerState;
  orderHistory: OrderHistoryRecord[];
}

function loadSavedState(): Partial<PersistedState> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export default function App() {
  const saved = useMemo(() => loadSavedState(), []);

  const [tab, setTab] = useState<TabId>('shop');
  const [darkMode, setDarkMode] = useState<boolean>(saved.darkMode ?? false);
  const [profile, setProfile] = useState<HouseholdProfile>({
    ...DEFAULT_PROFILE,
    ...(saved.profile ?? {}),
  });
  const [activePresetId, setActivePresetId] = useState<string>(
    saved.activePresetId ?? DIET_PRESETS[0].id
  );
  const [cart, setCart] = useState<CartLine[]>(saved.cart ?? DIET_PRESETS[0].lines);
  const [customItems, setCustomItems] = useState<CatalogItem[]>(saved.customItems ?? []);
  const [weekNumber, setWeekNumber] = useState<number>(saved.weekNumber ?? 1);
  const [pantryState, setPantryState] = useState<PantryTrackerState>(saved.pantryState ?? {});
  const [orderHistory, setOrderHistory] = useState<OrderHistoryRecord[]>(saved.orderHistory ?? []);
  const [inspectItem, setInspectItem] = useState<CatalogItem | null>(null);
  const [shopStoreFilter, setShopStoreFilter] = useState<StoreId | 'all'>('all');

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  useEffect(() => {
    const payload: PersistedState = {
      profile,
      activePresetId,
      cart,
      customItems,
      weekNumber,
      darkMode,
      pantryState,
      orderHistory,
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore quota errors
    }
  }, [profile, activePresetId, cart, customItems, weekNumber, darkMode, pantryState, orderHistory]);

  const fullCatalog = useMemo(() => [...FULL_CATALOG, ...customItems], [customItems]);

  const catalogMap = useMemo(() => {
    const m: Record<string, CatalogItem> = {};
    fullCatalog.forEach((i) => (m[i.id] = i));
    return m;
  }, [fullCatalog]);

  const analysis = useMemo(
    () => analyzeBasket(cart, catalogMap, profile, weekNumber),
    [cart, catalogMap, profile, weekNumber]
  );

  const handleSelectPreset = (presetId: string) => {
    const preset = DIET_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setActivePresetId(preset.id);
    setCart(preset.lines.map((l) => ({ ...l })));
  };

  const handleUpdateLine = (
    itemId: string,
    qty: number,
    cadenceWeeks?: number,
    mealSlot?: MealSlot
  ) => {
    setActivePresetId('custom');
    setCart((prev) => {
      if (qty <= 0) {
        return prev.filter((l) => l.itemId !== itemId);
      }
      const existing = prev.find((l) => l.itemId === itemId);
      const item = catalogMap[itemId];
      const safeSlot: MealSlot =
        item?.isFish && profile.enforceNoFishLunch
          ? 'dinner'
          : mealSlot ?? existing?.mealSlot ?? item?.mealSlot ?? 'dinner';

      if (existing) {
        return prev.map((l) =>
          l.itemId === itemId
            ? {
                ...l,
                qtyPerOrder: qty,
                cadenceWeeks: cadenceWeeks ?? l.cadenceWeeks,
                mealSlot: safeSlot,
              }
            : l
        );
      }
      return [
        ...prev,
        {
          itemId,
          qtyPerOrder: qty,
          cadenceWeeks: cadenceWeeks ?? item?.defaultCadenceWeeks ?? 1,
          mealSlot: safeSlot,
        },
      ];
    });
  };

  const handleExecuteFix = (fix: NonNullable<SafetyAlert['fixAction']>) => {
    if (fix.type === 'remove_item') {
      handleUpdateLine(fix.targetItemId, 0);
    } else if (fix.type === 'move_to_dinner') {
      const existing = cart.find((l) => l.itemId === fix.targetItemId);
      if (existing)
        handleUpdateLine(fix.targetItemId, existing.qtyPerOrder, existing.cadenceWeeks, 'dinner');
    } else if (fix.type === 'swap_item' && fix.replacementItemId) {
      handleUpdateLine(fix.targetItemId, 0);
      handleUpdateLine(fix.replacementItemId, fix.qty ?? 1, fix.cadenceWeeks ?? 1);
    } else if (fix.type === 'add_item') {
      handleUpdateLine(fix.targetItemId, fix.qty ?? 1, fix.cadenceWeeks ?? 1);
    }
  };

  const handleAddBundle = (itemIds: string[]) => {
    itemIds.forEach((id) => {
      const item = catalogMap[id];
      if (item && !cart.some((l) => l.itemId === id)) {
        handleUpdateLine(id, 1, item.defaultCadenceWeeks, item.mealSlot);
      }
    });
  };

  const handleSwapOffSeasonCapsicum = () => {
    setCart((prev) => {
      const cleaned = prev.filter((l) => !l.itemId.includes('capsicum'));
      const addIfMissing = (id: string, qty: number, cadence: number) => {
        if (!cleaned.some((l) => l.itemId === id)) {
          cleaned.push({ itemId: id, qtyPerOrder: qty, cadenceWeeks: cadence, mealSlot: 'dinner' });
        }
      };
      addIfMissing('ceres_broccoli_500g', 1, 1);
      addIfMissing('ceres_carrots_500g', 1, 1);
      return cleaned;
    });
    setActivePresetId('custom');
  };

  const handleSwapFreshStrawberries = () => {
    setCart((prev) => {
      const cleaned = prev.filter((l) => !l.itemId.includes('strawberries'));
      if (!cleaned.some((l) => l.itemId === 'peninsula_elgin_wild_blueberries')) {
        cleaned.push({
          itemId: 'peninsula_elgin_wild_blueberries',
          qtyPerOrder: 1,
          cadenceWeeks: 4,
          mealSlot: 'lunch',
        });
      }
      return cleaned;
    });
    setActivePresetId('custom');
  };

  const handleExportJson = () => {
    const blob = new Blob(
      [
        JSON.stringify(
          { profile, activePresetId, cart, customItems, weekNumber, pantryState, orderHistory },
          null,
          2
        ),
      ],
      { type: 'application/json' }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `verdant-os-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (parsed.profile) setProfile(parsed.profile);
        if (parsed.cart) setCart(parsed.cart);
        if (parsed.customItems) setCustomItems(parsed.customItems);
        if (parsed.orderHistory) setOrderHistory(parsed.orderHistory);
        if (parsed.pantryState) setPantryState(parsed.pantryState);
      } catch {
        alert('Invalid backup JSON file.');
      }
    };
    reader.readAsText(file);
  };

  const handleReset = () => {
    setProfile(DEFAULT_PROFILE);
    handleSelectPreset(DIET_PRESETS[0].id);
    setWeekNumber(1);
    setShopStoreFilter('all');
  };

  const TABS: { id: TabId; label: string; icon: React.ReactNode; badge?: string }[] = [
    {
      id: 'shop',
      label: 'One-Stop Shop',
      icon: <ShoppingCart className="w-4 h-4" />,
      badge: `${cart.length}`,
    },
    {
      id: 'map',
      label: 'Australia Delivery Map',
      icon: <Globe2 className="w-4 h-4" />,
      badge: `${AUSTRALIA_DISTRIBUTORS.length}`,
    },
    {
      id: 'nutrition',
      label: '30+ Macro & Micro Lab',
      icon: <Activity className="w-4 h-4" />,
      badge: `${analysis.nrvMetCount}/${analysis.nrvTotalCount}`,
    },
    {
      id: 'checkout',
      label: 'Checkout Hub',
      icon: <Truck className="w-4 h-4" />,
      badge: `$${Math.round(analysis.thisWeekCashflowAud)}`,
    },
    {
      id: 'freshness',
      label: 'Freshness & Seasons',
      icon: <Clock className="w-4 h-4" />,
      badge: `${analysis.seasonalAlignmentPct}%`,
    },
    {
      id: 'nontoxic',
      label: 'Non-Toxic Home',
      icon: <ShieldCheck className="w-4 h-4" />,
      badge: '12',
    },
    {
      id: 'meals',
      label: 'Meal Plan & Pantry',
      icon: <Utensils className="w-4 h-4" />,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Header */}
      <header className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] sticky top-0 z-30">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3 space-y-3">
          {/* Row 1: Brand + Global Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[var(--accent-forest)] text-white dark:text-emerald-950 flex items-center justify-center shadow-xs">
                <Leaf className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="font-display text-lg font-bold tracking-tight">VerdantOS</h1>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-600/15 text-emerald-700 dark:text-emerald-300">
                    All-Australia Organic · Zero Pesticides/GMOs · Non-Toxic Home
                  </span>
                </div>
                <p className="text-[11px] text-[var(--text-secondary)]">
                  One-Stop Certified Organic Food, {AUSTRALIA_DISTRIBUTORS.length} AU Delivery
                  Circles, NHMRC Micronutrients &amp; Audited Non-Toxic Living
                </p>
              </div>
            </div>

            {/* Household Multi-Profile Strip */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
                <Users className="w-3.5 h-3.5 text-emerald-600" />
                <select
                  value={profile.peopleCount}
                  onChange={(e) =>
                    setProfile((p) => ({ ...p, peopleCount: Number(e.target.value) }))
                  }
                  className="bg-transparent font-semibold focus:outline-none cursor-pointer"
                  aria-label="Household people count"
                >
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <option key={n} value={n} className="text-black">
                      {n} {n === 1 ? 'Person' : 'People'}
                    </option>
                  ))}
                </select>
              </div>

              <select
                value={profile.nrvProfileId}
                onChange={(e) => {
                  const id = e.target.value as NrvProfileId;
                  setProfile((p) => ({
                    ...p,
                    nrvProfileId: id,
                    dailyKcalTarget: NRV_PROFILES[id].defaultKcal,
                  }));
                }}
                className="px-2.5 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] font-medium cursor-pointer"
                aria-label="NHMRC NRV profile"
              >
                {NRV_PROFILE_LIST.map((n) => (
                  <option key={n.id} value={n.id} className="text-black">
                    NRV: {n.shortLabel}
                  </option>
                ))}
              </select>

              <select
                value={profile.season}
                onChange={(e) => setProfile((p) => ({ ...p, season: e.target.value as Season }))}
                className="px-2.5 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] font-medium capitalize cursor-pointer"
                aria-label="Australian season"
              >
                <option value="summer" className="text-black">AU Summer</option>
                <option value="autumn" className="text-black">AU Autumn</option>
                <option value="winter" className="text-black">AU Winter</option>
                <option value="spring" className="text-black">AU Spring</option>
              </select>

              <button
                onClick={handleExportJson}
                className="p-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-emerald-600 cursor-pointer"
                title="Export backup JSON"
              >
                <Download className="w-3.5 h-3.5" />
              </button>

              <label
                className="p-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-emerald-600 cursor-pointer"
                title="Import backup JSON"
              >
                <Upload className="w-3.5 h-3.5" />
                <input type="file" accept=".json" onChange={handleImportJson} className="hidden" />
              </label>

              <button
                onClick={handleReset}
                className="p-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-amber-500 cursor-pointer"
                title="Reset to default Tier 2 Optimal"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => setDarkMode((d) => !d)}
                className="p-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-emerald-600 cursor-pointer"
                title="Toggle dark/light theme"
              >
                {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Row 2: 1-Click Blueprint Preset Strip */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            <span className="text-[11px] font-semibold text-[var(--text-secondary)] shrink-0 mr-1">
              Blueprints:
            </span>
            {DIET_PRESETS.map((p) => {
              const active = activePresetId === p.id;
              return (
                <button
                  key={p.id}
                  onClick={() => handleSelectPreset(p.id)}
                  title={p.tagline}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0 transition border cursor-pointer ${
                    active
                      ? 'bg-[var(--accent-forest)] text-white dark:text-emerald-950 border-transparent shadow-xs'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-emerald-600/40'
                  }`}
                >
                  {p.shortLabel}{' '}
                  <span className="font-mono-num opacity-80 ml-1">~${p.approxWeeklyAud}</span>
                </button>
              );
            })}
          </div>

          {/* Row 3: Primary Navigation Tabs */}
          <nav className="flex items-center gap-1 overflow-x-auto">
            {TABS.map((t) => {
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold shrink-0 inline-flex items-center gap-2 transition cursor-pointer ${
                    active
                      ? 'bg-emerald-600/15 text-emerald-800 dark:text-emerald-300'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {t.icon}
                  {t.label}
                  {t.badge && (
                    <span className="font-mono-num text-[10px] px-1.5 py-0.5 rounded-md bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                      {t.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6">
        {tab === 'shop' && (
          <ShopView
            catalog={fullCatalog}
            cart={cart}
            analysis={analysis}
            profile={profile}
            initialStoreFilter={shopStoreFilter}
            onUpdateLine={handleUpdateLine}
            onAddCustomItem={(item) => setCustomItems((prev) => [...prev, item])}
            onInspectItem={setInspectItem}
            onGoToCheckout={() => setTab('checkout')}
            onGoToNutrition={() => setTab('nutrition')}
          />
        )}

        {tab === 'map' && (
          <AustraliaMapView
            profile={profile}
            onSelectLocation={(loc) =>
              setProfile((p) => ({
                ...p,
                suburb: loc.suburb,
                postcode: loc.postcode,
                userLat: loc.lat,
                userLng: loc.lng,
              }))
            }
            onJumpToStoreInShop={(storeId) => {
              setShopStoreFilter(storeId as StoreId);
              setTab('shop');
            }}
          />
        )}

        {tab === 'nutrition' && (
          <NutritionLab
            analysis={analysis}
            profile={profile}
            onExecuteFix={handleExecuteFix}
            onQuickAdd={(itemId, qty, cadence) => handleUpdateLine(itemId, qty, cadence)}
          />
        )}

        {tab === 'checkout' && (
          <CheckoutHub
            analysis={analysis}
            profile={profile}
            weekNumber={weekNumber}
            onChangeWeek={setWeekNumber}
            onLogOrder={(rec) => {
              setOrderHistory((prev) => [rec, ...prev]);
              const storeSum = analysis.storeSummaries.find((s) => s.storeId === rec.storeId);
              if (storeSum) {
                setPantryState((prev) => {
                  const next = { ...prev };
                  storeSum.lines
                    .filter((l) => l.dueThisWeek)
                    .forEach((l) => {
                      next[l.item.id] = {
                        stockPct: 100,
                        lastRestockedIso: rec.dateIso,
                      };
                    });
                  return next;
                });
              }
            }}
            onToggleBaxterPickup={() =>
              setProfile((p) => ({ ...p, useBaxterPickup: !p.useBaxterPickup }))
            }
          />
        )}

        {tab === 'freshness' && (
          <FreshnessSeasonView
            analysis={analysis}
            profile={profile}
            onChangeSeason={(s) => setProfile((p) => ({ ...p, season: s }))}
            onChangeDeliveryDay={(dayIdx) =>
              setProfile((p) => ({ ...p, primaryDeliveryDay: dayIdx }))
            }
            onSwapOffSeasonCapsicum={handleSwapOffSeasonCapsicum}
            onSwapFreshStrawberriesToFrozen={handleSwapFreshStrawberries}
          />
        )}

        {tab === 'nontoxic' && (
          <NonToxicHomeView
            catalog={fullCatalog}
            cart={cart}
            analysis={analysis}
            onUpdateLine={handleUpdateLine}
            onAddBundle={handleAddBundle}
            onInspectItem={setInspectItem}
          />
        )}

        {tab === 'meals' && (
          <MealPlanHistoryView
            catalogMap={catalogMap}
            cart={cart}
            analysis={analysis}
            profile={profile}
            pantryState={pantryState}
            orderHistory={orderHistory}
            onUpdatePantryStock={(itemId, stockPct) =>
              setPantryState((prev) => ({
                ...prev,
                [itemId]: {
                  stockPct,
                  lastRestockedIso:
                    prev[itemId]?.lastRestockedIso ?? new Date().toISOString().slice(0, 10),
                },
              }))
            }
            onClearHistory={() => setOrderHistory([])}
          />
        )}
      </main>

      {/* Deep Product Research Dossier Modal */}
      <ProductDossierModal
        item={inspectItem}
        onClose={() => setInspectItem(null)}
        onAddToBasket={(item) =>
          handleUpdateLine(item.id, 1, item.defaultCadenceWeeks, item.mealSlot)
        }
      />
    </div>
  );
}
