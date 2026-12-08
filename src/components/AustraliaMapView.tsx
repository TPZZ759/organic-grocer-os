import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  MapPin,
  ExternalLink,
  CheckCircle2,
  Globe2,
  Truck,
  HeartHandshake,
  Filter,
  Compass,
} from 'lucide-react';
import type {
  AustraliaDistributor,
  AuState,
  DistributorCategory,
  HouseholdProfile,
} from '../types';
import {
  AU_LOCATIONS,
  AUSTRALIA_DISTRIBUTORS,
  haversineKm,
  STATE_COLORS,
} from '../data/australiaDistributors';

interface AustraliaMapViewProps {
  profile: HouseholdProfile;
  onSelectLocation: (loc: { suburb: string; postcode: string; lat: number; lng: number }) => void;
  onJumpToStoreInShop: (storeId: string) => void;
}

const STATES: (AuState | 'ALL')[] = ['ALL', 'VIC', 'NSW', 'ACT', 'QLD', 'WA', 'SA', 'TAS', 'NT', 'NATIONAL'];
const CATS: { id: DistributorCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'All Categories' },
  { id: 'produce', label: 'Organic Produce' },
  { id: 'meat', label: 'Grass-Fed Meat' },
  { id: 'seafood', label: 'Wild Seafood' },
  { id: 'dairy_eggs', label: 'Eggs & Dairy' },
  { id: 'pantry', label: 'Organic Pantry' },
  { id: 'non_toxic_home', label: 'Non-Toxic Home' },
];

