import React, { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Minus,
  Check,
  Leaf,
  ChevronDown,
  ChevronUp,
  Info,
  SlidersHorizontal,
  RefreshCw,
} from 'lucide-react';
import type {
  CartLine,
  CatalogItem,
  DietPreset,
  FoodCategory,
  HouseholdProfile,
  LiveItemStatus,
  MealSlot,
  StoreId,
} from '../types';
import { STORES, STORE_LIST } from '../data/stores';
import { emptyNutrients } from '../data/catalog';
import { getItemFodmap, fodmapBadgeText } from '../engine/fodmap';
import { formatRelativeSyncTime } from '../engine/liveSync';

interface ShopViewProps {
  catalog: CatalogItem[];
  cart: CartLine[];
  presets: DietPreset[];
  activePresetId: string;
  profile: HouseholdProfile;
  searchQuery: string;
  initialStoreFilter?: StoreId | 'all' | 'national';
  lowFodmapOnly: boolean;
  includeModerateFodmap: boolean;
  lastSyncedIso: string | null;
  isRefreshingLive: boolean;
  liveRefreshSummary: string | null;
  liveStatuses: Record<string, LiveItemStatus>;
  onToggleLowFodmap: () => void;
  onToggleIncludeModerate: () => void;
  onRefreshLiveStores: () => void;
  onSelectPreset: (presetId: string) => void;
  onUpdateLine: (itemId: string, qty: number, cadenceWeeks?: number, mealSlot?: MealSlot) => void;
  onAddCustomItem: (item: CatalogItem) => void;
  onInspectItem: (item: CatalogItem) => void;
  onClearSearch: () => void;
}

const AISLES: { id: FoodCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'All Products' },
  { id: 'fresh_produce', label: 'Fresh Vegetables' },
  { id: 'berries_fruit', label: 'Fruit & Berries' },
  { id: 'meat_organs', label: 'Meat & Poultry' },
  { id: 'wild_seafood', label: 'Wild Seafood' },
  { id: 'eggs_dairy', label: 'Eggs, Milk & Dairy' },
  { id: 'bakery_grains', label: 'Bakery & Grains' },
  { id: 'pantry_seeds', label: 'Pantry, Oils & Drinks' },
  { id: 'non_toxic_home', label: 'Non-Toxic Home & Body' },
];

type SortMode = 'featured' | 'price_asc' | 'price_desc' | 'instant_first';

