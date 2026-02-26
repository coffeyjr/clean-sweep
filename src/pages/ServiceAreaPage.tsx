import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PublicHeader } from '../components/PublicHeader';
import { PublicFooter } from '../components/PublicFooter';
import { Reveal } from '../components/Reveal';
import { MapPinIcon } from '../components/ListIcons';

type GeoPoint = { lat: number; lon: number };
type CityMarker = {
  name: string;
  lat: number;
  lon: number;
  county: 'greene' | 'washington';
  labelDx?: number;
  labelDy?: number;
  labelAnchor?: 'start' | 'end' | 'middle';
};

const MAP_WIDTH = 520;
const MAP_HEIGHT = 360;
const MAP_PADDING = 18;
const WASHINGTON_X_OFFSET = 0;
const MAP_GEOMETRY_ZOOM = 1.2;
const MOBILE_GREENE_GEOMETRY_ZOOM = 1.5;
const MOBILE_WASHINGTON_GEOMETRY_ZOOM = 2.0;
const GREENE_FILL = '#769f4e';
const WASHINGTON_FILL = '#a7c489';
const COUNTY_OPACITY = 0.3;
const COUNTY_STROKE = '#013662';
const CITY_MARKERS: CityMarker[] = [
  { name: 'Greeneville', lat: 36.1631, lon: -82.8309, county: 'greene', labelDx: 0, labelDy: 16, labelAnchor: 'middle' },
  { name: 'Tusculum', lat: 36.1746, lon: -82.7562, county: 'greene', labelDx: 10, labelDy: 14, labelAnchor: 'start' },
  { name: 'Mosheim', lat: 36.1873, lon: -82.9577, county: 'greene', labelDx: 0, labelDy: 16, labelAnchor: 'middle' },
  { name: 'Baileyton', lat: 36.3332, lon: -82.8324, county: 'greene', labelDx: 0, labelDy: 16, labelAnchor: 'middle' },
  { name: 'Chuckey', lat: 36.2159, lon: -82.6871, county: 'greene', labelDx: 0, labelDy: -8, labelAnchor: 'middle' },
  { name: 'Johnson City', lat: 36.3134, lon: -82.3535, county: 'washington', labelDx: -20, labelDy: 16, labelAnchor: 'middle' },
  { name: 'Jonesborough', lat: 36.2943, lon: -82.4735, county: 'washington', labelDx: -10, labelDy: 14, labelAnchor: 'end' },
  { name: 'Oak Grove', lat: 36.3605, lon: -82.4076, county: 'washington', labelDx: 10, labelDy: 3, labelAnchor: 'start' },
  { name: 'Gray', lat: 36.4184, lon: -82.4726, county: 'washington', labelDx: -8, labelDy: 6, labelAnchor: 'end' },
  { name: 'Boone’s Creek', lat: 36.3656, lon: -82.4141, county: 'washington', labelDx: -10, labelDy: 14, labelAnchor: 'end' }
];
const MOBILE_CITY_LABEL_OVERRIDES: Record<string, { dx?: number; dy?: number }> = {
  Tusculum: { dx: 4, dy: 18 },
  Mosheim: { dy: 20 },
  Chuckey: { dx: -6 },
  'Johnson City': { dx: -28, dy: 22 }
};
const DESKTOP_CITY_LABEL_FONT_SIZE = 11;
const MOBILE_CITY_LABEL_FONT_SIZE = 18;
const GREENE_CITIES = ['Greeneville', 'Tusculum', 'Mosheim', 'Baileyton', 'Chuckey'];
const WASHINGTON_CITIES = ['Johnson City', 'Jonesborough', 'Oak Grove', 'Gray', 'Boone’s Creek'];

const parseCsvPoints = (content: string): GeoPoint[] =>
  content
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [latRaw, lonRaw] = line.split(',');
      const lat = Number(latRaw);
      const lon = Number(lonRaw);
      return { lat, lon };
    })
    .filter((point) => Number.isFinite(point.lat) && Number.isFinite(point.lon));

const toPath = (points: Array<{ x: number; y: number }>) => {
  if (!points.length) return '';
  const [start, ...rest] = points;
  return `M ${start.x.toFixed(2)},${start.y.toFixed(2)} ${rest
    .map((point) => `L ${point.x.toFixed(2)},${point.y.toFixed(2)}`)
    .join(' ')} Z`;
};

