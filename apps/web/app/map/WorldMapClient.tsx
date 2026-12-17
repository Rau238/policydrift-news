'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { getCountryHref } from '../../lib/country/slug';
import Link from 'next/link';
import { MapContainer, TileLayer, GeoJSON, Popup, useMap } from 'react-leaflet';
import type { Layer } from 'leaflet';
import { SlidersHorizontal, X } from 'lucide-react';
import { CountrySidePanel } from './CountrySidePanel';
import 'leaflet/dist/leaflet.css';

type IndicatorType =
  | 'relationship_status'
  | 'sanctions_count'
  | 'security_events'
  | 'gdp'
  | 'completeness'
  | 'summit_host';

interface CountrySummary {
  code: string;
  name: string;
  flag_url?: string | null;
  region?: string | null;
  capital?: string | null;
  head_of_state?: string | null;
}

interface RelationshipRow {
  id: number;
  country_a: string;
  country_b: string;
  status: string;
  score?: number | null;
}

const RELATIONSHIP_COLORS: Record<string, string> = {
  allied: '#16a34a',
  friendly: '#14b8a6',
  neutral: '#9ca3af',
  tense: '#f59e0b',
  hostile: '#f97316',
  at_war: '#dc2626',
};

const NO_DATA_COLOR = '#e5e7eb';
const CLIENT_CACHE_TTL_MS = 5 * 60 * 1000;
const clientIndicatorCache = new Map<string, { timestamp: number; values: Record<string, any> }>();

function getCompletenessColor(score: number | undefined): string {
  if (score === undefined || score === null || Number.isNaN(score)) return NO_DATA_COLOR;
  if (score >= 100) return '#16a34a';
  if (score >= 80) return '#84cc16';
  if (score >= 40) return '#f59e0b';
  return '#dc2626';
}

function getSummitHostColor(count: number | undefined): string {
  if (!count || count <= 0) return NO_DATA_COLOR;
  if (count === 1) return '#93c5fd';
  return '#1d4ed8';
}

function getGradientColor(value: number, max: number, palette: 'red' | 'orange' | 'blue'): string {
  if (!value || max <= 0) return NO_DATA_COLOR;
  const ratio = Math.min(1, Math.max(0, value / max));
  if (palette === 'red') {
    const shades = ['#fee2e2', '#fca5a5', '#f87171', '#ef4444', '#b91c1c'];
    return shades[Math.min(4, Math.floor(ratio * 5))];
  }
  if (palette === 'orange') {
    const shades = ['#ffedd5', '#fdba74', '#fb923c', '#f97316', '#c2410c'];
    return shades[Math.min(4, Math.floor(ratio * 5))];
  }
  const shades = ['#dbeafe', '#93c5fd', '#60a5fa', '#2563eb', '#1e40af'];
  return shades[Math.min(4, Math.floor(ratio * 5))];
}

function getIso3FromFeature(feature: any): string {
  const props = feature?.properties || {};
  return String(
    feature?.id || props.ISO_A3 || props.iso_a3 || props.ADM0_A3 || ''
  ).toUpperCase();
}

function CustomZoomControls() {
  const map = useMap();
  return (
    <div className="absolute bottom-5 right-5 z-[1000] flex flex-col overflow-hidden rounded-xl border border-white/60 bg-white/85 shadow-lg backdrop-blur-md">
      <button
        type="button"
        onClick={() => map.zoomIn()}
        aria-label="Zoom in"
        className="flex h-10 w-10 items-center justify-center border-b border-slate-200/70 text-lg font-bold text-slate-700 transition hover:bg-slate-900 hover:text-white"
      >
        +
      </button>
      <button
        type="button"
        onClick={() => map.zoomOut()}
        aria-label="Zoom out"
        className="flex h-10 w-10 items-center justify-center text-lg font-bold text-slate-700 transition hover:bg-slate-900 hover:text-white"
      >
        −
      </button>
    </div>
  );
}

