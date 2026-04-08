import { SwipeState, DEFAULT_SWIPE_STATE } from "./types";

const STORAGE_KEY = "tb-swipe-v1";

export function loadState(): SwipeState {
  if (typeof window === "undefined") return DEFAULT_SWIPE_STATE;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SWIPE_STATE;
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_SWIPE_STATE, ...parsed };
  } catch {
    return DEFAULT_SWIPE_STATE;
  }
}

export function saveState(state: SwipeState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch { /* quota */ }
}

export function addLiked(state: SwipeState, id: string): SwipeState {
  const next: SwipeState = {
    ...state,
    liked: [...state.liked.filter((x) => x !== id), id],
    dismissed: state.dismissed.filter((x) => x !== id),
  };
  saveState(next);
  return next;
}

export function addDismissed(state: SwipeState, id: string): SwipeState {
  const next: SwipeState = {
    ...state,
    dismissed: [...state.dismissed.filter((x) => x !== id), id],
    liked: state.liked.filter((x) => x !== id),
  };
  saveState(next);
  return next;
}

export function removeLiked(state: SwipeState, id: string): SwipeState {
  const next: SwipeState = {
    ...state,
    liked: state.liked.filter((x) => x !== id),
  };
  saveState(next);
  return next;
}
