"use client";

import { useState, useRef, useCallback } from "react";
import {
  MapPin,
  Clock,
  Briefcase,
  Euro,
  Navigation,
  ExternalLink,
  Globe,
  Building2,
  Heart,
  Trash2,
} from "lucide-react";
import { Vacature } from "@/lib/types";

interface LikedListProps {
  vacatures: (Vacature & { afstand?: number })[];
  onRemove: (id: string) => void;
}

export function LikedList({ vacatures, onRemove }: LikedListProps) {
  if (vacatures.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center px-8 text-center">
        <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-surface-muted">
          <Heart className="h-10 w-10 text-text-muted" />
        </div>
        <h2 className="mb-2 text-xl font-bold text-text">Nog geen likes</h2>
        <p className="text-sm text-text-muted">
          Swipe naar rechts op vacatures die je aanspreken. Ze verschijnen hier.
        </p>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto overscroll-contain">
      <div className="px-4 pb-6 pt-4">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-text">
            Mijn likes
            <span className="ml-2 rounded-full bg-like/10 px-2.5 py-0.5 text-sm text-like">
              {vacatures.length}
            </span>
          </h2>
        </div>
        <p className="mb-5 text-xs text-text-muted">Swipe naar links om te verwijderen</p>
        <div className="space-y-3">
          {vacatures.map((v) => (
            <LikedCard key={v.id} vacature={v} onRemove={() => onRemove(v.id)} />
          ))}
        </div>
      </div>
    </div>
  );
}

function LikedCard({
  vacature,
  onRemove,
}: {
  vacature: Vacature & { afstand?: number };
  onRemove: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const startX = useRef(0);
  const currentX = useRef(0);
  const dragging = useRef(false);
  const isVertical = useRef<boolean | null>(null);
  const [offsetX, setOffsetX] = useState(0);
  const [removing, setRemoving] = useState(false);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    const t = e.touches[0];
    startX.current = t.clientX;
    currentX.current = t.clientX;
    dragging.current = true;
    isVertical.current = null;
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (!dragging.current) return;
    const t = e.touches[0];
    const dx = t.clientX - startX.current;

    if (isVertical.current === null) {
      const absDy = Math.abs(t.clientY - startX.current);
      if (Math.abs(dx) > 10) isVertical.current = false;
      else if (absDy > 10) { isVertical.current = true; dragging.current = false; return; }
    }

    if (dx > 0) {
      setOffsetX(0);
      return;
    }
    currentX.current = t.clientX;
    setOffsetX(dx);
  }, []);

  const handleTouchEnd = useCallback(() => {
    if (!dragging.current) return;
    dragging.current = false;
    if (offsetX < -80) {
      setRemoving(true);
      setOffsetX(-400);
      setTimeout(onRemove, 300);
    } else {
      setOffsetX(0);
    }
  }, [offsetX, onRemove]);

  const deleteProgress = Math.min(Math.abs(offsetX) / 80, 1);

  return (
    <div className="relative overflow-hidden rounded-2xl">
      {/* Delete background */}
      <div
        className="absolute inset-0 flex items-center justify-end rounded-2xl bg-nope px-6"
        style={{ opacity: deleteProgress }}
      >
        <Trash2 className="h-5 w-5 text-white" />
      </div>

      <div
        ref={cardRef}
        className="relative rounded-2xl border border-border bg-surface-raised shadow-sm"
        style={{
          transform: `translateX(${offsetX}px)`,
          transition: dragging.current ? "none" : "transform 0.3s ease",
          opacity: removing ? 0 : 1,
        }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <button
          onClick={() => setExpanded(!expanded)}
          className="w-full p-4 text-left"
        >
          <div className="mb-1 flex items-center justify-between">
            <span className="text-[11px] font-semibold text-brand-600">{vacature.specialisme}</span>
            {vacature.afstand !== undefined && (
              <span className="text-[11px] text-text-muted">
                {Math.round(vacature.afstand)} km
              </span>
            )}
          </div>
          <h3 className="text-base font-bold text-text">{vacature.titel}</h3>
          <p className="text-sm text-text-secondary">{vacature.praktijk}</p>
          <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[12px] text-text-muted">
            <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{vacature.stad}</span>
            <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{vacature.uren}</span>
            <span className="flex items-center gap-1"><Briefcase className="h-3 w-3" />{vacature.dienstverband}</span>
            {vacature.salarisLabel && vacature.salarisType !== "nvt" && (
              <span className="flex items-center gap-1 font-semibold text-brand-600">
                <Euro className="h-3 w-3" />{vacature.salarisLabel}
              </span>
            )}
          </div>
        </button>

        {expanded && (
          <div className="animate-fade-in border-t border-border-light px-4 pb-4 pt-3">
            <p className="mb-3 text-sm leading-relaxed text-text-secondary">{vacature.beschrijving}</p>
            <div className="space-y-2">
              {vacature.praktijkWebsite && (
                <a
                  href={vacature.praktijkWebsite}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 rounded-xl border border-border bg-surface-muted px-4 py-3 text-sm font-medium text-brand-700 active:bg-brand-50"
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
                className="flex items-center gap-2 rounded-xl border border-border bg-surface-muted px-4 py-3 text-sm font-medium text-text-secondary active:bg-brand-50"
              >
                <Building2 className="h-4 w-4" />
                Vacature bekijken
                <ExternalLink className="ml-auto h-3.5 w-3.5 text-text-muted" />
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