export default function WorldMapClient() {
  const [geojson, setGeojson] = useState<any>(null);
  const [geoError, setGeoError] = useState<string | null>(null);
  const [countries, setCountries] = useState<Record<string, CountrySummary>>({});
  const [countryList, setCountryList] = useState<CountrySummary[]>([]);

  const [indicator, setIndicator] = useState<IndicatorType>('gdp');
  const [mobileControlsOpen, setMobileControlsOpen] = useState(false);
  const [selectedRelCountry, setSelectedRelCountry] = useState<string>('USA');
  const [indicatorValues, setIndicatorValues] = useState<Record<string, number>>({});
  const [relStatuses, setRelStatuses] = useState<Record<string, string>>({});

  const [activeCode, setActiveCode] = useState<string | null>(null);
  const [activeProfile, setActiveProfile] = useState<any>(null);
  const [activeRels, setActiveRels] = useState<RelationshipRow[]>([]);
  const [popupPos, setPopupPos] = useState<[number, number] | null>(null);

  const [indicatorLoading, setIndicatorLoading] = useState<boolean>(false);
  const [indicatorError, setIndicatorError] = useState<string | null>(null);
  const [profileLoading, setProfileLoading] = useState<boolean>(false);
  const [isOffline, setIsOffline] = useState<boolean>(false);
  const [countrySearch, setCountrySearch] = useState<string>('');

  useEffect(() => {
    setIsOffline(typeof navigator !== 'undefined' ? !navigator.onLine : false);
    const onOnline = () => setIsOffline(false);
    const onOffline = () => setIsOffline(true);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const loadGeojson = useCallback(() => {
    setGeoError(null);
    fetch('/data/countries.geojson')
      .then((r) => {
        if (!r.ok) throw new Error(`Failed to load countries.geojson (${r.status})`);
        return r.json();
      })
      .then((data) => {
        setGeojson(data);
      })
      .catch((err) => {
        setGeoError(err?.message || 'Could not load map data');
      });
  }, []);

  // Sync indicator from URL query param on mount
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const param = new URLSearchParams(window.location.search).get('indicator') as IndicatorType | null;
    if (param && ['gdp', 'sanctions', 'security', 'relationship'].includes(param)) {
      setIndicator(param);
    }
  }, []);

  function handleIndicatorChange(next: IndicatorType) {
    setIndicator(next);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('indicator', next);
      window.history.replaceState({}, '', url.toString());
    }
  }

  // Load GeoJSON and base country list
  useEffect(() => {
    let mounted = true;
    loadGeojson();

    fetch('/api/countries')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!mounted || !data) return;
        const list = Array.isArray(data.items)
          ? data.items
          : Array.isArray(data.countries)
            ? data.countries
            : Array.isArray(data)
              ? data
              : [];
        const map: Record<string, CountrySummary> = {};
        const arr: CountrySummary[] = [];
        for (const c of list) {
          const code = String(c.iso_alpha3 || c.code || '').toUpperCase();
          if (code.length !== 3) continue;
          const item: CountrySummary = {
            code,
            name: String(c.name_en || c.name || code),
            flag_url: c.flag_url || null,
            region: c.region || null,
            capital: c.capital || null,
            head_of_state: c.head_of_state || null,
          };
          map[code] = item;
          arr.push(item);
        }
        arr.sort((a, b) => a.name.localeCompare(b.name));
        setCountries(map);
        setCountryList(arr);
      })
      .catch(() => { });

    return () => {
      mounted = false;
    };
  }, []);

  // Debounced (300ms) + requestIdleCallback indicator fetch with 5-min client cache
  useEffect(() => {
    let idleHandle: number | null = null;
    const timer = setTimeout(() => {
      const runFetch = () => {
        const countryParam = indicator === 'relationship_status' ? selectedRelCountry : '';
        const cacheKey = `${indicator}:${countryParam}`;
        const cached = clientIndicatorCache.get(cacheKey);
        if (cached && Date.now() - cached.timestamp < CLIENT_CACHE_TTL_MS) {
          setIndicatorError(null);
          if (indicator === 'relationship_status') {
            setRelStatuses(cached.values as Record<string, string>);
          } else {
            setIndicatorValues(cached.values as Record<string, number>);
          }
          return;
        }

        if (indicator === 'relationship_status' && !selectedRelCountry) {
          setRelStatuses({});
          return;
        }

        const qs = new URLSearchParams({ type: indicator });
        if (countryParam) qs.set('country', countryParam);

        setIndicatorLoading(true);
        setIndicatorError(null);
        fetch(`/api/map/indicators?${qs.toString()}`)
          .then((r) => {
            if (!r.ok) throw new Error(`Indicator API error (${r.status})`);
            return r.json();
          })
          .then((data) => {
            const vals = data?.values || {};
            clientIndicatorCache.set(cacheKey, { timestamp: Date.now(), values: vals });
            if (indicator === 'relationship_status') {
              setRelStatuses(vals);
            } else {
              setIndicatorValues(vals);
            }
          })
          .catch(() => {
            // Keep previous coloring on error
            setIndicatorError('Failed to load indicator data. Showing previous values.');
          })
          .finally(() => {
            setIndicatorLoading(false);
          });
      };

      if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
        idleHandle = (window as any).requestIdleCallback(runFetch, { timeout: 500 });
      } else {
        runFetch();
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      if (idleHandle !== null && typeof window !== 'undefined' && 'cancelIdleCallback' in window) {
        (window as any).cancelIdleCallback(idleHandle);
      }
    };
  }, [indicator, selectedRelCountry]);

  const maxIndicatorValue = useMemo(() => {
    const vals = Object.values(indicatorValues);
    return vals.length > 0 ? Math.max(...vals) : 0;
  }, [indicatorValues]);

  function getCountryColor(code: string): string {
    if (indicator === 'relationship_status') {
      if (code === selectedRelCountry) return '#1d4ed8';
      const st = relStatuses[code];
      return st ? RELATIONSHIP_COLORS[st] || NO_DATA_COLOR : NO_DATA_COLOR;
    }
    const val = indicatorValues[code];
    if (indicator === 'completeness') return getCompletenessColor(val);
    if (indicator === 'summit_host') return getSummitHostColor(val);
    if (indicator === 'sanctions_count') return getGradientColor(val || 0, maxIndicatorValue, 'red');
    if (indicator === 'security_events') return getGradientColor(val || 0, maxIndicatorValue, 'orange');
    return getGradientColor(val || 0, maxIndicatorValue, 'blue');
  }

  function formatIndicatorValue(code: string): string | null {
    if (indicator === 'relationship_status') {
      if (code === selectedRelCountry) return 'Reference country';
      const st = relStatuses[code];
      return st ? st.replace('_', ' ') : null;
    }
    const val = indicatorValues[code];
    if (val === undefined || val === null) return null;
    if (indicator === 'gdp') {
      if (val >= 1e12) return `$${(val / 1e12).toFixed(2)}T`;
      if (val >= 1e9) return `$${(val / 1e9).toFixed(1)}B`;
      return `$${val.toLocaleString()}`;
    }
    if (indicator === 'completeness') return `${val}%`;
    return String(val);
  }

  async function handleCountrySelect(code: string, latlng?: [number, number]) {
    setActiveCode(code);
    if (latlng) setPopupPos(latlng);
    setActiveProfile(countries[code] || { code, name: code });
    setActiveRels([]);

    try {
      const [cRes, rRes] = await Promise.all([
        fetch(`/api/countries/${encodeURIComponent(code)}`),
        fetch(`/api/relationships?country=${encodeURIComponent(code)}`),
      ]);
      if (cRes.ok) {
        const cData = await cRes.json();
        const item = cData?.country || cData?.item || cData;
        if (item) {
          setActiveProfile({
            code,
            name: item.name_en || item.name || code,
            flag_url: item.flag_url || countries[code]?.flag_url,
            capital: item.capital || item.profile?.capital || null,
            head_of_state: item.head_of_state || item.profile?.head_of_state || null,
          });
        }
      }
      if (rRes.ok) {
        const rData = await rRes.json();
        const rows: RelationshipRow[] = Array.isArray(rData?.items)
          ? rData.items
          : Array.isArray(rData)
            ? rData
            : [];
        setActiveRels(rows.slice(0, 3));
      }
    } catch {
      // ignore
    }
  }

  function onEachFeature(feature: any, layer: Layer) {
    const code = getIso3FromFeature(feature);
    const name = countries[code]?.name || feature?.properties?.ADMIN || feature?.properties?.name || code;
    const rawVal = formatIndicatorValue(code);
    layer.bindTooltip(`${name}: ${rawVal !== null ? rawVal : 'No data available'}`, {
      sticky: true,
    });
    layer.on({
      click: (e: any) => {
        const latlng: [number, number] = [e.latlng.lat, e.latlng.lng];
        handleCountrySelect(code, latlng);
      },
    });
  }

  const getLayerStyle = useCallback(
    (feature: any) => {
      const code = getIso3FromFeature(feature);
      return {
        fillColor: getCountryColor(code),
        weight: code === activeCode ? 2 : 0.8,
        color: code === activeCode ? '#0f172a' : '#64748b',
        fillOpacity: 0.78,
      };
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [indicator, selectedRelCountry, indicatorValues, relStatuses, activeCode, maxIndicatorValue]
  );

  if (geoError) {
    return (
      <div className="w-full h-[78vh] flex items-center justify-center p-6">
        <div className="max-w-md w-full text-center rounded-xl border border-slate-200 bg-white p-8 shadow-sm space-y-4">
          <h2 className="text-base font-semibold text-slate-900">Could not load map data</h2>
          <p className="text-xs text-slate-500">{geoError}</p>
          <button
            type="button"
            onClick={loadGeojson}
            className="inline-flex items-center justify-center rounded-md bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-500"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!geojson) {
    return (
      <div
        className="relative w-full h-[80vh] min-h-[540px] bg-slate-100 overflow-hidden border-y border-slate-200"
        aria-label="Loading world map"
      >
        <div className="grid grid-cols-4 grid-rows-3 gap-2 w-full h-full p-2 opacity-60">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="bg-slate-200 animate-pulse rounded" />
          ))}
        </div>
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-white/40 backdrop-blur-[1px]">
          <div className="h-7 w-7 animate-spin rounded-full border-2 border-slate-400 border-t-slate-800" />
          <span className="text-sm font-medium text-slate-600">
            Loading interactive geopolitical world map...
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative z-0 isolate w-full h-[calc(100vh-110px)] min-h-[600px] flex overflow-hidden">
      {/* Map Area */}
      <div className="relative flex-1 h-full">
        {/* Mobile Floating Action Button for Map Controls (< 640px) */}
        <button
          type="button"
          onClick={() => setMobileControlsOpen((v) => !v)}
          aria-label="Toggle map controls"
          className="sm:hidden fixed bottom-5 right-4 z-[1100] flex h-12 w-12 items-center justify-center rounded-full bg-slate-900 text-white shadow-lg hover:bg-slate-800"
        >
          {mobileControlsOpen ? <X className="h-5 w-5" /> : <SlidersHorizontal className="h-5 w-5" />}
        </button>

        {/* Top-left Indicator Controls (always visible on >= 640px, toggled via FAB on < 640px) */}
        <div
          className={`${mobileControlsOpen ? 'block' : 'hidden'
            } sm:block absolute top-4 left-4 z-[1000] bg-white/80 backdrop-blur-md border border-white/60 rounded-xl p-3.5 shadow-lg space-y-2 max-w-xs`}
        >
          <label className="block text-xs font-semibold text-slate-700">
            Map Indicator
          </label>
          <select
            value={indicator}
            onChange={(e) => handleIndicatorChange(e.target.value as IndicatorType)}
            className="w-full border border-slate-300 rounded-md px-2.5 py-1.5 text-xs bg-white"
          >
            <option value="relationship_status">Relationship status with country</option>
            <option value="sanctions_count">Sanctions count</option>
            <option value="security_events">Security events (last 30 days)</option>
            <option value="gdp">GDP (latest)</option>
            <option value="completeness">Data completeness</option>
            <option value="summit_host">Upcoming summits hosted</option>
          </select>

          {indicator === 'relationship_status' && (
            <select
              value={selectedRelCountry}
              onChange={(e) => setSelectedRelCountry(e.target.value)}
              className="w-full border border-slate-300 rounded-md px-2.5 py-1.5 text-xs bg-white"
            >
              {countryList.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.name} ({c.code})
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Bottom-left Legend */}
        <div className="absolute bottom-4 left-3 z-[1000] bg-white/95 backdrop-blur border border-slate-200 rounded-lg p-3 shadow-md text-xs space-y-1.5">
          <div className="font-semibold text-slate-700 capitalize">
            {indicator === 'relationship_status'
              ? `Relations with ${selectedRelCountry}`
              : indicator.replace('_', ' ')}
          </div>
          {indicator === 'relationship_status' ? (
            <div className="grid grid-cols-2 gap-x-3 gap-y-1">
              {Object.entries(RELATIONSHIP_COLORS).map(([label, color]) => (
                <div key={label} className="flex items-center gap-1.5">
                  <span
                    className="w-3 h-3 rounded-sm inline-block"
                    style={{ backgroundColor: color }}
                  />
                  <span className="capitalize text-slate-600">{label.replace('_', ' ')}</span>
                </div>
              ))}
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm inline-block" style={{ backgroundColor: NO_DATA_COLOR }} />
                <span className="text-slate-600">No data</span>
              </div>
            </div>
          ) : indicator === 'completeness' ? (
            <div className="grid grid-cols-2 gap-x-3 gap-y-1">
              {[
                ['0–39%', '#dc2626'],
                ['40–79%', '#f59e0b'],
                ['80–99%', '#84cc16'],
                ['100%', '#16a34a'],
              ].map(([label, color]) => (
                <div key={label} className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-sm inline-block" style={{ backgroundColor: color }} />
                  <span className="text-slate-600">{label}</span>
                </div>
              ))}
            </div>
          ) : indicator === 'summit_host' ? (
            <div className="flex items-center gap-3">
              {[
                ['0', '#e5e7eb'],
                ['1', '#93c5fd'],
                ['2+', '#1d4ed8'],
              ].map(([label, color]) => (
                <div key={label} className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-sm inline-block border border-slate-300" style={{ backgroundColor: color }} />
                  <span className="text-slate-600">{label}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-slate-500">Low</span>
              <div className="flex h-2.5 w-28 rounded overflow-hidden">
                {(indicator === 'sanctions_count'
                  ? ['#fee2e2', '#fca5a5', '#f87171', '#ef4444', '#b91c1c']
                  : indicator === 'security_events'
                    ? ['#ffedd5', '#fdba74', '#fb923c', '#f97316', '#c2410c']
                    : ['#dbeafe', '#93c5fd', '#60a5fa', '#2563eb', '#1e40af']
                ).map((c) => (
                  <span key={c} className="flex-1" style={{ backgroundColor: c }} />
                ))}
              </div>
              <span className="text-slate-500">High</span>
            </div>
          )}
        </div>

        <MapContainer
          center={[22, 10]}
          zoom={2.4}
          minZoom={2.2}
          zoomSnap={0.1}
          maxBounds={[[-85, -180], [85, 180]]}
          maxBoundsViscosity={1.0}
          worldCopyJump={false}
          style={{ backgroundColor: '#aad3df' }}
          className="w-full h-full"
          scrollWheelZoom={true}
          zoomControl={false}
          attributionControl={false}
        >
          <CustomZoomControls />
          <TileLayer
            attribution="&copy; OpenStreetMap contributors"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            noWrap={true}
          />
          <GeoJSON
            key={`${indicator}-${selectedRelCountry}-${Object.keys(indicatorValues).length}-${Object.keys(relStatuses).length}`}
            data={geojson}
            style={(feature) => {
              const code = getIso3FromFeature(feature);
              return {
                fillColor: getCountryColor(code),
                weight: code === activeCode ? 2 : 0.8,
                color: code === activeCode ? '#0f172a' : '#64748b',
                fillOpacity: 0.78,
              };
            }}
            onEachFeature={onEachFeature}
          />
          {popupPos && activeProfile && (
            <Popup position={popupPos} eventHandlers={{ remove: () => setPopupPos(null) }}>
              <div className="space-y-1.5 min-w-[180px]">
                <div className="flex items-center gap-2">
                  {activeProfile.flag_url && (
                    <img
                      src={activeProfile.flag_url}
                      alt={activeProfile.name}
                      className="w-6 h-4 object-cover rounded-sm border"
                    />
                  )}
                  <span className="font-bold text-sm text-slate-900">
                    {activeProfile.name}
                  </span>
                </div>
                {indicator === 'relationship_status' && relStatuses[activeProfile.code] && (
                  <div className="pt-1">
                    <div className="text-xs text-slate-600 capitalize mb-1">
                      Status with {selectedRelCountry}:{' '}
                      <span className="font-semibold">
                        {relStatuses[activeProfile.code].replace('_', ' ')}
                      </span>
                    </div>
                    <Link
                      href={`/relationship/${[selectedRelCountry, activeProfile.code].sort().join('-').toLowerCase()}`}
                      className="inline-block text-xs font-medium text-blue-600 hover:underline"
                    >
                      View full relationship →
                    </Link>
                  </div>
                )}
                {activeProfile.capital && (
                  <div className="text-xs text-slate-600">
                    Capital: {activeProfile.capital}
                  </div>
                )}
                {activeProfile.head_of_state && (
                  <div className="text-xs text-slate-600">
                    Head of State: {activeProfile.head_of_state}
                  </div>
                )}
                <Link
                  href={getCountryHref(activeProfile.code, activeProfile.name_en)}
                  className="inline-block mt-1 px-3 py-1.5 bg-slate-900 !text-white text-xs font-medium rounded-md hover:bg-slate-800 transition"
                >
                  View full profile →
                </Link>
              </div>
            </Popup>
          )}
        </MapContainer>
      </div>

      {/* Rich Country Side Panel (Sheet) */}
      <CountrySidePanel
        code={activeCode}
        indicator={indicator}
        baseCountry={activeCode ? countries[activeCode] || null : null}
        onClose={() => {
          setActiveCode(null);
          setActiveProfile(null);
        }}
      />
    </div>
  );
}
