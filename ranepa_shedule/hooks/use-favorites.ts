'use client';

import { useCallback, useMemo, useSyncExternalStore } from 'react';
import type { SelectItem } from '@/types/schedule';
import {
  favoriteKey,
  hydrateFavorites,
  readFavorites,
  removeFavorite,
  toggleFavorite,
  writeFavorites,
} from '@/lib/favorites-storage';

const FAVORITES_EVENT = 'ranepa-schedule-favorites';

function subscribe(onStoreChange: () => void) {
  window.addEventListener('storage', onStoreChange);
  window.addEventListener(FAVORITES_EVENT, onStoreChange);
  return () => {
    window.removeEventListener('storage', onStoreChange);
    window.removeEventListener(FAVORITES_EVENT, onStoreChange);
  };
}

function getSnapshot() {
  return JSON.stringify(readFavorites());
}

function getServerSnapshot() {
  return '[]';
}

function parseFavorites(raw: string): SelectItem[] {
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SelectItem[]) : [];
  } catch {
    return [];
  }
}

function persist(next: SelectItem[]) {
  writeFavorites(next);
  window.dispatchEvent(new Event(FAVORITES_EVENT));
}

export function useFavorites(items: SelectItem[]) {
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const stored = useMemo(() => parseFavorites(raw), [raw]);
  const favorites = useMemo(
    () => (items.length === 0 ? stored : hydrateFavorites(stored, items)),
    [items, stored],
  );

  const isFavorite = useCallback(
    (item: SelectItem | null) => {
      if (!item) return false;
      const key = favoriteKey(item);
      return favorites.some((favorite) => favoriteKey(favorite) === key);
    },
    [favorites],
  );

  const toggle = useCallback((item: SelectItem) => {
    persist(toggleFavorite(readFavorites(), item));
  }, []);

  const remove = useCallback((item: Pick<SelectItem, 'oid' | 'type'>) => {
    persist(removeFavorite(readFavorites(), item));
  }, []);

  return { favorites, isFavorite, toggle, remove };
}
