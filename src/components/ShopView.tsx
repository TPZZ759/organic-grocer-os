import React, { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Minus,
  Search,
  Sparkles,
  ShieldCheck,
  AlertTriangle,
  Truck,
  Trash2,
  ExternalLink,
  SlidersHorizontal,
  Leaf,
  Fish,
  Home,
  FileSearch,
} from 'lucide-react';
import type {
  CartLine,
  CatalogItem,
  FoodCategory,
  HouseholdProfile,
  MealSlot,
  StoreId,
} from '../types';
import { STORES, STORE_LIST } from '../data/stores';
import type { BasketAnalysis } from '../engine/nutrition';
import { emptyNutrients } from '../data/catalog';

interface ShopViewProps {
  catalog: CatalogItem[];
  cart: CartLine[];
  analysis: BasketAnalysis;
  profile: HouseholdProfile;
  initialStoreFilter?: StoreId | 'all';
  onUpdateLine: (itemId: string, qty: number, cadenceWeeks?: number, mealSlot?: MealSlot) => void;
  onAddCustomItem: (item: CatalogItem) => void;
  onInspectItem: (item: CatalogItem) => void;
  onGoToCheckout: () => void;
  onGoToNutrition: () => void;
}

const CATEGORIES: { id: FoodCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'All Items' },
  { id: 'meat_organs', label: 'Meat & Organs' },
  { id: 'wild_seafood', label: 'Wild Seafood' },
  { id: 'eggs_dairy', label: 'Eggs & Dairy' },
  { id: 'fresh_produce', label: 'Fresh Produce' },
  { id: 'berries_fruit', label: 'Berries & Fruit' },
  { id: 'pantry_seeds', label: 'Seeds & Pantry' },
  { id: 'non_toxic_home', label: 'Non-Toxic Home' },
];