export const ShopView: React.FC<ShopViewProps> = ({
  catalog,
  cart,
  presets,
  activePresetId,
  profile,
  searchQuery,
  initialStoreFilter = 'all',
  lowFodmapOnly,
  includeModerateFodmap,
  lastSyncedIso,
  isRefreshingLive,
  liveRefreshSummary,
  liveStatuses = {},
  onToggleLowFodmap,
  onToggleIncludeModerate,
  onRefreshLiveStores,
  onSelectPreset,
  onUpdateLine,
  onAddCustomItem,
  onInspectItem,
  onClearSearch,
}) => {
  const [selectedAisle, setSelectedAisle] = useState<FoodCategory | 'all'>('all');
  const [selectedStore, setSelectedStore] = useState<StoreId | 'all' | 'national' | 'vic'>(
    initialStoreFilter
  );
  const [inSeasonOnly, setInSeasonOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortMode>('featured');
  const [visibleCount, setVisibleCount] = useState<number>(36);
  const [showStarters, setShowStarters] = useState(true);
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setSelectedStore(initialStoreFilter);
  }, [initialStoreFilter]);

  useEffect(() => {
    setVisibleCount(36);
  }, [selectedAisle, selectedStore, inSeasonOnly, lowFodmapOnly, includeModerateFodmap, sortBy, searchQuery]);

  // Custom item form state
  const [customName, setCustomName] = useState('');
  const [customStore, setCustomStore] = useState<StoreId>('ceres');
  const [customCat, setCustomCat] = useState<FoodCategory>('fresh_produce');
  const [customUnit, setCustomUnit] = useState('500g');
  const [customPrice, setCustomPrice] = useState('12.00');
  const [customGrams, setCustomGrams] = useState('500');
  const [customUrl, setCustomUrl] = useState('https://members.ceresfairfood.org.au/');
  const [customImageUrl, setCustomImageUrl] = useState('');

  const cartMap = useMemo(() => {
    const m: Record<string, CartLine> = {};
    cart.forEach((l) => (m[l.itemId] = l));
    return m;
  }, [cart]);

  // Clean everyday catalog (exclude warning traps like farmed salmon & excess-iodine kelp)
  const cleanCatalog = useMemo(
    () => catalog.filter((i) => !i.isFarmedSeafood && i.id !== 'pantry_kelp_trap'),
    [catalog]
  );

  // Live aisle counts
  const aisleCounts = useMemo(() => {
    const counts: Record<string, number> = { all: cleanCatalog.length };
    cleanCatalog.forEach((i) => {
      counts[i.category] = (counts[i.category] ?? 0) + 1;
    });
    return counts;
  }, [cleanCatalog]);

  const filteredCatalog = useMemo(() => {
    const list = cleanCatalog.filter((item) => {
      if (selectedStore === 'national') {
        if (
          item.storeId !== 'wholesome' &&
          item.storeId !== 'biome' &&
          item.storeId !== 'partandparcel'
        )
          return false;
      } else if (selectedStore === 'vic') {
        if (
          item.storeId !== 'ceres' &&
          item.storeId !== 'lod' &&
          item.storeId !== 'hagens' &&
          item.storeId !== 'peninsula' &&
          item.storeId !== 'holy'
        )
          return false;
      } else if (selectedStore !== 'all' && item.storeId !== selectedStore) {
        return false;
      }
      if (selectedAisle !== 'all' && item.category !== selectedAisle) return false;
      if (inSeasonOnly && item.peakSeasons && !item.peakSeasons.includes(profile.season)) {
        return false;
      }
      if (lowFodmapOnly && !item.isNonFood) {
        const fm = getItemFodmap(item);
        if (fm.level === 'high') return false;
        if (!includeModerateFodmap && fm.level === 'moderate') return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const hit =
          item.name.toLowerCase().includes(q) ||
          item.sourcingNote.toLowerCase().includes(q) ||
          (item.research?.farmOrBrandOrigin.toLowerCase().includes(q) ?? false) ||
          (item.research?.fullIngredients.toLowerCase().includes(q) ?? false) ||
          STORES[item.storeId].name.toLowerCase().includes(q) ||
          item.certBadges.some((b) => b.toLowerCase().includes(q));
        if (!hit) return false;
      }
      return true;
    });

    if (sortBy === 'price_asc') {
      return [...list].sort((a, b) => a.priceAud - b.priceAud);
    }
    if (sortBy === 'price_desc') {
      return [...list].sort((a, b) => b.priceAud - a.priceAud);
    }
    if (sortBy === 'instant_first') {
      return [...list].sort((a, b) => {
        const score = (x: CatalogItem) => (x.shopifyVariantId ? 2 : x.ceresSlug ? 1 : 0);
        return score(b) - score(a);
      });
    }
    return list;
  }, [
    cleanCatalog,
    selectedStore,
    selectedAisle,
    inSeasonOnly,
    lowFodmapOnly,
    includeModerateFodmap,
    profile.season,
    searchQuery,
    sortBy,
  ]);

  const handleCreateCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName.trim()) return;
    const isNonFood = customCat === 'non_toxic_home';
    const newItem: CatalogItem = {
      id: `custom_${Date.now()}`,
      name: customName.trim(),
      storeId: customStore,
      category: customCat,
      unitLabel: customUnit.trim() || '1 unit',
      edibleGramsPerUnit: isNonFood ? 0 : Math.max(0, Number(customGrams) || 0),
      priceAud: Math.max(0.01, Number(customPrice) || 10),
      priceBasis: 'est',
      imageUrl: customImageUrl.trim() || undefined,
      certBadges: ['Custom Item'],
      sourcingNote: 'Added by shopper',
      productUrl: customUrl.trim() || STORES[customStore].url,
      mealSlot: isNonFood ? 'non_food' : 'dinner',
      isStrictlyOrganic: true,
      isNonFood,
      defaultCadenceWeeks: 1,
      shelfLifeDays: isNonFood ? 365 : 7,
      storage: isNonFood ? 'home_care' : 'fridge',
      peakSeasons: ['summer', 'autumn', 'winter', 'spring'],
      nutrientsPer100g: emptyNutrients(),
      isCustom: true,
    };
    onAddCustomItem(newItem);
    onUpdateLine(newItem.id, 1, 1, newItem.mealSlot);
    setCustomName('');
    setCustomImageUrl('');
    setShowCustomModal(false);
  };

  const activeAisleLabel =
    AISLES.find((a) => a.id === selectedAisle)?.label ?? 'All Products';

  return (
    <div className="space-y-6">
      {/* Everyday Starter Baskets Strip (Calm, Collapsible, Plain English) */}
      {!searchQuery.trim() && selectedAisle === 'all' && (
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold">
                Quick Starter Baskets
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">
                New here or short on time? Load a complete Australian organic shop in one click,
                then swap anything you like.
              </p>
            </div>
            <button
              onClick={() => setShowStarters((s) => !s)}
              className="text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] inline-flex items-center gap-1 cursor-pointer shrink-0"
            >
              {showStarters ? (
                <>
                  Hide <ChevronUp className="w-4 h-4" />
                </>
              ) : (
                <>
                  Show <ChevronDown className="w-4 h-4" />
                </>
              )}
            </button>
          </div>

          {showStarters && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-4">
              {presets.map((p) => {
                const active = activePresetId === p.id;
                return (
                  <button
                    key={p.id}
                    onClick={() => onSelectPreset(p.id)}
                    className={`text-left rounded-xl border p-4 transition cursor-pointer flex flex-col justify-between gap-2 ${
                      active
                        ? 'border-[var(--accent-forest)] bg-[var(--accent-mint)]/50 ring-1 ring-[var(--accent-forest)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--accent-forest)]/50'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-sm text-[var(--text-primary)]">
                          {p.shortLabel}
                        </span>
                        <span className="font-mono-num text-sm font-bold text-[var(--accent-forest)]">
                          ~${p.approxWeeklyAud}/wk
                        </span>
                      </div>
                      <p className="text-xs text-[var(--text-secondary)] leading-relaxed line-clamp-2">
                        {p.tagline}
                      </p>
                    </div>
                    <div className="flex items-center justify-between text-xs pt-1">
                      <span className="text-[var(--text-secondary)]">{p.badge}</span>
                      <span className="font-semibold text-[var(--accent-forest)] inline-flex items-center gap-1">
                        {active ? (
                          <>
                            <Check className="w-3.5 h-3.5" /> Loaded
                          </>
                        ) : (
                          'Load Basket →'
                        )}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Real Supermarket Layout: Clean Left Aisle Nav + Spacious Product Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* LEFT AISLE SIDEBAR */}
        <aside className="lg:col-span-3 lg:sticky lg:top-32 space-y-6">
          {/* Aisles */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-1">
            <div className="px-2 pb-2 text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
              Shop by Aisle
            </div>
            <div className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible pb-1 lg:pb-0">
              {AISLES.map((a) => {
                const active = selectedAisle === a.id;
                const count = aisleCounts[a.id] ?? 0;
                return (
                  <button
                    key={a.id}
                    onClick={() => setSelectedAisle(a.id)}
                    className={`px-3 py-2.5 rounded-xl text-sm font-medium transition flex items-center justify-between gap-3 shrink-0 cursor-pointer text-left ${
                      active
                        ? 'bg-[var(--accent-forest)] text-white dark:text-emerald-950 font-semibold'
                        : 'text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]'
                    }`}
                  >
                    <span>{a.label}</span>
                    <span
                      className={`text-xs font-mono-num ${
                        active ? 'opacity-90' : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Store & Delivery Filter */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Filter Store &amp; Season
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Delivery Area / Store
              </label>
              <select
                value={selectedStore}
                onChange={(e) =>
                  setSelectedStore(e.target.value as StoreId | 'all' | 'national' | 'vic')
                }
                className="w-full px-3 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm font-medium cursor-pointer"
              >
                <option value="all">All Verified Stores ({cleanCatalog.length})</option>
                <option value="national">Ships Australia-Wide (Any Postcode)</option>
                <option value="vic">Melbourne &amp; Victoria Local Stores</option>
                <option value="featherandbone">Sydney &amp; NSW — Feather and Bone</option>
                <option value="sprayfree">Brisbane &amp; QLD — Spray-Free Farmacy</option>
                <option value="dirtyclean">Perth &amp; WA — Dirty Clean Food</option>
                <optgroup label="Individual Stores">
                  {STORE_LIST.filter((s) => s.id !== 'greensoul').map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </optgroup>
              </select>
            </div>

            <label className="flex items-center gap-2.5 text-sm cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={inSeasonOnly}
                onChange={(e) => setInSeasonOnly(e.target.checked)}
                className="w-4 h-4 accent-[var(--accent-forest)]"
              />
              <span>In season now ({profile.season})</span>
            </label>

            <div className="pt-2 border-t border-[var(--border-subtle)] space-y-2">
              <label className="flex items-center gap-2.5 text-sm font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={lowFodmapOnly}
                  onChange={onToggleLowFodmap}
                  className="w-4 h-4 accent-[var(--accent-forest)]"
                />
                <span>Low-FODMAP Friendly Only</span>
              </label>
              {lowFodmapOnly && (
                <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)] pl-6 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeModerateFodmap}
                    onChange={onToggleIncludeModerate}
                    className="w-3.5 h-3.5 accent-[var(--accent-forest)]"
                  />
                  <span>Include Moderate serve-limit foods</span>
                </label>
              )}
            </div>

            <button
              onClick={() => setShowCustomModal(true)}
              className="w-full py-2.5 px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm font-semibold hover:border-[var(--accent-forest)] transition cursor-pointer"
            >
              + Add Your Own Item
            </button>
          </div>

          {/* Live Store Sync Card */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent-forest)] inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Live Store Feed
              </span>
              <span className="text-[11px] text-[var(--text-secondary)]">
                {formatRelativeSyncTime(lastSyncedIso)}
              </span>
            </div>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Prices &amp; stock auto-sync every 6 hours and verify directly against all 8 stores
              when you view an item or open Checkout.
            </p>
            {liveRefreshSummary && (
              <p className="text-xs font-semibold text-[var(--accent-forest)]">
                {liveRefreshSummary}
              </p>
            )}
            <button
              onClick={onRefreshLiveStores}
              disabled={isRefreshingLive}
              className="w-full py-2 px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs font-bold hover:border-[var(--accent-forest)] disabled:opacity-60 transition inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshingLive ? 'animate-spin' : ''}`} />
              {isRefreshingLive ? 'Checking 8 Australian Stores…' : 'Check Live Prices & Stock Now'}
            </button>
          </div>
        </aside>

        {/* MAIN PRODUCT GRID */}
        <div className="lg:col-span-9 space-y-4">
          {/* Clean Aisle Title & Sort Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-[var(--border-subtle)]">
            <div>
              <h1 className="font-display text-2xl font-bold">
                {searchQuery.trim()
                  ? `Search: "${searchQuery.trim()}"`
                  : activeAisleLabel}
              </h1>
              <p className="text-sm text-[var(--text-secondary)]">
                {filteredCatalog.length}{' '}
                {filteredCatalog.length === 1 ? 'product' : 'products'} · Strictly certified
                organic &amp; audited clean
                {searchQuery.trim() && (
                  <button
                    onClick={onClearSearch}
                    className="ml-2 underline text-[var(--accent-forest)] font-semibold cursor-pointer"
                  >
                    Clear search
                  </button>
                )}
              </p>
            </div>

            <div className="flex items-center gap-2 text-sm">
              <label htmlFor="rfa-sort" className="text-[var(--text-secondary)]">
                Sort:
              </label>
              <select
                id="rfa-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortMode)}
                className="px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm font-medium cursor-pointer"
              >
                <option value="featured">Recommended</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="instant_first">1-Click Checkout First</option>
              </select>
            </div>
          </div>

          {filteredCatalog.length === 0 ? (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-12 text-center space-y-3">
              <p className="font-display text-lg font-semibold">No matching products found</p>
              <p className="text-sm text-[var(--text-secondary)]">
                Try clearing your search or switching back to All Verified Stores.
              </p>
              <button
                onClick={() => {
                  setSelectedAisle('all');
                  setSelectedStore('all');
                  setInSeasonOnly(false);
                  onClearSearch();
                }}
                className="px-4 py-2 rounded-xl bg-[var(--accent-forest)] text-white dark:text-emerald-950 text-sm font-semibold cursor-pointer"
              >
                Show All Products
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {filteredCatalog.slice(0, visibleCount).map((item) => {
                  const line = cartMap[item.id];
                  const inCart = Boolean(line && line.qtyPerOrder > 0);
                  const store = STORES[item.storeId];
                  const showImg = Boolean(item.imageUrl && !brokenImages[item.id]);
                  const shipsNational =
                    item.storeId === 'wholesome' ||
                    item.storeId === 'biome' ||
                    item.storeId === 'partandparcel';

                return (
                  <article
                    key={item.id}
                    className={`rounded-2xl border bg-[var(--bg-surface)] overflow-hidden flex flex-col justify-between transition ${
                      inCart
                        ? 'border-[var(--accent-forest)] ring-1 ring-[var(--accent-forest)]/25'
                        : 'border-[var(--border-subtle)] hover:border-[var(--accent-forest)]/50'
                    }`}
                  >
                    <div>
                      {/* Clean Uncluttered Retail Product Photo */}
                      <div
                        onClick={() => onInspectItem(item)}
                        className="aspect-[4/3] w-full bg-white border-b border-[var(--border-subtle)] overflow-hidden cursor-pointer group flex items-center justify-center relative"
                      >
                        {showImg ? (
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                            loading="lazy"
                            onError={() =>
                              setBrokenImages((b) => ({ ...b, [item.id]: true }))
                            }
                            className={`w-full h-full group-hover:scale-[1.03] transition-transform duration-300 ${
                              item.isNonFood || item.storeId === 'wholesome'
                                ? 'object-contain p-4'
                                : 'object-cover'
                            }`}
                          />
                        ) : (
                          <Leaf className="w-10 h-10 text-emerald-700/30" />
                        )}
                      </div>

                      {/* Clean Retail Product Copy */}
                      <div className="p-4 space-y-2">
                        <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
                          <span className="font-medium truncate">
                            {store.name}
                          </span>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {lowFodmapOnly && !item.isNonFood && (
                              <span
                                className={`font-semibold ${
                                  getItemFodmap(item).level === 'low'
                                    ? 'text-emerald-700 dark:text-emerald-400'
                                    : 'text-amber-700 dark:text-amber-400'
                                }`}
                              >
                                {fodmapBadgeText(getItemFodmap(item).level)}
                              </span>
                            )}
                            {shipsNational && (
                              <span className="font-semibold text-[var(--accent-forest)]">
                                AU-Wide
                              </span>
                            )}
                          </div>
                        </div>

                        {liveStatuses[item.id]?.inStock === false && (
                          <div className="text-xs font-bold text-red-700 dark:text-red-400">
                            ● Currently out of stock on store
                          </div>
                        )}

                        <h3
                          onClick={() => onInspectItem(item)}
                          className="text-[15px] font-bold leading-snug text-[var(--text-primary)] cursor-pointer hover:text-[var(--accent-forest)] line-clamp-2 min-h-[2.6rem]"
                        >
                          {item.name}
                        </h3>

                        <div className="flex items-baseline justify-between gap-2 pt-0.5">
                          <span className="text-lg font-bold font-mono-num text-[var(--text-primary)]">
                            ${item.priceAud.toFixed(2)}
                          </span>
                          <span className="text-xs text-[var(--text-secondary)] truncate">
                            {item.unitLabel}
                          </span>
                        </div>

                        <p className="text-xs text-[var(--text-secondary)] leading-relaxed line-clamp-2">
                          {item.research?.whyOrganicOrPurityRisk ?? item.sourcingNote}
                        </p>
                      </div>
                    </div>

                    {/* Clean Action Footer */}
                    <div className="px-4 pb-4 pt-2 space-y-2">
                      {inCart ? (
                        <div className="flex items-center gap-2">
                          <div className="flex-1 flex items-center justify-between rounded-xl border border-[var(--accent-forest)] bg-[var(--accent-mint)]/40">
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
                              className="px-3.5 py-2.5 hover:bg-[var(--accent-mint)] rounded-l-xl cursor-pointer"
                              aria-label="Remove one"
                            >
                              <Minus className="w-4 h-4" />
                            </button>
                            <span className="font-mono-num text-sm font-bold">
                              {line.qtyPerOrder} in basket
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
                              className="px-3.5 py-2.5 hover:bg-[var(--accent-mint)] rounded-r-xl cursor-pointer"
                              aria-label="Add one more"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          onClick={() =>
                            onUpdateLine(item.id, 1, item.defaultCadenceWeeks, item.mealSlot)
                          }
                          className="w-full py-2.5 px-4 rounded-xl bg-[var(--accent-forest)] text-white dark:text-emerald-950 text-sm font-bold hover:opacity-90 transition inline-flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Plus className="w-4 h-4" />
                          Add to Basket
                        </button>
                      )}

                      <button
                        onClick={() => onInspectItem(item)}
                        className="w-full py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--accent-forest)] inline-flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Info className="w-3.5 h-3.5" />
                        Ingredients, Origin &amp; Safety Report
                      </button>
                    </div>
                  </article>
                );
              })}
              </div>

              {/* Clean Load More Bar */}
              {visibleCount < filteredCatalog.length && (
                <div className="flex flex-col items-center gap-2 pt-2">
                  <p className="text-sm text-[var(--text-secondary)]">
                    Showing <strong className="text-[var(--text-primary)]">{Math.min(visibleCount, filteredCatalog.length)}</strong> of{' '}
                    <strong className="text-[var(--text-primary)]">{filteredCatalog.length}</strong> verified products
                  </p>
                  <button
                    onClick={() => setVisibleCount((c) => c + 36)}
                    className="px-6 py-3 rounded-xl border border-[var(--accent-forest)] bg-[var(--bg-surface)] text-[var(--accent-forest)] text-sm font-bold hover:bg-[var(--accent-mint)]/50 transition cursor-pointer"
                  >
                    Show 36 More Products
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Add Custom Item Modal */}
      {showCustomModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setShowCustomModal(false)}
        >
          <form
            onSubmit={handleCreateCustom}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">Add Your Own Product</h3>
              <button
                type="button"
                onClick={() => setShowCustomModal(false)}
                className="text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                Close
              </button>
            </div>
            <div className="space-y-3 text-sm">
              <div>
                <label className="block text-xs font-medium mb-1">Product Name</label>
                <input
                  required
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder="e.g., Local Organic Strawberries 250g"
                  className="w-full px-3 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Store</label>
                  <select
                    value={customStore}
                    onChange={(e) => setCustomStore(e.target.value as StoreId)}
                    className="w-full px-3 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]"
                  >
                    {STORE_LIST.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Aisle</label>
                  <select
                    value={customCat}
                    onChange={(e) => setCustomCat(e.target.value as FoodCategory)}
                    className="w-full px-3 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]"
                  >
                    {AISLES.filter((c) => c.id !== 'all').map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs font-medium mb-1">Price ($)</label>
                  <input
                    type="number"
                    step="0.05"
                    value={customPrice}
                    onChange={(e) => setCustomPrice(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] font-mono-num"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Size</label>
                  <input
                    value={customUnit}
                    onChange={(e) => setCustomUnit(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Weight (g)</label>
                  <input
                    type="number"
                    value={customGrams}
                    onChange={(e) => setCustomGrams(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] font-mono-num"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Store Link</label>
                <input
                  value={customUrl}
                  onChange={(e) => setCustomUrl(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Photo Link (Optional)</label>
                <input
                  value={customImageUrl}
                  onChange={(e) => setCustomImageUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCustomModal(false)}
                className="px-4 py-2 text-sm rounded-xl border border-[var(--border-subtle)] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-bold rounded-xl bg-[var(--accent-forest)] text-white dark:text-emerald-950 cursor-pointer"
              >
                Save &amp; Add to Basket
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
