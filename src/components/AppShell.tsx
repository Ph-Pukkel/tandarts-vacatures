"use client";

import { useState, useCallback, useMemo, useEffect } from "react";
import { Layers, Heart, SlidersHorizontal } from "lucide-react";
import { Vacature, SwipeState, SwipeFilters, DEFAULT_SWIPE_STATE } from "@/lib/types";
import { haversineDistance } from "@/lib/geo";
import { loadState, saveState, addLiked, addDismissed, removeLiked } from "@/lib/store";
import { SwipeDirection } from "@/hooks/useSwipeGesture";
import { Onboarding } from "./Onboarding";
import { SwipeDeck } from "./SwipeDeck";
import { LikedList } from "./LikedList";

type Tab = "swipe" | "liked" | "filters";

interface AppShellProps {
  vacatures: Vacature[];
}

export function AppShell({ vacatures }: AppShellProps) {
  const [state, setState] = useState<SwipeState>(DEFAULT_SWIPE_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>("swipe");

  useEffect(() => {
    setState(loadState());
    setHydrated(true);
  }, []);

  const handleOnboardingDone = useCallback((filters: SwipeFilters) => {
    setState((prev) => {
      const next = { ...prev, filters, onboardingDone: true };
      saveState(next);
      return next;
    });
  }, []);

  const handleSwipe = useCallback((id: string, direction: SwipeDirection) => {
    setState((prev) => {
      if (direction === "right") return addLiked(prev, id);
      return addDismissed(prev, id);
    });
  }, []);

  const handleRemoveLiked = useCallback((id: string) => {
    setState((prev) => addDismissed(prev, id));
  }, []);

  const handleReset = useCallback(() => {
    setState((prev) => {
      const next = { ...prev, liked: [], dismissed: [] };
      saveState(next);
      return next;
    });
  }, []);

  const handleEditFilters = useCallback(() => {
    setState((prev) => {
      const next = { ...prev, onboardingDone: false };
      saveState(next);
      return next;
    });
    setActiveTab("filters");
  }, []);

  const likedVacatures = useMemo(() => {
    const likedSet = new Set(state.liked);
    const result = vacatures
      .filter((v) => likedSet.has(v.id))
      .map((v) => {
        const afstand =
          state.filters.vanuitLat !== null && state.filters.vanuitLng !== null
            ? haversineDistance(state.filters.vanuitLat, state.filters.vanuitLng, v.lat, v.lng)
            : undefined;
        return { ...v, afstand };
      });
    const order = state.liked;
    result.sort((a, b) => order.indexOf(b.id) - order.indexOf(a.id));
    return result;
  }, [vacatures, state.liked, state.filters]);

  if (!hydrated) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-3 border-brand-200 border-t-brand-600" />
      </div>
    );
  }

  if (!state.onboardingDone) {
    return (
      <Onboarding
        initialFilters={state.filters}
        totalVacatures={vacatures.length}
        hasHistory={state.liked.length > 0 || state.dismissed.length > 0}
        onDone={handleOnboardingDone}
        onResetHistory={handleReset}
      />
    );
  }

  return (
    <div className="flex h-full flex-col">
      {/* Header bar */}
      <div className="shrink-0 bg-gradient-to-r from-[#0a1628] to-[#0f2645] px-4 pb-2 pt-3 safe-top">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-extrabold text-white">
            Tandarts<span className="text-mint-400">Banen</span>
          </h1>
          <button
            onClick={handleEditFilters}
            className="rounded-lg bg-white/10 p-2 text-white/60 transition-colors active:bg-white/20"
          >
            <SlidersHorizontal className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="min-h-0 flex-1">
        {activeTab === "swipe" && (
          <SwipeDeck
            vacatures={vacatures}
            filters={state.filters}
            liked={state.liked}
            dismissed={state.dismissed}
            onSwipe={handleSwipe}
            onReset={handleReset}
          />
        )}
        {activeTab === "liked" && (
          <LikedList
            vacatures={likedVacatures}
            onRemove={handleRemoveLiked}
          />
        )}
      </div>

      {/* Bottom tab bar */}
      <nav className="safe-bottom shrink-0 border-t border-border bg-surface-raised">
        <div className="flex">
          <TabButton
            icon={Layers}
            label="Swipen"
            active={activeTab === "swipe"}
            onClick={() => setActiveTab("swipe")}
          />
          <TabButton
            icon={Heart}
            label="Likes"
            active={activeTab === "liked"}
            onClick={() => setActiveTab("liked")}
            badge={state.liked.length > 0 ? state.liked.length : undefined}
          />
        </div>
      </nav>
    </div>
  );
}

function TabButton({
  icon: Icon,
  label,
  active,
  onClick,
  badge,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  active: boolean;
  onClick: () => void;
  badge?: number;
}) {
  return (
    <button
      onClick={onClick}
      className={`relative flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[11px] font-semibold transition-colors ${
        active ? "text-brand-600" : "text-text-muted"
      }`}
    >
      <div className="relative">
        <Icon className="h-5 w-5" />
        {badge !== undefined && (
          <span className="absolute -right-3 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-like px-1 text-[9px] font-bold text-white">
            {badge}
          </span>
        )}
      </div>
      {label}
      {active && (
        <div className="absolute top-0 h-[2px] w-8 rounded-b-full bg-brand-600" />
      )}
    </button>
  );
}
