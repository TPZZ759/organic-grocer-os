import { useEffect, useMemo, useState } from 'react';
import {
  Leaf,
  Search,
  ShoppingBag,
  MapPin,
  Moon,
  Sun,
  X,
} from 'lucide-react';
import type {
  CartLine,
  CatalogItem,
  HouseholdProfile,
  LiveItemStatus,
  MealSlot,
  NrvProfileId,
  OrderHistoryRecord,
  PantryTrackerState,
  Season,
  StoreId,
} from './types';
import { FULL_CATALOG } from './data/fullCatalog';
import { loadNationalCatalog } from './data/loadNationalCatalog';
import { DIET_PRESETS } from './data/presets';
import { NRV_PROFILES } from './data/nrv';
import { AU_LOCATIONS, AUSTRALIA_DISTRIBUTORS } from './data/australiaDistributors';
import { analyzeBasket, type SafetyAlert } from './engine/nutrition';
import {
  fetchLiveSyncMetadata,
  refreshLiveStorePricesInBrowser,
  verifyItemsLiveBatch,
} from './engine/liveSync';
import { ShopView } from './components/ShopView';
import { CheckoutHub } from './components/CheckoutHub';
import { AustraliaMapView } from './components/AustraliaMapView';
import { HealthFreshnessView } from './components/HealthFreshnessView';
import { BasketDrawer } from './components/BasketDrawer';
import { ProductDossierModal } from './components/ProductDossierModal';

type PageId = 'shop' | 'map' | 'health' | 'checkout';

const STORAGE_KEY = 'real_food_australia_state_v3';