const getBounds = (points: Array<{ x: number; y: number }>) => {
  const minX = Math.min(...points.map((point) => point.x));
  const maxX = Math.max(...points.map((point) => point.x));
  const minY = Math.min(...points.map((point) => point.y));
  const maxY = Math.max(...points.map((point) => point.y));
  return { minX, maxX, minY, maxY, width: maxX - minX, height: maxY - minY };
};

export const ServiceAreaPage = () => {
  const [greenePoints, setGreenePoints] = useState<GeoPoint[]>([]);
  const [washingtonPoints, setWashingtonPoints] = useState<GeoPoint[]>([]);
  const [hoveredCity, setHoveredCity] = useState<string | null>(null);
  const [activeCounty, setActiveCounty] = useState<'greene' | 'washington'>('greene');
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const syncViewport = () => setIsMobile(window.innerWidth < 768);
    syncViewport();
    window.addEventListener('resize', syncViewport);
    return () => window.removeEventListener('resize', syncViewport);
  }, []);

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      const [greeneRes, washingtonRes] = await Promise.all([fetch('/47059.csv'), fetch('/47179.csv')]);
      const [greeneCsv, washingtonCsv] = await Promise.all([greeneRes.text(), washingtonRes.text()]);
      if (!mounted) return;
      setGreenePoints(parseCsvPoints(greeneCsv));
      setWashingtonPoints(parseCsvPoints(washingtonCsv));
    };

    load().catch(() => {
      if (!mounted) return;
      setGreenePoints([]);
      setWashingtonPoints([]);
    });

    return () => {
      mounted = false;
    };
  }, []);

  const mapGeometry = useMemo(() => {
    if (!greenePoints.length && !washingtonPoints.length) {
      return {
        greenePath: '',
        washingtonPath: '',
        greeneBounds: null as ReturnType<typeof getBounds> | null,
        washingtonBounds: null as ReturnType<typeof getBounds> | null,
      cityMarkers: [] as Array<{
        name: string;
        county: 'greene' | 'washington';
        x: number;
        y: number;
        labelDx: number;
        labelDy: number;
        labelAnchor: 'start' | 'end' | 'middle';
      }>
      };
    }

    const all = [...greenePoints, ...washingtonPoints];
    const minLon = Math.min(...all.map((point) => point.lon));
    const maxLon = Math.max(...all.map((point) => point.lon));
    const minLat = Math.min(...all.map((point) => point.lat));
    const maxLat = Math.max(...all.map((point) => point.lat));

    const lonSpan = Math.max(maxLon - minLon, 0.0001);
    const latSpan = Math.max(maxLat - minLat, 0.0001);
    const scale = Math.min(
      (MAP_WIDTH - MAP_PADDING * 2) / lonSpan,
      (MAP_HEIGHT - MAP_PADDING * 2) / latSpan
    );

    const project = (point: GeoPoint, xOffset = 0) => ({
      x: MAP_PADDING + (point.lon - minLon) * scale + xOffset,
      y: MAP_PADDING + (maxLat - point.lat) * scale
    });
    const mapCenterX = MAP_WIDTH / 2;
    const mapCenterY = MAP_HEIGHT / 2;
    const zoomPoint = (point: { x: number; y: number }, zoom: number) => ({
      x: mapCenterX + (point.x - mapCenterX) * zoom,
      y: mapCenterY + (point.y - mapCenterY) * zoom
    });
    const greeneZoom = isMobile ? MOBILE_GREENE_GEOMETRY_ZOOM : MAP_GEOMETRY_ZOOM;
    const washingtonZoom = isMobile ? MOBILE_WASHINGTON_GEOMETRY_ZOOM : MAP_GEOMETRY_ZOOM;

    let projectedGreene = greenePoints.map((point) => zoomPoint(project(point), greeneZoom));
    let projectedWashington = washingtonPoints.map((point) => zoomPoint(project(point, WASHINGTON_X_OFFSET), washingtonZoom));

    let cityMarkers = CITY_MARKERS.map((city) => ({
      name: city.name,
      county: city.county,
      labelDx: city.labelDx ?? 8,
      labelDy: city.labelDy ?? 3,
      labelAnchor: city.labelAnchor ?? 'start',
      ...zoomPoint(
        project(city, city.county === 'washington' ? WASHINGTON_X_OFFSET : 0),
        isMobile
          ? city.county === 'washington'
            ? MOBILE_WASHINGTON_GEOMETRY_ZOOM
            : MOBILE_GREENE_GEOMETRY_ZOOM
          : MAP_GEOMETRY_ZOOM
      )
    }));

    const centeredBounds = getBounds([...projectedGreene, ...projectedWashington]);
    const centerDx = MAP_WIDTH / 2 - (centeredBounds.minX + centeredBounds.maxX) / 2;
    const centerDy = MAP_HEIGHT / 2 - (centeredBounds.minY + centeredBounds.maxY) / 2;
    const translate = (point: { x: number; y: number }) => ({
      x: point.x + centerDx,
      y: point.y + centerDy
    });
    projectedGreene = projectedGreene.map(translate);
    projectedWashington = projectedWashington.map(translate);
    cityMarkers = cityMarkers.map((city) => ({ ...city, ...translate(city) }));

    return {
      greenePath: toPath(projectedGreene),
      washingtonPath: toPath(projectedWashington),
      greeneBounds: projectedGreene.length ? getBounds(projectedGreene) : null,
      washingtonBounds: projectedWashington.length ? getBounds(projectedWashington) : null,
      cityMarkers
    };
  }, [greenePoints, washingtonPoints, isMobile]);

  const hoveredCounty = useMemo(() => {
    if (!hoveredCity) return null;
    return CITY_MARKERS.find((city) => city.name === hoveredCity)?.county ?? null;
  }, [hoveredCity]);

  const showGreene = !isMobile || activeCounty === 'greene';
  const showWashington = !isMobile || activeCounty === 'washington';
  const mobileCountyOffset = useMemo(() => {
    if (!isMobile) return { x: 0, y: 0 };
    const bounds = activeCounty === 'greene' ? mapGeometry.greeneBounds : mapGeometry.washingtonBounds;
    if (!bounds) return { x: 0, y: 0 };
    return {
      x: MAP_WIDTH / 2 - (bounds.minX + bounds.maxX) / 2,
      y: MAP_HEIGHT / 2 - (bounds.minY + bounds.maxY) / 2
    };
  }, [activeCounty, isMobile, mapGeometry.greeneBounds, mapGeometry.washingtonBounds]);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <PublicHeader />
      <main className="flex-1">
        <section className="relative overflow-hidden section-surface">
          <div className="relative mx-auto max-w-6xl px-6 py-12">
            <Reveal>
              <div className="inline-flex items-center gap-3">
                <span className="rounded-full bg-brand-700/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-brand-700">
                  Service Area
                </span>
                <span className="h-[1px] w-20 bg-brand-200" />
              </div>
              <h1 className="mt-4 font-display text-4xl text-ink md:text-5xl">Greene County, TN and nearby areas</h1>
              <p className="mt-4 max-w-2xl text-lg text-slate-600">
                We focus locally so your appointments get faster confirmations and consistent care. Washington County
                requests are welcome while we expand coverage.
              </p>
              <div className="mt-6">
                <Link to="/book" className="button">
                  Request a Cleaning
                </Link>
              </div>
            </Reveal>
          </div>
        </section>

        <section className="section-muted">
          <div className="mx-auto max-w-6xl px-6 py-10">
            <Reveal>
              <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
                <div className="min-w-0 rounded-3xl bg-gradient-to-br from-[#022645] via-[#3b6c95] to-[#86AA60] p-[1.5px] shadow-[0_18px_38px_rgba(2,38,69,0.16)]">
                  <div className="rounded-[calc(1.5rem-1.5px)] bg-white p-4 sm:p-6">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-500">Coverage Area</p>
                    <div className="flex flex-wrap items-center gap-2">
                      {isMobile ? (
                        <>
                          <button
                            type="button"
                            aria-pressed={activeCounty === 'greene'}
                            onClick={() => setActiveCounty('greene')}
                            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-all duration-200 ${
                              activeCounty === 'greene'
                                ? 'border-brand-700 bg-brand-700 text-white shadow-[0_8px_18px_rgba(2,38,69,0.28)] hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(2,38,69,0.34)]'
                                : 'border-brand-300 bg-white text-brand-700 shadow-[0_4px_12px_rgba(2,38,69,0.08)] hover:-translate-y-0.5 hover:border-brand-500 hover:shadow-[0_8px_18px_rgba(2,38,69,0.2)]'
                            }`}
                          >
                            Greene County
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] ${
                                activeCounty === 'greene' ? 'bg-white/20 text-white' : 'bg-brand-100 text-brand-700'
                              }`}
                            >
                              Primary
                            </span>
                          </button>
                          <button
                            type="button"
                            aria-pressed={activeCounty === 'washington'}
                            onClick={() => setActiveCounty('washington')}
                            className={`inline-flex items-center rounded-full border px-4 py-2 text-sm font-semibold transition-all duration-200 ${
                              activeCounty === 'washington'
                                ? 'border-brand-700 bg-brand-700 text-white shadow-[0_8px_18px_rgba(2,38,69,0.28)] hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(2,38,69,0.34)]'
                                : 'border-brand-300 bg-white text-brand-700 shadow-[0_4px_12px_rgba(2,38,69,0.08)] hover:-translate-y-0.5 hover:border-brand-500 hover:shadow-[0_8px_18px_rgba(2,38,69,0.2)]'
                            }`}
                          >
                            Washington County
                          </button>
                        </>
                      ) : (
                        <>
                          <span className="inline-flex items-center gap-2 rounded-full border border-brand-700 bg-brand-700 px-4 py-2 text-sm font-semibold text-white shadow-[0_8px_18px_rgba(2,38,69,0.28)]">
                            Greene County
                            <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-white">
                              Primary
                            </span>
                          </span>
                          <span className="inline-flex items-center rounded-full border border-brand-300 bg-white px-4 py-2 text-sm font-semibold text-brand-700 shadow-[0_4px_12px_rgba(2,38,69,0.08)]">
                            Washington County
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white p-3 sm:p-4 shadow-[0_8px_18px_rgba(2,38,69,0.08)]">
                    <svg viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`} className="h-64 w-full sm:h-72" aria-label="County outline map">
                      <defs>
                        <pattern id="countyTexture" patternUnits="userSpaceOnUse" width="10" height="10" patternTransform="rotate(28)">
                          <line x1="0" y1="0" x2="0" y2="10" stroke="#013662" strokeWidth="0.8" strokeOpacity="0.1" />
                        </pattern>
                      </defs>
                      <g transform={`translate(${mobileCountyOffset.x.toFixed(2)} ${mobileCountyOffset.y.toFixed(2)})`}>
                      {showWashington && mapGeometry.washingtonPath ? (
                        <>
                          <path
                            d={mapGeometry.washingtonPath}
                            fill={WASHINGTON_FILL}
                            opacity={COUNTY_OPACITY}
                            stroke="none"
                          />
                          <path
                            d={mapGeometry.washingtonPath}
                            fill="url(#countyTexture)"
                            opacity="0.08"
                            stroke="none"
                          />
                          <path
                            d={mapGeometry.washingtonPath}
                            fill="none"
                            stroke={COUNTY_STROKE}
                            strokeWidth={hoveredCounty === 'washington' ? '1.9' : '1.5'}
                            style={{
                              filter:
                                hoveredCounty === 'washington' ? 'drop-shadow(0 0 6px rgba(2,38,69,0.28))' : undefined
                            }}
                          />
                        </>
                      ) : null}
                      {showGreene && mapGeometry.greenePath ? (
                        <>
                          <path
                            d={mapGeometry.greenePath}
                            fill={GREENE_FILL}
                            opacity={COUNTY_OPACITY}
                            stroke="none"
                          />
                          <path
                            d={mapGeometry.greenePath}
                            fill="url(#countyTexture)"
                            opacity="0.08"
                            stroke="none"
                          />
                          <path
                            d={mapGeometry.greenePath}
                            fill="none"
                            stroke={COUNTY_STROKE}
                            strokeWidth={hoveredCounty === 'greene' ? '1.9' : '1.5'}
                            style={{
                              filter: hoveredCounty === 'greene' ? 'drop-shadow(0 0 6px rgba(2,38,69,0.28))' : undefined
                            }}
                          />
                        </>
                      ) : null}
                      {mapGeometry.cityMarkers
                        .filter((city) => (isMobile ? city.county === activeCounty : true))
                        .map((city) => {
                        const isHovered = hoveredCity === city.name;
                        const mobileOverride = isMobile ? MOBILE_CITY_LABEL_OVERRIDES[city.name] : undefined;
                        const labelDx = mobileOverride?.dx ?? city.labelDx;
                        const labelDy = mobileOverride?.dy ?? city.labelDy;
                        return (
                        <g key={city.name}>
                          {isHovered ? (
                            <circle
                              cx={city.x}
                              cy={city.y}
                              r="7"
                              fill={city.county === 'washington' ? '#022645' : '#013662'}
                              opacity="0.14"
                            />
                          ) : null}
                          <circle
                            cx={city.x}
                            cy={city.y}
                            r={isHovered ? '4.2' : '2.8'}
                            fill={isHovered ? '#013662' : city.county === 'washington' ? '#022645' : '#013662'}
                          />
                          <text
                            x={city.x + labelDx}
                            y={city.y + labelDy}
                            textAnchor={city.labelAnchor}
                            fill={isHovered ? '#022645' : '#013662'}
                            fontSize={isMobile ? MOBILE_CITY_LABEL_FONT_SIZE : DESKTOP_CITY_LABEL_FONT_SIZE}
                            fontWeight={isHovered ? '700' : '600'}
                            fontFamily="Plus Jakarta Sans, sans-serif"
                          >
                            {city.name}
                          </text>
                        </g>
                        );
                      })}
                      </g>
                    </svg>
                  </div>
                  </div>
                </div>
                <div>
                  <h2 className="section-title">Coverage Area</h2>
                  <p className="mt-3 text-slate-600">
                    We prioritize Greene County and nearby areas so we can keep schedules consistent and response
                    times fast. If you are just outside the map, reach out and we will try to fit you in.
                  </p>
                  <div className="mt-6">
                    <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Cities and communities</p>
                    <div className="mt-3 grid gap-4 sm:grid-cols-2">
                      <div
                        className={`rounded-2xl border bg-white p-4 shadow-soft transition-all duration-200 ${
                          hoveredCounty === 'greene'
                            ? 'border-brand-300 shadow-[0_12px_28px_rgba(2,38,69,0.16)]'
                            : 'border-slate-200'
                        }`}
                      >
                        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-slate-500">Greene County</p>
                        <div className="mt-3 grid gap-2">
                          {GREENE_CITIES.map((city) => (
                            <button
                              type="button"
                              key={city}
                              onMouseEnter={() => setHoveredCity(city)}
                              onMouseLeave={() => setHoveredCity(null)}
                              onFocus={() => setHoveredCity(city)}
                              onBlur={() => setHoveredCity(null)}
                              className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2 text-left text-sm font-semibold transition-all duration-200 ${
                                hoveredCity === city
                                  ? 'border-brand-400 bg-white text-brand-700 shadow-[0_10px_20px_rgba(2,38,69,0.14)]'
                                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-brand-300 hover:bg-white hover:shadow-[0_8px_16px_rgba(2,38,69,0.1)]'
                              }`}
                            >
                              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-brand-700/10 text-brand-700">
                                <MapPinIcon className="h-3.5 w-3.5" />
                              </span>
                              {city}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div
                        className={`rounded-2xl border bg-white p-4 shadow-soft transition-all duration-200 ${
                          hoveredCounty === 'washington'
                            ? 'border-brand-300 shadow-[0_12px_28px_rgba(2,38,69,0.16)]'
                            : 'border-slate-200'
                        }`}
                      >
                        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-slate-500">Washington County</p>
                        <div className="mt-3 grid gap-2">
                          {WASHINGTON_CITIES.map((city) => (
                            <button
                              type="button"
                              key={city}
                              onMouseEnter={() => setHoveredCity(city)}
                              onMouseLeave={() => setHoveredCity(null)}
                              onFocus={() => setHoveredCity(city)}
                              onBlur={() => setHoveredCity(null)}
                              className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2 text-left text-sm font-semibold transition-all duration-200 ${
                                hoveredCity === city
                                  ? 'border-brand-400 bg-white text-brand-700 shadow-[0_10px_20px_rgba(2,38,69,0.14)]'
                                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-brand-300 hover:bg-white hover:shadow-[0_8px_16px_rgba(2,38,69,0.1)]'
                              }`}
                            >
                              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-brand-700/10 text-brand-700">
                                <MapPinIcon className="h-3.5 w-3.5" />
                              </span>
                              {city}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="mt-4 rounded-2xl border border-brand-200/70 bg-gradient-to-r from-brand-700/[0.04] to-[#86AA60]/[0.08] p-4 shadow-soft">
                      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brand-700">
                        More areas by request
                      </p>
                      <p className="mt-2 text-sm font-medium text-slate-700">
                        Also serving nearby areas: Afton • Midway • Limestone • Telford • Chuckey
                      </p>
                    </div>
                    <p className="mt-3 text-xs text-slate-500">
                      Serving Greene County and Washington County communities by request.
                    </p>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
};
