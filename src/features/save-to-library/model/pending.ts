import {
  LIBRARY_LISTS,
  type LibraryItemRef,
} from "@/core/domain/entities/library";

/**
 * What a signed-out visitor asked to save, kept across the Google sign-in
 * round trip so it can be saved once they're back.
 */
type PendingItem = LibraryItemRef & { name: string; savedAt: number };

const KEY = "bibliopedia:pending-library-item";
/** Older requests are dropped: the visitor has likely moved on. */
const MAX_AGE_MS = 15 * 60 * 1000;

export function rememberPendingItem(item: LibraryItemRef & { name: string }) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...item, savedAt: Date.now() }));
  } catch {
    // Storage can be unavailable (private mode); the item just won't be saved.
  }
}

export function peekPendingItem(): PendingItem | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const item = JSON.parse(raw) as PendingItem;
    const valid =
      LIBRARY_LISTS.includes(item.list) &&
      typeof item.targetId === "string" &&
      Date.now() - item.savedAt < MAX_AGE_MS;
    if (!valid) localStorage.removeItem(KEY);
    return valid ? item : null;
  } catch {
    return null;
  }
}

/** Reads and forgets the pending item, so it's saved at most once. */
export function takePendingItem(): PendingItem | null {
  const item = peekPendingItem();
  try {
    localStorage.removeItem(KEY);
  } catch {}
  return item;
}