export const ShopView: React.FC<ShopViewProps> = ({
  catalog,
  cart,
  analysis,
  profile,
  initialStoreFilter = 'all',
  onUpdateLine,
  onAddCustomItem,
  onInspectItem,
  onGoToCheckout,
  onGoToNutrition,
}) => {
  const [search, setSearch] = useState('');
  const [selectedStore, setSelectedStore] = useState<StoreId | 'all'>(initialStoreFilter);
  const [selectedCat, setSelectedCat] = useState<FoodCategory | 'all'>('all');
  const [inSeasonOnly, setInSeasonOnly] = useState(false);
  const [hideTraps, setHideTraps] = useState(true);
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setSelectedStore(initialStoreFilter);
  }, [initialStoreFilter]);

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

  const filteredCatalog = useMemo(() => {
    return catalog.filter((item) => {
      if (hideTraps && (item.isFarmedSeafood || item.id === 'pantry_kelp_trap')) return false;
      if (selectedStore !== 'all' && item.storeId !== selectedStore) return false;
      if (selectedCat !== 'all' && item.category !== selectedCat) return false;
      if (inSeasonOnly && item.peakSeasons && !item.peakSeasons.includes(profile.season)) {
        return false;
      }
      if (search.trim()) {
        const q = search.toLowerCase();
        const hit =
          item.name.toLowerCase().includes(q) ||
          item.sourcingNote.toLowerCase().includes(q) ||
          (item.research?.farmOrBrandOrigin.toLowerCase().includes(q) ?? false) ||
          STORES[item.storeId].name.toLowerCase().includes(q) ||
          item.certBadges.some((b) => b.toLowerCase().includes(q));
        if (!hit) return false;
      }
      return true;
    });
  }, [catalog, hideTraps, selectedStore, selectedCat, inSeasonOnly, profile.season, search]);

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
      sourcingNote: 'User-added bespoke catalog item',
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

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      {/* LEFT: UNIFIED MULTI-STORE CATALOG WITH IMAGES & DOSSIERS */}
      <div className="xl:col-span-8 space-y-4">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-sm space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search beef, sardines, farms, soapberries, toothpaste..."
                className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-emerald-600/40"
              />
            </div>

            <select
              value={selectedStore}
              onChange={(e) => setSelectedStore(e.target.value as StoreId | 'all')}
              className="px-3 py-2 text-sm rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)]"
            >
              <option value="all">All Verified Stores ({STORE_LIST.length})</option>
              {STORE_LIST.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.shortName} ({s.deliveryDays})
                </option>
              ))}
            </select>

            <button
              onClick={() => setInSeasonOnly((v) => !v)}
              className={`px-3 py-2 text-xs font-medium rounded-xl border transition flex items-center gap-1.5 cursor-pointer ${
                inSeasonOnly
                  ? 'bg-emerald-700 text-white border-emerald-700'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Leaf className="w-3.5 h-3.5" />
              Peak {profile.season.charAt(0).toUpperCase() + profile.season.slice(1)} Only
            </button>

            <button
              onClick={() => setHideTraps((v) => !v)}
              className={`px-3 py-2 text-xs font-medium rounded-xl border transition flex items-center gap-1.5 cursor-pointer ${
                !hideTraps
                  ? 'bg-amber-600/15 text-amber-700 dark:text-amber-400 border-amber-500/40'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
              }`}
              title="Toggle visibility of flagged farmed-salmon & kelp UL traps"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              {hideTraps ? 'Traps Hidden' : 'Showing Traps'}
            </button>

            <button
              onClick={() => setShowCustomModal(true)}
              className="px-3 py-2 text-xs font-semibold rounded-xl bg-[var(--accent-forest)] text-white dark:text-emerald-950 hover:opacity-90 transition flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Custom
            </button>
          </div>

          {/* Category Pills */}
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((c) => {
              const active = selectedCat === c.id;
              return (
                <button
                  key={c.id}
                  onClick={() => setSelectedCat(c.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
                    active
                      ? 'bg-[var(--accent-forest)] text-white dark:text-emerald-950 shadow-xs'
                      : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {c.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Product Cards with Real Photos */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredCatalog.map((item) => {
            const line = cartMap[item.id];
            const inCart = Boolean(line && line.qtyPerOrder > 0);
            const store = STORES[item.storeId];
            const showImg = Boolean(item.imageUrl && !brokenImages[item.id]);
            const isOffSeason =
              (item.category === 'fresh_produce' || item.category === 'berries_fruit') &&
              item.storage !== 'freezer' &&
              item.peakSeasons &&
              !item.peakSeasons.includes(profile.season);

            const proteinPerUnit =
              !item.isNonFood && item.edibleGramsPerUnit > 0
                ? (item.nutrientsPer100g.protein * item.edibleGramsPerUnit) / 100
                : 0;
            const costPer100gProt =
              proteinPerUnit >= 15 ? (item.priceAud / proteinPerUnit) * 100 : null;

            return (
              <div
                key={item.id}
                className={`rounded-2xl border overflow-hidden transition flex flex-col justify-between ${
                  item.isFarmedSeafood
                    ? 'border-red-500/50 bg-red-500/5'
                    : inCart
                    ? 'border-emerald-600/60 bg-[var(--bg-surface)] ring-1 ring-emerald-600/20 shadow-sm'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-emerald-600/40'
                }`}
              >
                <div>
                  {/* Photo Strip */}
                  <div
                    onClick={() => onInspectItem(item)}
                    className="h-40 w-full bg-white border-b border-[var(--border-subtle)] relative overflow-hidden cursor-pointer group flex items-center justify-center"
                  >
                    {showImg ? (
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        loading="lazy"
                        onError={() => setBrokenImages((b) => ({ ...b, [item.id]: true }))}
                        className={`w-full h-full group-hover:scale-105 transition-transform duration-300 ${
                          item.isNonFood ? 'object-contain p-2.5' : 'object-cover'
                        }`}
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center text-emerald-800/40 p-4">
                        <Leaf className="w-9 h-9 mb-1" />
                        <span className="text-[10px] font-bold uppercase tracking-wider">
                          {item.category.replace('_', ' ')}
                        </span>
                      </div>
                    )}

                    {/* Top-left Store Badge */}
                    <span
                      className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md text-[10px] font-bold text-white shadow-xs"
                      style={{ backgroundColor: store.accentColor }}
                    >
                      {store.shortName}
                    </span>

                    {/* Top-right Shelf Life & Season Badge */}
                    <div className="absolute top-2.5 right-2.5 flex items-center gap-1 font-mono-num text-[10px]">
                      {item.shelfLifeDays && !item.isNonFood && (
                        <span
                          className={`px-1.5 py-0.5 rounded font-bold shadow-xs ${
                            item.shelfLifeDays <= 4 && item.storage !== 'freezer'
                              ? 'bg-rose-600 text-white'
                              : 'bg-black/75 text-white'
                          }`}
                        >
                          {item.storage === 'freezer'
                            ? `Freezer ${item.freezerDays ?? 120}d`
                            : `${item.shelfLifeDays}d fresh`}
                        </span>
                      )}
                      {isOffSeason && (
                        <span className="px-1.5 py-0.5 rounded bg-amber-500 text-black font-bold shadow-xs">
                          Off-season
                        </span>
                      )}
                    </div>

                    {/* Bottom-right Dossier Hint */}
                    <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-black/70 text-white text-[10px] font-semibold inline-flex items-center gap-1 opacity-90 group-hover:opacity-100">
                      <FileSearch className="w-3 h-3" /> Research Dossier
                    </span>
                  </div>

                  {/* Card Details */}
                  <div className="p-4 space-y-2">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3
                          onClick={() => onInspectItem(item)}
                          className="text-sm font-bold leading-snug text-[var(--text-primary)] cursor-pointer hover:text-emerald-700 dark:hover:text-emerald-400"
                        >
                          {item.name}
                        </h3>
                        <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                          {item.unitLabel}
                          {costPer100gProt && (
                            <span className="ml-1.5 font-mono-num text-emerald-700 dark:text-emerald-400 font-semibold">
                              · ${costPer100gProt.toFixed(2)}/100g P
                            </span>
                          )}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-base font-bold font-mono-num text-[var(--text-primary)]">
                          ${item.priceAud.toFixed(2)}
                        </div>
                        <div className="text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
                          {item.priceBasis === 'live' ? 'Live AUD' : 'Est AUD'}
                        </div>
                      </div>
                    </div>

                    {item.research?.farmOrBrandOrigin && (
                      <div className="text-[11px] font-medium text-emerald-800 dark:text-emerald-300 truncate">
                        Origin: {item.research.farmOrBrandOrigin}
                      </div>
                    )}

                    <div className="flex flex-wrap gap-1">
                      {item.isFish && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-sky-500/15 text-sky-700 dark:text-sky-300">
                          <Fish className="w-2.5 h-2.5" /> Dinner Only
                        </span>
                      )}
                      {item.category === 'non_toxic_home' && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-teal-500/15 text-teal-700 dark:text-teal-300">
                          <Home className="w-2.5 h-2.5" /> Non-Toxic
                        </span>
                      )}
                      {item.shopifyVariantId && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-600 text-white">
                          ⚡ 1-Click Cart
                        </span>
                      )}
                      {item.ceresSlug && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-900 dark:text-amber-300">
                          ⚡ CERES Auto-Fill
                        </span>
                      )}
                      {item.certBadges.slice(0, 3).map((b) => (
                        <span
                          key={b}
                          className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${
                            b.includes('AVOID') || b.includes('Warning') || b.includes('Caution')
                              ? 'bg-red-500/15 text-red-700 dark:text-red-300 font-semibold'
                              : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                          }`}
                        >
                          {b}
                        </span>
                      ))}
                    </div>

                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed line-clamp-2">
                      {item.research?.whyOrganicOrPurityRisk ?? item.sourcingNote}
                    </p>
                    {item.bulkDiscount && (
                      <div className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                        ★ Bulk deal: {item.bulkDiscount.label}
                      </div>
                    )}
                  </div>
                </div>

                {/* Controls Footer */}
                <div className="px-4 py-3 border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 flex items-center justify-between gap-2">
                  <a
                    href={item.productUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[11px] text-[var(--text-secondary)] hover:text-emerald-700 dark:hover:text-emerald-400 inline-flex items-center gap-1"
                  >
                    Store Page <ExternalLink className="w-3 h-3" />
                  </a>

                  {inCart ? (
                    <div className="flex items-center gap-2">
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
                        title="Order frequency (cadence)"
                        className="text-[11px] font-mono-num px-2 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
                      >
                        <option value={1}>Every 1 wk</option>
                        <option value={2}>Every 2 wks</option>
                        <option value={3}>Every 3 wks</option>
                        <option value={4}>Every 4 wks</option>
                        <option value={6}>Every 6 wks</option>
                        <option value={8}>Every 8 wks</option>
                        <option value={9}>Every 9 wks</option>
                        <option value={12}>Every 12 wks</option>
                        <option value={26}>Every 6 mo</option>
                        <option value={52}>Annual (52w)</option>
                      </select>

                      <div className="inline-flex items-center rounded-lg border border-emerald-600/50 bg-emerald-600/10">
                        <button
                          onClick={() =>
                            onUpdateLine(
                              item.id,
                              Math.max(
                                0,
                                Number(
                                  (
                                    line.qtyPerOrder -
                                    (line.qtyPerOrder <= 2 && line.qtyPerOrder % 1 !== 0 ? 0.5 : 1)
                                  ).toFixed(2)
                                )
                              ),
                              line.cadenceWeeks,
                              line.mealSlot
                            )
                          }
                          className="p-1.5 hover:bg-emerald-600/20 rounded-l-lg cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-2 text-xs font-bold font-mono-num min-w-[28px] text-center">
                          {line.qtyPerOrder}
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
                          className="p-1.5 hover:bg-emerald-600/20 rounded-r-lg cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={() =>
                        onUpdateLine(item.id, 1, item.defaultCadenceWeeks, item.mealSlot)
                      }
                      className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-[var(--bg-subtle)] hover:bg-[var(--accent-forest)] hover:text-white dark:hover:text-emerald-950 transition inline-flex items-center gap-1 cursor-pointer"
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

      {/* RIGHT: STICKY UNIFIED ONE-PLACE BASKET */}
      <aside className="xl:col-span-4 xl:sticky xl:top-4 space-y-4">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-md space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-semibold">Unified One-Place Basket</h2>
              <p className="text-xs text-[var(--text-secondary)]">
                {profile.peopleCount} {profile.peopleCount === 1 ? 'person' : 'people'} ·{' '}
                {profile.suburb} {profile.postcode}
              </p>
            </div>
            <span
              className={`px-2.5 py-1 rounded-full text-xs font-bold font-mono-num ${
                analysis.nrvMetCount === analysis.nrvTotalCount && analysis.ulBreachCount === 0
                  ? 'bg-emerald-600/15 text-emerald-700 dark:text-emerald-300'
                  : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
              }`}
            >
              NRV {analysis.nrvMetCount}/{analysis.nrvTotalCount}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-xl bg-[var(--bg-subtle)] p-3">
              <div className="text-[11px] text-[var(--text-secondary)]">Amortized / Week</div>
              <div className="text-xl font-bold font-mono-num text-[var(--text-primary)]">
                ${analysis.weeklyAmortizedTotalAud.toFixed(2)}
              </div>
              <div className="text-[10px] text-[var(--text-secondary)] font-mono-num">
                Food ${(analysis.weeklyAmortizedFoodAud + analysis.weeklyAmortizedDeliveryAud).toFixed(0)} · Home ${analysis.weeklyAmortizedNonFoodAud.toFixed(0)}
              </div>
            </div>
            <div className="rounded-xl bg-[var(--bg-subtle)] p-3">
              <div className="text-[11px] text-[var(--text-secondary)]">Cost / Meal · Protein</div>
              <div className="text-xl font-bold font-mono-num text-[var(--text-primary)]">
                ${analysis.costPerMealAud.toFixed(2)}
              </div>
              <div className="text-[10px] text-emerald-700 dark:text-emerald-400 font-mono-num">
                ${analysis.costPer100gProteinAud.toFixed(2)} / 100g prot
              </div>
            </div>
            <div className="rounded-xl bg-[var(--bg-subtle)] p-3">
              <div className="text-[11px] text-[var(--text-secondary)]">Daily / Person</div>
              <div className="text-sm font-bold font-mono-num">
                {Math.round(analysis.perPersonDaily.kcal)} kcal ·{' '}
                {analysis.perPersonDaily.protein.toFixed(0)}g P
              </div>
              <div className="text-[10px] text-[var(--text-secondary)] font-mono-num">
                Fiber {analysis.perPersonDaily.fiber.toFixed(1)}g · Ca {Math.round(analysis.perPersonDaily.calcium)}mg
              </div>
            </div>
            <div className="rounded-xl bg-[var(--bg-subtle)] p-3">
              <div className="text-[11px] text-[var(--text-secondary)]">Purity · Season</div>
              <div className="text-sm font-bold font-mono-num flex items-center gap-1">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                {analysis.purityScore}% · {analysis.seasonalAlignmentPct}%
              </div>
              <div className="text-[10px] text-[var(--text-secondary)]">
                {analysis.ulBreachCount === 0 ? '0 UL Breaches' : `${analysis.ulBreachCount} UL Breach!`}
              </div>
            </div>
          </div>

          {analysis.safetyAlerts.length > 0 && (
            <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 space-y-1.5">
              <div className="text-xs font-bold text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" />
                {analysis.safetyAlerts.length} Guardrail Alert(s)
              </div>
              {analysis.safetyAlerts.slice(0, 2).map((a) => (
                <p key={a.id} className="text-[11px] text-amber-900/90 dark:text-amber-200/90">
                  • {a.title}
                </p>
              ))}
            </div>
          )}

          <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
            {analysis.storeSummaries.map((s) => {
              const meta = STORES[s.storeId];
              const freeThresh = meta.freeDeliveryOverAud;
              const pctFree =
                freeThresh && freeThresh > 0
                  ? Math.min(100, (s.thisWeekFoodAud / freeThresh) * 100)
                  : 100;

              return (
                <div
                  key={s.storeId}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: meta.accentColor }}
                      />
                      <span className="text-xs font-bold">{meta.shortName}</span>
                    </div>
                    <span className="text-xs font-mono-num font-semibold">
                      ${s.weeklyAmortizedFoodAud.toFixed(2)}/wk
                    </span>
                  </div>

                  {freeThresh && freeThresh > 0 && s.thisWeekFoodAud > 0 && (
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] text-[var(--text-secondary)]">
                        <span className="inline-flex items-center gap-1">
                          <Truck className="w-3 h-3" />
                          {s.amountToFreeDelivery === 0
                            ? 'FREE delivery unlocked!'
                            : `Add $${s.amountToFreeDelivery?.toFixed(2)} for FREE delivery`}
                        </span>
                        <span className="font-mono-num">
                          ${s.thisWeekFoodAud.toFixed(0)}/${freeThresh}
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            pctFree >= 100 ? 'bg-emerald-600' : 'bg-amber-500'
                          }`}
                          style={{ width: `${pctFree}%` }}
                        />
                      </div>
                    </div>
                  )}

                  <div className="space-y-1">
                    {s.lines.map(({ line, item, scaledQtyPerOrder, weeklyAmortizedAud }) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-2 text-[11px] py-0.5"
                      >
                        <span className="truncate text-[var(--text-primary)] flex-1">
                          <span className="font-mono-num font-semibold text-emerald-700 dark:text-emerald-400">
                            {scaledQtyPerOrder}×
                          </span>{' '}
                          {item.name}
                          {line.cadenceWeeks > 1 && (
                            <span className="text-[10px] text-[var(--text-secondary)] ml-1">
                              (/{line.cadenceWeeks}w)
                            </span>
                          )}
                        </span>
                        <span className="font-mono-num text-[var(--text-secondary)] shrink-0">
                          ${weeklyAmortizedAud.toFixed(2)}
                        </span>
                        <button
                          onClick={() => onUpdateLine(item.id, 0)}
                          className="text-[var(--text-secondary)] hover:text-red-600 cursor-pointer"
                          title="Remove from basket"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2">
            <button
              onClick={onGoToNutrition}
              className="py-2.5 px-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-xs font-semibold hover:border-emerald-600 transition flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              Inspect 30+ NRVs
            </button>
            <button
              onClick={onGoToCheckout}
              className="py-2.5 px-3 rounded-xl bg-[var(--accent-forest)] text-white dark:text-emerald-950 text-xs font-bold hover:opacity-90 transition flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Truck className="w-3.5 h-3.5" />
              Dispatch Carts →
            </button>
          </div>
        </div>
      </aside>

      {/* CUSTOM ITEM MODAL */}
      {showCustomModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateCustom}
            className="w-full max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold">Add Custom Product</h3>
              <button
                type="button"
                onClick={() => setShowCustomModal(false)}
                className="text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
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
                  placeholder="e.g., Organic Grass-Fed Beef Liver 250g"
                  className="w-full px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Store</label>
                  <select
                    value={customStore}
                    onChange={(e) => setCustomStore(e.target.value as StoreId)}
                    className="w-full px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]"
                  >
                    {STORE_LIST.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.shortName}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Category</label>
                  <select
                    value={customCat}
                    onChange={(e) => setCustomCat(e.target.value as FoodCategory)}
                    className="w-full px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]"
                  >
                    {CATEGORIES.filter((c) => c.id !== 'all').map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs font-medium mb-1">Price (AUD)</label>
                  <input
                    type="number"
                    step="0.05"
                    value={customPrice}
                    onChange={(e) => setCustomPrice(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] font-mono-num"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Unit Label</label>
                  <input
                    value={customUnit}
                    onChange={(e) => setCustomUnit(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Edible g</label>
                  <input
                    type="number"
                    value={customGrams}
                    onChange={(e) => setCustomGrams(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] font-mono-num"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Product Photo URL (Optional)</label>
                <input
                  value={customImageUrl}
                  onChange={(e) => setCustomImageUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Store Product URL</label>
                <input
                  value={customUrl}
                  onChange={(e) => setCustomUrl(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCustomModal(false)}
                className="px-4 py-2 text-xs rounded-xl border border-[var(--border-subtle)] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-bold rounded-xl bg-[var(--accent-forest)] text-white dark:text-emerald-950 cursor-pointer"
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