const DEFAULT_PROFILE: HouseholdProfile = {
  profileName: 'Australian Household',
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
  largeText: boolean;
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

  const [page, setPage] = useState<PageId>('shop');
  const [darkMode, setDarkMode] = useState<boolean>(saved.darkMode ?? false);
  const [largeText, setLargeText] = useState<boolean>(saved.largeText ?? false);
  const [basketOpen, setBasketOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [profile, setProfile] = useState<HouseholdProfile>({
    ...DEFAULT_PROFILE,
    ...(saved.profile ?? {}),
  });
  const [activePresetId, setActivePresetId] = useState<string>(
    saved.activePresetId ?? DIET_PRESETS[0].id
  );
  const [cart, setCart] = useState<CartLine[]>(saved.cart ?? DIET_PRESETS[0].lines);
  const [customItems, setCustomItems] = useState<CatalogItem[]>(saved.customItems ?? []);
  const [nationalItems, setNationalItems] = useState<CatalogItem[]>([]);
  const [weekNumber, setWeekNumber] = useState<number>(saved.weekNumber ?? 1);
  const [pantryState, setPantryState] = useState<PantryTrackerState>(saved.pantryState ?? {});
  const [orderHistory, setOrderHistory] = useState<OrderHistoryRecord[]>(saved.orderHistory ?? []);
  const [inspectItem, setInspectItem] = useState<CatalogItem | null>(null);
  const [shopStoreFilter, setShopStoreFilter] = useState<StoreId | 'all' | 'national'>('all');
  const [lowFodmapOnly, setLowFodmapOnly] = useState<boolean>(saved.profile?.enforceLowFodmap ?? false);
  const [includeModerateFodmap, setIncludeModerateFodmap] = useState<boolean>(true);
  const [liveStatuses, setLiveStatuses] = useState<Record<string, LiveItemStatus>>({});
  const [lastSyncedIso, setLastSyncedIso] = useState<string | null>(null);
  const [isRefreshingLive, setIsRefreshingLive] = useState<boolean>(false);
  const [liveRefreshSummary, setLiveRefreshSummary] = useState<string | null>(null);
  const [isVerifyingCart, setIsVerifyingCart] = useState<boolean>(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  useEffect(() => {
    document.documentElement.classList.toggle('large-text', largeText);
  }, [largeText]);

  useEffect(() => {
    const payload: PersistedState = {
      profile,
      activePresetId,
      cart,
      customItems,
      weekNumber,
      darkMode,
      largeText,
      pantryState,
      orderHistory,
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore quota errors
    }
  }, [
    profile,
    activePresetId,
    cart,
    customItems,
    weekNumber,
    darkMode,
    largeText,
    pantryState,
    orderHistory,
  ]);

  useEffect(() => {
    let active = true;
    loadNationalCatalog()
      .then((items) => {
        if (active) setNationalItems(items);
      })
      .catch(() => {
        // graceful fallback to flagship 139 catalog
      });

    fetchLiveSyncMetadata().then((meta) => {
      if (!active || !meta) return;
      setLastSyncedIso(meta.syncedAtIso);
      const initialOverrides: Record<string, LiveItemStatus> = {};
      for (const [id, ov] of Object.entries(meta.flagshipOverrides ?? {})) {
        initialOverrides[id] = {
          priceAud: ov.priceAud,
          inStock: ov.inStock,
          checkedAtIso: meta.syncedAtIso,
          variantId: ov.variantId,
        };
      }
      setLiveStatuses((prev) => ({ ...initialOverrides, ...prev }));
    });

    return () => {
      active = false;
    };
  }, []);

  const fullCatalog = useMemo(() => {
    const merged = [...FULL_CATALOG, ...nationalItems, ...customItems];
    if (Object.keys(liveStatuses).length === 0) return merged;
    return merged.map((item) => {
      const st = liveStatuses[item.id];
      if (!st) return item;
      return {
        ...item,
        priceAud: st.priceAud,
        inStock: st.inStock,
        lastSyncedIso: st.checkedAtIso,
      };
    });
  }, [nationalItems, customItems, liveStatuses]);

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
    if (presetId === 'au_low_fodmap_organic') {
      setLowFodmapOnly(true);
      setProfile((p) => ({ ...p, enforceLowFodmap: true }));
    }
  };

  const handleToggleLowFodmap = () => {
    setLowFodmapOnly((prev) => {
      const next = !prev;
      setProfile((p) => ({ ...p, enforceLowFodmap: next }));
      return next;
    });
  };

  const handleRefreshLiveStores = async () => {
    setIsRefreshingLive(true);
    setLiveRefreshSummary(null);
    const res = await refreshLiveStorePricesInBrowser(fullCatalog);
    setLiveStatuses((prev) => ({ ...prev, ...res.updates }));
    setLastSyncedIso(res.checkedAtIso);
    const updatedCount = Object.keys(res.updates).length;
    setLiveRefreshSummary(`Verified ${updatedCount} live SKUs across ${res.storesChecked} stores`);
    setIsRefreshingLive(false);
  };

  const handleVerifyCartLive = async () => {
    const cartItems = cart
      .filter((l) => l.qtyPerOrder > 0)
      .map((l) => catalogMap[l.itemId])
      .filter((x): x is CatalogItem => Boolean(x));
    if (cartItems.length === 0) return;
    setIsVerifyingCart(true);
    const results = await verifyItemsLiveBatch(cartItems);
    setLiveStatuses((prev) => ({ ...prev, ...results }));
    setLastSyncedIso(new Date().toISOString());
    setIsVerifyingCart(false);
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

  const currentLocId =
    AU_LOCATIONS.find((l) => l.suburb === profile.suburb && l.postcode === profile.postcode)?.id ??
    'lyndhurst';

  return (
    <div className="min-h-screen flex flex-col">
      {/* Calm, Real-Supermarket Sticky Top Header */}
      <header className="sticky top-0 z-30 bg-[var(--bg-surface)] border-b border-[var(--border-subtle)]">
        {/* Top Row: Brand + Big Unmistakable Search + Location + Accessibility + Basket */}
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
          {/* Brand */}
          <button
            onClick={() => {
              setPage('shop');
              setSearchQuery('');
            }}
            className="flex items-center gap-3 text-left cursor-pointer shrink-0"
          >
            <div className="w-10 h-10 rounded-xl bg-[var(--accent-forest)] text-white dark:text-emerald-950 flex items-center justify-center">
              <Leaf className="w-5 h-5" />
            </div>
            <div>
              <div className="font-display text-xl font-bold tracking-tight leading-none">
                Real Food Australia
              </div>
              <div className="text-xs text-[var(--text-secondary)] mt-0.5">
                Certified Organic &amp; Non-Toxic · Zero Ads
              </div>
            </div>
          </button>

          {/* Center Search Bar */}
          <div className="relative flex-1 min-w-[240px] max-w-xl">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (page !== 'shop') setPage('shop');
              }}
              placeholder="Search organic eggs, chicken, sourdough, fruit, soapberries..."
              className="w-full pl-10 pr-9 py-2.5 text-sm rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-forest)]/40"
              aria-label="Search products"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Right Shopper Controls */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Location Picker */}
            <div className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm">
              <MapPin className="w-4 h-4 text-[var(--accent-forest)] shrink-0" />
              <select
                value={currentLocId}
                onChange={(e) => {
                  const loc = AU_LOCATIONS.find((l) => l.id === e.target.value);
                  if (loc) {
                    setProfile((p) => ({
                      ...p,
                      suburb: loc.suburb,
                      postcode: loc.postcode,
                      userLat: loc.lat,
                      userLng: loc.lng,
                    }));
                  }
                }}
                className="bg-transparent font-medium text-sm focus:outline-none cursor-pointer max-w-[155px]"
                aria-label="Choose your Australian area"
              >
                {AU_LOCATIONS.map((loc) => (
                  <option key={loc.id} value={loc.id} className="text-black">
                    {loc.suburb}, {loc.state}
                  </option>
                ))}
              </select>
            </div>

            {/* Large Text Accessibility Toggle (for effortless reading at any age) */}
            <button
              onClick={() => setLargeText((v) => !v)}
              className={`px-3 py-2 rounded-full border text-sm font-bold transition cursor-pointer ${
                largeText
                  ? 'border-[var(--accent-forest)] bg-[var(--accent-mint)] text-[var(--accent-forest)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
              title="Switch between standard and larger easy-to-read text"
              aria-label="Toggle larger text"
            >
              A+
            </button>

            {/* Light / Dark Toggle */}
            <button
              onClick={() => setDarkMode((d) => !d)}
              className="p-2.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--accent-forest)] cursor-pointer"
              title="Switch light or dark appearance"
              aria-label="Toggle light or dark mode"
            >
              {darkMode ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>

            {/* Primary Basket Button */}
            <button
              onClick={() => setBasketOpen(true)}
              className="px-4 py-2.5 rounded-full bg-[var(--accent-forest)] text-white dark:text-emerald-950 text-sm font-bold hover:opacity-90 transition inline-flex items-center gap-2 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Basket</span>
              <span className="font-mono-num">
                ({cart.length}) · ${Math.round(analysis.weeklyAmortizedTotalAud)}/wk
              </span>
            </button>
          </div>
        </div>

        {/* Clean 4-Section Plain-English Navigation Bar */}
        <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)]/70">
          <nav className="max-w-[1380px] mx-auto px-4 sm:px-6 flex items-center justify-between gap-4 overflow-x-auto">
            <div className="flex items-center gap-1 py-1.5">
              {(
                [
                  { id: 'shop', label: 'Shop Groceries & Home' },
                  {
                    id: 'map',
                    label: `Local Stores Map (${AUSTRALIA_DISTRIBUTORS.length})`,
                  },
                  { id: 'health', label: 'Nutrition & Freshness' },
                  {
                    id: 'checkout',
                    label: `Checkout ($${Math.round(analysis.thisWeekCashflowAud)})`,
                  },
                ] as { id: PageId; label: string }[]
              ).map((item) => {
                const active = page === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setPage(item.id)}
                    className={`px-4 py-2 rounded-lg text-sm font-semibold shrink-0 transition cursor-pointer ${
                      active
                        ? 'bg-[var(--bg-surface)] text-[var(--accent-forest)] shadow-xs border border-[var(--border-subtle)]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            <div className="hidden md:flex items-center gap-4 text-xs text-[var(--text-secondary)] shrink-0">
              <span>100% Ad-Free</span>
              <span>·</span>
              <span>Certified Organic &amp; Biodynamic</span>
              <span>·</span>
              <span>Direct Store Checkout</span>
            </div>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1380px] w-full mx-auto px-4 sm:px-6 py-7">
        {page === 'shop' && (
          <ShopView
            catalog={fullCatalog}
            cart={cart}
            presets={DIET_PRESETS}
            activePresetId={activePresetId}
            profile={profile}
            searchQuery={searchQuery}
            initialStoreFilter={shopStoreFilter}
            lowFodmapOnly={lowFodmapOnly}
            includeModerateFodmap={includeModerateFodmap}
            lastSyncedIso={lastSyncedIso}
            isRefreshingLive={isRefreshingLive}
            liveRefreshSummary={liveRefreshSummary}
            liveStatuses={liveStatuses}
            onToggleLowFodmap={handleToggleLowFodmap}
            onToggleIncludeModerate={() => setIncludeModerateFodmap((v) => !v)}
            onRefreshLiveStores={handleRefreshLiveStores}
            onSelectPreset={handleSelectPreset}
            onUpdateLine={handleUpdateLine}
            onAddCustomItem={(item) => setCustomItems((prev) => [...prev, item])}
            onInspectItem={setInspectItem}
            onClearSearch={() => setSearchQuery('')}
          />
        )}

        {page === 'map' && (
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
              setPage('shop');
            }}
          />
        )}

        {page === 'health' && (
          <HealthFreshnessView
            analysis={analysis}
            profile={profile}
            cart={cart}
            catalogMap={catalogMap}
            pantryState={pantryState}
            orderHistory={orderHistory}
            onChangeNrvProfile={(id: NrvProfileId) =>
              setProfile((p) => ({
                ...p,
                nrvProfileId: id,
                dailyKcalTarget: NRV_PROFILES[id].defaultKcal,
              }))
            }
            onChangeSeason={(s: Season) => setProfile((p) => ({ ...p, season: s }))}
            onChangeDeliveryDay={(dayIdx: number) =>
              setProfile((p) => ({ ...p, primaryDeliveryDay: dayIdx }))
            }
            onExecuteFix={handleExecuteFix}
            onQuickAdd={(itemId, qty, cadence) => handleUpdateLine(itemId, qty, cadence)}
            onSwapOffSeasonCapsicum={handleSwapOffSeasonCapsicum}
            onSwapFreshStrawberriesToFrozen={handleSwapFreshStrawberries}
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

        {page === 'checkout' && (
          <CheckoutHub
            analysis={analysis}
            profile={profile}
            weekNumber={weekNumber}
            liveStatuses={liveStatuses}
            isVerifyingCart={isVerifyingCart}
            onVerifyCartLive={handleVerifyCartLive}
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
            onBackToShop={() => setPage('shop')}
          />
        )}
      </main>

      {/* Calm Public-Mission Footer */}
      <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] mt-12">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 py-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[var(--text-secondary)]">
          <div>
            <strong className="text-[var(--text-primary)]">Real Food Australia (RFA)</strong> —
            Independent, 100% ad-free directory of certified organic food and audited non-toxic home
            essentials for every Australian.
          </div>
          <div>
            Zero sponsorships · Zero farmed salmon · Every checkout goes straight to the store.
          </div>
        </div>
      </footer>

      {/* Slide-Over Basket Drawer */}
      <BasketDrawer
        open={basketOpen}
        onClose={() => setBasketOpen(false)}
        analysis={analysis}
        profile={profile}
        onChangePeopleCount={(count) => setProfile((p) => ({ ...p, peopleCount: count }))}
        onUpdateLine={handleUpdateLine}
        onClearBasket={() => {
          setCart([]);
          setActivePresetId('custom');
        }}
        onGoToCheckout={() => setPage('checkout')}
        onGoToHealth={() => setPage('health')}
      />

      {/* Product Information & Safety Sheet */}
      <ProductDossierModal
        item={inspectItem ? catalogMap[inspectItem.id] ?? inspectItem : null}
        liveStatus={inspectItem ? liveStatuses[inspectItem.id] : undefined}
        onLiveStatusUpdate={(itemId, status) =>
          setLiveStatuses((prev) => ({ ...prev, [itemId]: status }))
        }
        onClose={() => setInspectItem(null)}
        onAddToBasket={(item) =>
          handleUpdateLine(item.id, 1, item.defaultCadenceWeeks, item.mealSlot)
        }
      />
    </div>
  );
}
