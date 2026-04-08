import { useRef, useCallback, useEffect, useState } from "react";

export type SwipeDirection = "left" | "right";

interface SwipeGestureConfig {
  onSwipe: (direction: SwipeDirection) => void;
  threshold?: number;
  enabled?: boolean;
}

interface SwipeTransform {
  x: number;
  y: number;
  rotate: number;
  opacity: number;
  likeOpacity: number;
  nopeOpacity: number;
  active: boolean;
}

const INITIAL_TRANSFORM: SwipeTransform = {
  x: 0, y: 0, rotate: 0, opacity: 1,
  likeOpacity: 0, nopeOpacity: 0, active: false,
};

export function useSwipeGesture({ onSwipe, threshold = 100, enabled = true }: SwipeGestureConfig) {
  const cardRef = useRef<HTMLDivElement>(null);
  const startX = useRef(0);
  const startY = useRef(0);
  const currentX = useRef(0);
  const isDragging = useRef(false);
  const isScrolling = useRef<boolean | null>(null);
  const [transform, setTransform] = useState<SwipeTransform>(INITIAL_TRANSFORM);
  const [flyOut, setFlyOut] = useState<SwipeDirection | null>(null);

  const resetTransform = useCallback(() => {
    setTransform(INITIAL_TRANSFORM);
    setFlyOut(null);
  }, []);

  const handleStart = useCallback((clientX: number, clientY: number) => {
    if (!enabled) return;
    isDragging.current = true;
    isScrolling.current = null;
    startX.current = clientX;
    startY.current = clientY;
    currentX.current = clientX;
    setTransform((prev) => ({ ...prev, active: true }));
  }, [enabled]);

  const handleMove = useCallback((clientX: number, clientY: number) => {
    if (!isDragging.current || !enabled) return;

    const dx = clientX - startX.current;
    const dy = clientY - startY.current;

    if (isScrolling.current === null) {
      if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 10) {
        isScrolling.current = true;
        isDragging.current = false;
        setTransform(INITIAL_TRANSFORM);
        return;
      }
      if (Math.abs(dx) > 10) {
        isScrolling.current = false;
      }
    }

    if (isScrolling.current) return;

    currentX.current = clientX;
    const progress = Math.min(Math.abs(dx) / threshold, 1);
    const rotate = (dx / window.innerWidth) * 25;
    const likeOpacity = dx > 0 ? progress : 0;
    const nopeOpacity = dx < 0 ? progress : 0;

    setTransform({
      x: dx,
      y: dy * 0.3,
      rotate,
      opacity: 1,
      likeOpacity,
      nopeOpacity,
      active: true,
    });
  }, [enabled, threshold]);

  const handleEnd = useCallback(() => {
    if (!isDragging.current || isScrolling.current) {
      isDragging.current = false;
      return;
    }
    isDragging.current = false;

    const dx = currentX.current - startX.current;
    if (Math.abs(dx) >= threshold) {
      const dir: SwipeDirection = dx > 0 ? "right" : "left";
      setFlyOut(dir);
      setTimeout(() => {
        onSwipe(dir);
        resetTransform();
      }, 350);
    } else {
      setTransform(INITIAL_TRANSFORM);
    }
  }, [threshold, onSwipe, resetTransform]);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;

    const onTouchStart = (e: TouchEvent) => {
      const t = e.touches[0];
      handleStart(t.clientX, t.clientY);
    };
    const onTouchMove = (e: TouchEvent) => {
      if (isScrolling.current === false) {
        e.preventDefault();
      }
      const t = e.touches[0];
      handleMove(t.clientX, t.clientY);
    };
    const onTouchEnd = () => handleEnd();

    const onMouseDown = (e: MouseEvent) => handleStart(e.clientX, e.clientY);
    const onMouseMove = (e: MouseEvent) => {
      if (isDragging.current && isScrolling.current === false) {
        e.preventDefault();
      }
      handleMove(e.clientX, e.clientY);
    };
    const onMouseUp = () => handleEnd();

    el.addEventListener("touchstart", onTouchStart, { passive: true });
    el.addEventListener("touchmove", onTouchMove, { passive: false });
    el.addEventListener("touchend", onTouchEnd, { passive: true });
    el.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);

    return () => {
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchmove", onTouchMove);
      el.removeEventListener("touchend", onTouchEnd);
      el.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    };
  }, [handleStart, handleMove, handleEnd]);

  const style: React.CSSProperties = flyOut
    ? {}
    : {
        transform: `translate(${transform.x}px, ${transform.y}px) rotate(${transform.rotate}deg)`,
        transition: transform.active ? "none" : "transform 0.35s cubic-bezier(0.22,1,0.36,1)",
      };

  const flyClass = flyOut === "right"
    ? "animate-fly-right"
    : flyOut === "left"
      ? "animate-fly-left"
      : "";

  return {
    cardRef,
    style,
    flyClass,
    likeOpacity: transform.likeOpacity,
    nopeOpacity: transform.nopeOpacity,
    resetTransform,
  };
}
