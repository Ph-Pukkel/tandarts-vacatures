"use client";

import { useRef } from "react";
import {
  MapPin,
  Clock,
  Briefcase,
  Euro,
  Navigation,
  CheckCircle2,
  ExternalLink,
  Globe,
  Building2,
  ChevronDown,
} from "lucide-react";
import { Vacature } from "@/lib/types";
import { useSwipeGesture, SwipeDirection } from "@/hooks/useSwipeGesture";

interface SwipeCardProps {
  vacature: Vacature & { afstand?: number };
  onSwipe: (direction: SwipeDirection) => void;
  isTop: boolean;
}

const SPECIALISME_COLORS: Record<string, string> = {
  "Algemeen Tandarts": "bg-blue-500",
  Implantoloog: "bg-violet-500",
  Endodontoloog: "bg-amber-500",
  Orthodontist: "bg-emerald-500",
  Parodontoloog: "bg-rose-500",
  Kaakchirurg: "bg-red-500",
  Kindertandarts: "bg-pink-500",
  Prosthodontist: "bg-indigo-500",
  "Tandarts Gehandicaptenzorg": "bg-teal-500",
  "Cosmetisch Tandarts": "bg-fuchsia-500",
};

const MAANDEN = [
  "jan", "feb", "mrt", "apr", "mei", "jun",
  "jul", "aug", "sep", "okt", "nov", "dec",
];

function formatDate(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const now = new Date();
  const date = new Date(dateStr + "T00:00:00");
  const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return "Vandaag";
  if (diffDays === 1) return "Gisteren";
  if (diffDays < 7) return `${diffDays}d geleden`;
  return `${d} ${MAANDEN[m - 1]} ${y}`;
}

export function SwipeCard({ vacature, onSwipe, isTop }: SwipeCardProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const { cardRef, style, flyClass, likeOpacity, nopeOpacity } = useSwipeGesture({
    onSwipe,
    threshold: 80,
    enabled: isTop,
  });

  const dotColor = SPECIALISME_COLORS[vacature.specialisme] ?? "bg-gray-500";

  return (
    <div
      ref={cardRef}
      className={`absolute inset-0 ${flyClass} ${isTop ? "z-10" : "z-0"}`}
      style={isTop ? style : { transform: "scale(0.95)", opacity: 0.5 }}
    >
      <div className="relative flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-surface-raised shadow-xl">
        {/* Swipe indicators */}
        <div
          className="pointer-events-none absolute left-5 top-6 z-20 rounded-xl border-2 border-like px-4 py-2 text-xl font-black uppercase text-like"
          style={{ opacity: likeOpacity, transform: `rotate(-15deg) scale(${0.8 + likeOpacity * 0.2})` }}
        >
          LIKE
        </div>
        <div
          className="pointer-events-none absolute right-5 top-6 z-20 rounded-xl border-2 border-nope px-4 py-2 text-xl font-black uppercase text-nope"
          style={{ opacity: nopeOpacity, transform: `rotate(15deg) scale(${0.8 + nopeOpacity * 0.2})` }}
        >
          NOPE
        </div>

        {/* Header band */}
        <div className="shrink-0 bg-gradient-to-r from-[#0a1628] to-[#0f2645] px-5 pb-4 pt-5">
          <div className="mb-2 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-white/90">
              <span className={`h-2 w-2 rounded-full ${dotColor}`} />
              {vacature.specialisme}
            </span>
            <span className="text-[11px] text-white/40">{formatDate(vacature.datum)}</span>
          </div>
          <h2 className="text-xl font-extrabold leading-tight text-white">
            {vacature.titel}
          </h2>
          <p className="mt-1 text-sm font-medium text-mint-400/80">{vacature.praktijk}</p>
        </div>

        {/* Scrollable content */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto overscroll-contain px-5 py-4">
          {/* Key details grid */}
          <div className="mb-4 grid grid-cols-2 gap-2">
            <DetailChip icon={MapPin} label={vacature.stad} />
            <DetailChip icon={Clock} label={vacature.uren} />
            <DetailChip icon={Briefcase} label={vacature.dienstverband} />
            {vacature.salarisLabel && vacature.salarisType !== "nvt" && (
              <DetailChip icon={Euro} label={vacature.salarisLabel} highlight />
            )}
            {vacature.afstand !== undefined && (
              <DetailChip icon={Navigation} label={`${Math.round(vacature.afstand)} km`} highlight />
            )}
          </div>

          {/* Beschrijving */}
          <div className="mb-4">
            <h3 className="mb-1.5 text-[11px] font-bold uppercase tracking-widest text-text-muted">
              Over deze vacature
            </h3>
            <p className="text-sm leading-relaxed text-text-secondary">
              {vacature.beschrijving}
            </p>
          </div>

          {/* Eisen */}
          {vacature.eisen.length > 0 && (
            <div className="mb-4">
              <h3 className="mb-2 text-[11px] font-bold uppercase tracking-widest text-text-muted">
                Vereisten
              </h3>
              <ul className="space-y-1.5">
                {vacature.eisen.map((eis, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-text">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-mint-500" />
                    {eis}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Voordelen */}
          {vacature.voordelen.length > 0 && (
            <div className="mb-4">
              <h3 className="mb-2 text-[11px] font-bold uppercase tracking-widest text-text-muted">
                Wat zij bieden
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {vacature.voordelen.map((v, i) => (
                  <span
                    key={i}
                    className="rounded-lg border border-mint-200 bg-mint-50 px-2.5 py-1 text-[11px] font-medium text-mint-700"
                  >
                    {v}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Links */}
          <div className="space-y-2 pb-2">
            {vacature.praktijkWebsite && (
              <a
                href={vacature.praktijkWebsite}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 rounded-xl border border-border bg-surface-muted px-4 py-3 text-sm font-medium text-brand-700 transition-colors active:bg-brand-50"
              >
                <Globe className="h-4 w-4" />
                Website praktijk
                <ExternalLink className="ml-auto h-3.5 w-3.5 text-text-muted" />
              </a>
            )}
            <a
              href={vacature.bronUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 rounded-xl border border-border bg-surface-muted px-4 py-3 text-sm font-medium text-text-secondary transition-colors active:bg-brand-50"
            >
              <Building2 className="h-4 w-4" />
              Originele vacature ({vacature.bron})
              <ExternalLink className="ml-auto h-3.5 w-3.5 text-text-muted" />
            </a>
          </div>
        </div>

        {/* Scroll hint */}
        <div className="pointer-events-none absolute bottom-0 left-0 right-0 flex justify-center bg-gradient-to-t from-surface-raised via-surface-raised/80 to-transparent pb-3 pt-6">
          <ChevronDown className="h-4 w-4 animate-bounce text-text-muted" />
        </div>
      </div>
    </div>
  );
}

function DetailChip({
  icon: Icon,
  label,
  highlight,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  highlight?: boolean;
}) {
  return (
    <div className={`flex items-center gap-2 rounded-xl px-3 py-2.5 text-[12px] font-medium ${
      highlight
        ? "bg-brand-50 text-brand-700"
        : "bg-surface-muted text-text-secondary"
    }`}>
      <Icon className="h-3.5 w-3.5 shrink-0" />
      <span className="truncate">{label}</span>
    </div>
  );
}