export const AustraliaMapView: React.FC<AustraliaMapViewProps> = ({
  profile,
  onSelectLocation,
  onJumpToStoreInShop,
}) => {
  const mapRef = useRef<HTMLDivElement | null>(null);
  const leafletMapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  const [stateFilter, setStateFilter] = useState<AuState | 'ALL'>('ALL');
  const [catFilter, setCatFilter] = useState<DistributorCategory | 'all'>('all');
  const [nfpOnly, setNfpOnly] = useState(false);
  const [withinReachOnly, setWithinReachOnly] = useState(false);
  const [showNationalCircles, setShowNationalCircles] = useState(false);
  const [selectedDistId, setSelectedDistId] = useState<string | null>('ceres-fair-food');
  const [mapZoomMode, setMapZoomMode] = useState<'local' | 'australia'>('local');

  // Enrich every distributor with live Haversine distance from user's chosen lat/lng
  const enriched = useMemo(() => {
    return AUSTRALIA_DISTRIBUTORS.map((d) => {
      const distKm = haversineKm(profile.userLat, profile.userLng, d.hqLat, d.hqLng);
      const inCircle = d.state === 'NATIONAL' || distKm <= d.deliveryRadiusKm;
      return { dist: d, distKm, inCircle };
    }).sort((a, b) => {
      // Prioritize local in-circle first, then national, then nearest
      if (a.inCircle !== b.inCircle) return a.inCircle ? -1 : 1;
      if ((a.dist.state === 'NATIONAL') !== (b.dist.state === 'NATIONAL')) {
        return a.dist.state === 'NATIONAL' ? 1 : -1;
      }
      return a.distKm - b.distKm;
    });
  }, [profile.userLat, profile.userLng]);

  const filtered = useMemo(() => {
    return enriched.filter(({ dist, inCircle }) => {
      if (stateFilter !== 'ALL' && dist.state !== stateFilter) return false;
      if (catFilter !== 'all' && !dist.categories.includes(catFilter)) return false;
      if (nfpOnly && !dist.isNotForProfit) return false;
      if (withinReachOnly && !inCircle) return false;
      return true;
    });
  }, [enriched, stateFilter, catFilter, nfpOnly, withinReachOnly]);

  const localReachCount = useMemo(
    () => enriched.filter((e) => e.inCircle && e.dist.state !== 'NATIONAL').length,
    [enriched]
  );
  const nationalReachCount = useMemo(
    () => enriched.filter((e) => e.dist.state === 'NATIONAL').length,
    [enriched]
  );

  // Initialize Leaflet map once
  useEffect(() => {
    if (!mapRef.current || leafletMapRef.current) return;
    const map = L.map(mapRef.current, {
      center: [profile.userLat, profile.userLng],
      zoom: 9,
      scrollWheelZoom: true,
    });
    L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',
      {
        attribution: 'Tiles &copy; Esri &mdash; OpenStreetMap contributors',
        maxZoom: 18,
      }
    ).addTo(map);
    layerGroupRef.current = L.layerGroup().addTo(map);
    leafletMapRef.current = map;

    return () => {
      map.remove();
      leafletMapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  // Pan/zoom map when user changes location or toggles Australia overview
  useEffect(() => {
    const map = leafletMapRef.current;
    if (!map) return;
    if (mapZoomMode === 'australia') {
      map.setView([-26.5, 134.5], 4, { animate: true });
    } else {
      const matchedPreset = AU_LOCATIONS.find(
        (l) => l.suburb === profile.suburb && l.postcode === profile.postcode
      );
      map.setView([profile.userLat, profile.userLng], matchedPreset?.zoom ?? 9, { animate: true });
    }
  }, [profile.userLat, profile.userLng, profile.suburb, profile.postcode, mapZoomMode]);

  // Re-render Delivery Circles + HQ Markers + User Pin
  useEffect(() => {
    const group = layerGroupRef.current;
    if (!group) return;
    group.clearLayers();

    // User location pin
    const userIcon = L.divIcon({
      className: '',
      html: `<div style="width:16px;height:16px;border-radius:999px;background:#10b981;border:3px solid #ffffff;box-shadow:0 0 0 4px rgba(16,185,129,0.35);"></div>`,
      iconSize: [16, 16],
      iconAnchor: [8, 8],
    });
    L.marker([profile.userLat, profile.userLng], { icon: userIcon })
      .bindPopup(
        `<strong>Your Location</strong><br/>${profile.suburb} ${profile.postcode}<br/>${localReachCount} local circles + ${nationalReachCount} national couriers`
      )
      .addTo(group);

    filtered.forEach(({ dist, distKm, inCircle }) => {
      const isSelected = dist.id === selectedDistId;
      const color = STATE_COLORS[dist.state];

      // Draw delivery radius circle (skip giant 2200km national circles unless explicitly toggled)
      if (dist.state !== 'NATIONAL' || showNationalCircles) {
        const circle = L.circle([dist.hqLat, dist.hqLng], {
          radius: dist.deliveryRadiusKm * 1000,
          color,
          weight: isSelected ? 3 : 1.5,
          opacity: isSelected ? 0.95 : inCircle ? 0.65 : 0.35,
          fillColor: color,
          fillOpacity: isSelected ? 0.22 : inCircle ? 0.1 : 0.04,
          dashArray: dist.state === 'NATIONAL' ? '6 6' : undefined,
        });
        circle.on('click', () => setSelectedDistId(dist.id));
        circle.bindTooltip(
          `<strong>${dist.name}</strong> (${dist.hqCity}, ${dist.state}) — ${dist.deliveryRadiusKm} km circle`,
          { sticky: true }
        );
        circle.addTo(group);
      }

      // HQ Dot Marker
      const dot = L.circleMarker([dist.hqLat, dist.hqLng], {
        radius: isSelected ? 8 : 5.5,
        color: '#ffffff',
        weight: 2,
        fillColor: color,
        fillOpacity: 1,
      });
      dot.on('click', () => setSelectedDistId(dist.id));
      dot.bindPopup(
        `<div style="min-width:190px;font-family:Inter,sans-serif;font-size:12px;">
          <strong>${dist.name}</strong> ${dist.isNotForProfit ? '<span style="color:#047857;font-weight:700;">(NFP)</span>' : ''}<br/>
          <span style="color:#475569;">${dist.hqCity}, ${dist.state} · ${dist.deliveryRadiusKm} km radius</span><br/>
          <span>${Math.round(distKm)} km from you · ${inCircle ? '✅ Delivers here' : 'Outside circle'}</span><br/>
          <a href="${dist.url}" target="_blank" style="color:#047857;font-weight:600;">Visit Store →</a>
        </div>`
      );
      dot.addTo(group);
    });
  }, [
    filtered,
    selectedDistId,
    showNationalCircles,
    profile.userLat,
    profile.userLng,
    profile.suburb,
    profile.postcode,
    localReachCount,
    nationalReachCount,
  ]);

  const selectedEntry = useMemo(
    () => enriched.find((e) => e.dist.id === selectedDistId) ?? filtered[0] ?? null,
    [enriched, filtered, selectedDistId]
  );

  const handleSelectDist = (dist: AustraliaDistributor) => {
    setSelectedDistId(dist.id);
    const map = leafletMapRef.current;
    if (map && dist.state !== 'NATIONAL') {
      map.flyTo([dist.hqLat, dist.hqLng], dist.deliveryRadiusKm > 180 ? 7 : 9, { duration: 0.6 });
    }
  };

  return (
    <div className="space-y-5">
      {/* Header + Location & Zoom Bar */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold flex items-center gap-2">
              <Globe2 className="w-5 h-5 text-[var(--accent-forest)]" />
              Find Certified Organic Stores Near You ({AUSTRALIA_DISTRIBUTORS.length} Verified
              Australian Stores)
            </h1>
            <p className="text-sm text-[var(--text-secondary)] mt-1">
              Choose your city or state anywhere in Australia to see every verified certified
              organic farmgate, butcher, grocer, and nationwide delivery option reaching your door.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={
                AU_LOCATIONS.find(
                  (l) => l.suburb === profile.suburb && l.postcode === profile.postcode
                )?.id ?? 'lyndhurst'
              }
              onChange={(e) => {
                const loc = AU_LOCATIONS.find((l) => l.id === e.target.value);
                if (loc) {
                  onSelectLocation({
                    suburb: loc.suburb,
                    postcode: loc.postcode,
                    lat: loc.lat,
                    lng: loc.lng,
                  });
                  setMapZoomMode('local');
                }
              }}
              className="px-3 py-2 rounded-xl border border-emerald-600/40 bg-[var(--bg-canvas)] text-xs font-bold cursor-pointer"
            >
              {AU_LOCATIONS.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  📍 {loc.label}
                </option>
              ))}
            </select>

            <button
              onClick={() => setMapZoomMode((m) => (m === 'local' ? 'australia' : 'local'))}
              className="px-3 py-2 rounded-xl bg-[var(--accent-forest)] text-white dark:text-emerald-950 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Compass className="w-3.5 h-3.5" />
              {mapZoomMode === 'local' ? 'Zoom Out: All Australia' : `Zoom To ${profile.suburb}`}
            </button>
          </div>
        </div>

        {/* Reach Summary Strip + Filter Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-subtle)]">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="px-2.5 py-1 rounded-full bg-emerald-600/15 text-emerald-800 dark:text-emerald-300 font-bold font-mono-num">
              ✅ {localReachCount} Local Delivery Circles Reach {profile.suburb} {profile.postcode}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-slate-500/15 text-[var(--text-primary)] font-semibold font-mono-num">
              + {nationalReachCount} National Couriers (AU-Wide)
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--bg-subtle)] cursor-pointer">
              <input
                type="checkbox"
                checked={withinReachOnly}
                onChange={(e) => setWithinReachOnly(e.target.checked)}
                className="accent-emerald-600"
              />
              Reaches {profile.suburb} Only
            </label>
            <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--bg-subtle)] cursor-pointer">
              <input
                type="checkbox"
                checked={nfpOnly}
                onChange={(e) => setNfpOnly(e.target.checked)}
                className="accent-emerald-600"
              />
              Not-for-Profit Only
            </label>
            <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--bg-subtle)] cursor-pointer">
              <input
                type="checkbox"
                checked={showNationalCircles}
                onChange={(e) => setShowNationalCircles(e.target.checked)}
                className="accent-emerald-600"
              />
              Draw National Rings
            </label>
          </div>
        </div>

        {/* State & Category Filters */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1">
            {STATES.map((st) => (
              <button
                key={st}
                onClick={() => {
                  setStateFilter(st);
                  if (st !== 'ALL' && st !== 'NATIONAL') {
                    const match = AU_LOCATIONS.find((l) => l.state === st);
                    if (match && leafletMapRef.current) {
                      leafletMapRef.current.flyTo([match.lat, match.lng], st === 'WA' || st === 'QLD' || st === 'NT' ? 5 : 7, { duration: 0.6 });
                    }
                  }
                }}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                  stateFilter === st
                    ? 'bg-[var(--accent-forest)] text-white dark:text-emerald-950'
                    : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="inline-flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
            <select
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value as DistributorCategory | 'all')}
              className="px-2.5 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs"
            >
              {CATS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Interactive Map + Selected Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Leaflet Map Container */}
        <div className="xl:col-span-7 space-y-3">
          <div
            ref={mapRef}
            className="w-full h-[540px] rounded-2xl border border-[var(--border-subtle)] overflow-hidden z-10"
          />

          {/* Selected Distributor Deep Card */}
          {selectedEntry && (
            <div className="rounded-2xl border border-emerald-600/40 bg-[var(--bg-surface)] p-5 shadow-sm space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className="px-2 py-0.5 rounded text-[10px] font-bold text-white"
                      style={{ backgroundColor: STATE_COLORS[selectedEntry.dist.state] }}
                    >
                      {selectedEntry.dist.state}
                    </span>
                    {selectedEntry.dist.isNotForProfit && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-600/15 text-emerald-700 dark:text-emerald-300">
                        <HeartHandshake className="w-3 h-3" /> Not-for-Profit
                      </span>
                    )}
                    <span className="text-xs font-mono-num text-[var(--text-secondary)]">
                      {selectedEntry.dist.hqCity} ·{' '}
                      {selectedEntry.dist.state === 'NATIONAL'
                        ? 'Australia-Wide Courier'
                        : `${selectedEntry.dist.deliveryRadiusKm} km circle (${Math.round(
                            selectedEntry.distKm
                          )} km from ${profile.suburb})`}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-bold mt-1">{selectedEntry.dist.name}</h3>
                </div>

                <div className="flex items-center gap-2">
                  {selectedEntry.dist.linkedStoreId && (
                    <button
                      onClick={() => onJumpToStoreInShop(selectedEntry.dist.linkedStoreId!)}
                      className="px-3 py-1.5 rounded-xl bg-emerald-600/15 text-emerald-800 dark:text-emerald-300 text-xs font-bold hover:bg-emerald-600/25 cursor-pointer"
                    >
                      Shop Live Catalog →
                    </button>
                  )}
                  <a
                    href={selectedEntry.dist.url}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1.5 rounded-xl bg-[var(--accent-forest)] text-white dark:text-emerald-950 text-xs font-bold inline-flex items-center gap-1"
                  >
                    Website <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                {selectedEntry.dist.highlights}
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                <div className="rounded-xl bg-[var(--bg-subtle)] p-2.5">
                  <div className="text-[10px] text-[var(--text-secondary)]">Delivery Days</div>
                  <div className="font-semibold mt-0.5">{selectedEntry.dist.deliveryDays}</div>
                </div>
                <div className="rounded-xl bg-[var(--bg-subtle)] p-2.5">
                  <div className="text-[10px] text-[var(--text-secondary)]">Order Cutoff</div>
                  <div className="font-semibold mt-0.5">{selectedEntry.dist.cutoff}</div>
                </div>
                <div className="rounded-xl bg-[var(--bg-subtle)] p-2.5">
                  <div className="text-[10px] text-[var(--text-secondary)]">Min / Fee</div>
                  <div className="font-mono-num font-semibold mt-0.5">
                    {selectedEntry.dist.minOrderAud !== null
                      ? `$${selectedEntry.dist.minOrderAud} min`
                      : 'No min'}{' '}
                    ·{' '}
                    {selectedEntry.dist.deliveryFeeAud !== null
                      ? `$${selectedEntry.dist.deliveryFeeAud}`
                      : 'Calc'}
                  </div>
                </div>
                <div className="rounded-xl bg-[var(--bg-subtle)] p-2.5">
                  <div className="text-[10px] text-[var(--text-secondary)]">Free Delivery</div>
                  <div className="font-mono-num font-semibold mt-0.5 text-emerald-700 dark:text-emerald-400">
                    {selectedEntry.dist.freeDeliveryOverAud !== null
                      ? selectedEntry.dist.freeDeliveryOverAud === 0
                        ? 'Included FREE'
                        : `Free ≥ $${selectedEntry.dist.freeDeliveryOverAud}`
                      : 'Flat / Zone fee'}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5 text-[10px]">
                {selectedEntry.dist.certifications.map((c) => (
                  <span
                    key={c}
                    className="px-2 py-0.5 rounded bg-emerald-600/10 text-emerald-800 dark:text-emerald-300 font-semibold"
                  >
                    ✓ {c}
                  </span>
                ))}
                <span className="px-2 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--text-secondary)]">
                  Platform: {selectedEntry.dist.platform}
                </span>
              </div>
              <div className="text-[11px] text-[var(--text-secondary)]">
                <strong>Coverage Zones:</strong> {selectedEntry.dist.deliveryZones}
              </div>
            </div>
          )}
        </div>

        {/* Scrollable Verified National Directory List */}
        <div className="xl:col-span-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-semibold text-base flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-emerald-600" />
              Verified Distributors ({filtered.length})
            </h3>
            <span className="text-[11px] text-[var(--text-secondary)]">
              Sorted by reach from {profile.suburb}
            </span>
          </div>

          <div className="space-y-2 max-h-[700px] overflow-y-auto pr-1">
            {filtered.map(({ dist, distKm, inCircle }) => {
              const active = dist.id === selectedDistId;
              return (
                <div
                  key={dist.id}
                  onClick={() => handleSelectDist(dist)}
                  className={`rounded-xl border p-3 transition cursor-pointer space-y-1.5 ${
                    active
                      ? 'border-emerald-600 bg-emerald-600/5 ring-1 ring-emerald-600/20'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-emerald-600/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span
                        className="px-1.5 py-0.5 rounded text-[9px] font-bold text-white shrink-0"
                        style={{ backgroundColor: STATE_COLORS[dist.state] }}
                      >
                        {dist.state}
                      </span>
                      <span className="text-xs font-bold truncate">{dist.name}</span>
                      {dist.isNotForProfit && (
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-600/15 text-emerald-700 dark:text-emerald-300 shrink-0">
                          NFP
                        </span>
                      )}
                    </div>
                    <span
                      className={`text-[10px] font-mono-num font-bold shrink-0 inline-flex items-center gap-1 ${
                        inCircle ? 'text-emerald-700 dark:text-emerald-400' : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      {inCircle && <CheckCircle2 className="w-3 h-3" />}
                      {dist.state === 'NATIONAL' ? 'AU-Wide' : `${Math.round(distKm)} km`}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-[var(--text-secondary)]">
                    <span>
                      {dist.hqCity} ·{' '}
                      {dist.state === 'NATIONAL' ? 'National' : `${dist.deliveryRadiusKm}km circle`}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono-num">
                      <Truck className="w-3 h-3" />
                      {dist.freeDeliveryOverAud === 0
                        ? 'Free'
                        : dist.freeDeliveryOverAud
                        ? `Free ≥$${dist.freeDeliveryOverAud}`
                        : dist.deliveryFeeAud !== null
                        ? `$${dist.deliveryFeeAud}`
                        : 'Calc'}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {dist.categories.map((c) => (
                      <span
                        key={c}
                        className="px-1.5 py-0.5 rounded text-[9px] uppercase tracking-wider bg-[var(--bg-subtle)] text-[var(--text-secondary)]"
                      >
                        {c.replace('_', ' ')}
                      </span>
                    ))}
                    {dist.linkedStoreId && (
                      <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-600/15 text-emerald-700 dark:text-emerald-300">
                        Live Catalog Ready
                      </span>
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
