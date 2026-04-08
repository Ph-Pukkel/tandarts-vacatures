"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import {
  MapPin,
  Navigation,
  GraduationCap,
  Briefcase,
  ChevronRight,
  Sparkles,
  RefreshCw,
} from "lucide-react";
import {
  SwipeFilters,
  SPECIALISMEN,
  PROVINCIES,
  DIENSTVERBANDEN,
  Specialisme,
  Provincie,
  Dienstverband,
  DEFAULT_SWIPE_FILTERS,
} from "@/lib/types";
import { getAllCities, getCityCoords } from "@/lib/geo";

interface OnboardingProps {
  initialFilters: SwipeFilters;
  totalVacatures: number;
  hasHistory: boolean;
  onDone: (filters: SwipeFilters) => void;
  onResetHistory: () => void;
}

const AFSTAND_MAX = 150;

export function Onboarding({ initialFilters, totalVacatures, hasHistory, onDone, onResetHistory }: OnboardingProps) {
  const [filters, setFilters] = useState<SwipeFilters>(initialFilters);
  const [citySuggestions, setCitySuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const sugRef = useRef<HTMLDivElement>(null);
  const cities = getAllCities();

  const update = useCallback((patch: Partial<SwipeFilters>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleCityInput = useCallback(
    (value: string) => {
      update({ vanuitPlaats: value });
      if (value.length >= 2) {
        const lower = value.toLowerCase();
        setCitySuggestions(
          cities.filter((c) => c.toLowerCase().startsWith(lower)).slice(0, 6)
        );
        setShowSuggestions(true);
      } else {
        setCitySuggestions([]);
        setShowSuggestions(false);
        update({ vanuitPlaats: value, vanuitLat: null, vanuitLng: null, maxAfstand: null });
      }
    },
    [cities, update]
  );

  const selectCity = useCallback(
    (city: string) => {
      const coords = getCityCoords(city);
      if (coords) {
        update({
          vanuitPlaats: city,
          vanuitLat: coords.lat,
          vanuitLng: coords.lng,
          maxAfstand: filters.maxAfstand ?? 50,
        });
      }
      setShowSuggestions(false);
    },
    [filters.maxAfstand, update]
  );

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (sugRef.current && !sugRef.current.contains(e.target as Node))
        setShowSuggestions(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div className="flex h-full flex-col bg-gradient-to-br from-[#0a1628] via-[#0f2645] to-[#0c1f3d]">
      {/* Top branding */}
      <div className="shrink-0 px-6 pb-4 pt-12 text-center sm:pt-16">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/5 px-4 py-1.5 text-xs text-white/50">
          <Sparkles className="h-3.5 w-3.5 text-mint-400" />
          {totalVacatures} vacatures beschikbaar
        </div>
        <h1 className="text-3xl font-extrabold text-white sm:text-4xl">
          Tandarts<span className="text-mint-400">Banen</span>
        </h1>
        <p className="mt-2 text-sm text-white/40">Stel je voorkeuren in en swipe</p>
      </div>

      {/* Filters card */}
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-md px-4 pb-6">
          <div className="rounded-3xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur-md">
            <div className="space-y-5">

              {/* Locatie */}
              <Section icon={Navigation} title="Locatie">
                <div className="relative" ref={sugRef}>
                  <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/30" />
                  <input
                    type="text"
                    placeholder="Vanuit welke stad?"
                    value={filters.vanuitPlaats}
                    onChange={(e) => handleCityInput(e.target.value)}
                    onFocus={() => { if (citySuggestions.length > 0) setShowSuggestions(true); }}
                    className="w-full rounded-xl border border-white/10 bg-white/5 py-3 pl-10 pr-4 text-sm text-white placeholder:text-white/25 focus:border-mint-400/50 focus:outline-none focus:ring-0"
                  />
                  {showSuggestions && citySuggestions.length > 0 && (
                    <div className="absolute z-20 mt-1.5 w-full overflow-hidden rounded-xl border border-white/10 bg-[#0f2645] shadow-2xl">
                      {citySuggestions.map((city) => (
                        <button
                          key={city}
                          onClick={() => selectCity(city)}
                          className="flex w-full items-center gap-2 px-4 py-3 text-left text-sm text-white/80 transition-colors hover:bg-white/10"
                        >
                          <MapPin className="h-3.5 w-3.5 text-mint-400" />
                          {city}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                {filters.vanuitLat !== null && (
                  <div className="mt-3">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-[11px] text-white/40">Max. afstand</span>
                      <span className="rounded-md bg-mint-500/20 px-2.5 py-0.5 text-xs font-bold text-mint-400">
                        {filters.maxAfstand ?? 50} km
                      </span>
                    </div>
                    <input
                      type="range"
                      min={5}
                      max={AFSTAND_MAX}
                      step={5}
                      value={filters.maxAfstand ?? 50}
                      onChange={(e) => update({ maxAfstand: Number(e.target.value) })}
                      className="w-full"
                    />
                  </div>
                )}
              </Section>

              {/* Specialisme */}
              <Section icon={GraduationCap} title="Specialisme">
                <select
                  value={filters.specialisme}
                  onChange={(e) => update({ specialisme: e.target.value as Specialisme | "Alle" })}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-3 text-sm text-white focus:border-mint-400/50 focus:outline-none focus:ring-0"
                >
                  <option value="Alle">Alle specialismen</option>
                  {SPECIALISMEN.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </Section>

              {/* Provincie */}
              <Section icon={MapPin} title="Provincie">
                <select
                  value={filters.provincie}
                  onChange={(e) => update({ provincie: e.target.value as Provincie | "Alle" })}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-3 text-sm text-white focus:border-mint-400/50 focus:outline-none focus:ring-0"
                >
                  <option value="Alle">Alle provincies</option>
                  {PROVINCIES.map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
              </Section>

              {/* Dienstverband */}
              <Section icon={Briefcase} title="Dienstverband">
                <select
                  value={filters.dienstverband}
                  onChange={(e) => update({ dienstverband: e.target.value as Dienstverband | "Alle" })}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-3 text-sm text-white focus:border-mint-400/50 focus:outline-none focus:ring-0"
                >
                  <option value="Alle">Alle dienstverbanden</option>
                  {DIENSTVERBANDEN.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </Section>
            </div>
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="safe-bottom shrink-0 space-y-3 px-6 pb-6">
        <button
          onClick={() => onDone(filters)}
          className="flex w-full items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-mint-500 to-mint-600 py-4 text-base font-bold text-white shadow-xl shadow-mint-500/30 transition-all active:scale-[0.97]"
        >
          Start met swipen
          <ChevronRight className="h-5 w-5" />
        </button>
        {hasHistory && (
          <button
            onClick={onResetHistory}
            className="flex w-full items-center justify-center gap-2 rounded-2xl border border-white/10 py-3.5 text-sm font-semibold text-white/50 transition-all active:bg-white/5"
          >
            <RefreshCw className="h-4 w-4" />
            Swipe-geschiedenis wissen
          </button>
        )}
      </div>
    </div>
  );
}

function Section({
  icon: Icon,
  title,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-white/40">
        <Icon className="h-3 w-3" />
        {title}
      </label>
      {children}
    </div>
  );
}
