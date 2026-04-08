"use client";

import { useMemo, useCallback } from "react";
import { Vacature, SwipeFilters } from "@/lib/types";
import { haversineDistance } from "@/lib/geo";
import { SwipeCard } from "./SwipeCard";
import { SwipeDirection } from "@/hooks/useSwipeGesture";
import { RefreshCw, CheckCircle2 } from "lucide-react";

interface SwipeDeckProps {
  vacatures: Vacature[];
  filters: SwipeFilters;
  liked: string[];
  dismissed: string[];
  onSwipe: (id: string, direction: SwipeDirection) => void;
  onReset: () => void;
}

export function SwipeDeck({
  vacatures,
  filters,
  liked,
  dismissed,
  onSwipe,
  onReset,
}: SwipeDeckProps) {
  const seen = useMemo(() => new Set([...liked, ...dismissed]), [liked, dismissed]);

  const filtered = useMemo(() => {
    let result = vacatures.map((v) => {
      const afstand =
        filters.vanuitLat !== null && filters.vanuitLng !== null
          ? haversineDistance(filters.vanuitLat, filters.vanuitLng, v.lat, v.lng)
          : undefined;
      return { ...v, afstand };
    });

    if (filters.specialisme !== "Alle") {
      result = result.filter((v) => v.specialisme === filters.specialisme);
    }
    if (filters.provincie !== "Alle") {
      result = result.filter((v) => v.provincie === filters.provincie);
    }
    if (filters.dienstverband !== "Alle") {
      result = result.filter(
        (v) => v.dienstverband === filters.dienstverband || v.dienstverband === "Loondienst/ZZP"
      );
    }
    if (filters.maxAfstand !== null && filters.vanuitLat !== null) {
      result = result.filter(
        (v) => v.afstand !== undefined && v.afstand <= filters.maxAfstand!
      );
    }

    result.sort((a, b) => {
      if (a.afstand !== undefined && b.afstand !== undefined) return a.afstand - b.afstand;
      return new Date(b.datum).getTime() - new Date(a.datum).getTime();
    });

    return result;
  }, [vacatures, filters]);

  const unseen = useMemo(() => filtered.filter((v) => !seen.has(v.id)), [filtered, seen]);

  const handleSwipe = useCallback(
    (id: string) => (direction: SwipeDirection) => {
      onSwipe(id, direction);
    },
    [onSwipe]
  );

  if (unseen.length === 0) {
    const totalFiltered = filtered.length;
    return (
      <div className="flex h-full flex-col items-center justify-center px-8 text-center">
        <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-mint-50">
          <CheckCircle2 className="h-10 w-10 text-mint-500" />
        </div>
        <h2 className="mb-2 text-xl font-bold text-text">Alles bekeken!</h2>
        <p className="mb-6 text-sm text-text-muted">
          Je hebt alle {totalFiltered} vacatures beoordeeld.
          {liked.length > 0 && ` ${liked.length} geliked.`}
        </p>
        <button
          onClick={onReset}
          className="flex items-center gap-2 rounded-xl bg-brand-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-600/20 active:scale-[0.97]"
        >
          <RefreshCw className="h-4 w-4" />
          Opnieuw beginnen
        </button>
      </div>
    );
  }

  const topTwo = unseen.slice(0, 2);

  return (
    <div className="relative h-full px-3 py-3">
      {/* Counter */}
      <div className="pointer-events-none absolute left-0 right-0 top-4 z-30 flex justify-center">
        <div className="rounded-full bg-surface-raised/80 px-3.5 py-1 text-[11px] font-semibold text-text-muted shadow-sm backdrop-blur-sm">
          {filtered.length - unseen.length + 1} / {filtered.length}
        </div>
      </div>

      {/* Card stack */}
      <div className="relative h-full">
        {topTwo.map((v, i) => (
          <SwipeCard
            key={v.id}
            vacature={v}
            onSwipe={handleSwipe(v.id)}
            isTop={i === 0}
          />
        ))}
      </div>

      {/* Hint */}
      <div className="pointer-events-none absolute bottom-4 left-0 right-0 z-30 flex justify-center gap-8">
        <span className="rounded-full bg-nope/10 px-3.5 py-1 text-[11px] font-semibold text-nope">
          ← Nee
        </span>
        <span className="rounded-full bg-like/10 px-3.5 py-1 text-[11px] font-semibold text-like">
          Ja →
        </span>
      </div>
    </div>
  );
}
