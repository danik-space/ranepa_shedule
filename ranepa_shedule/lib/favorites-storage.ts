import type { SelectItem } from '@/types/schedule';

const STORAGE_KEY = 'ranepa-schedule-favorites';

function isSelectItem(value: unknown): value is SelectItem {
  if (typeof value !== 'object' || value === null) return false;
  const item = value as { oid?: unknown; value?: unknown; type?: unknown };
  return (
    typeof item.oid === 'string' &&
    typeof item.value === 'string' &&
    (item.type === '0' || item.type === '1')
  );
}

export function favoriteKey(item: Pick<SelectItem, 'oid' | 'type'>): string {
  return `${item.type}:${item.oid}`;
}

export function readFavorites(): SelectItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    const result: SelectItem[] = [];
    for (const entry of parsed) {
      if (!isSelectItem(entry)) continue;
      const key = favoriteKey(entry);
      if (seen.has(key)) continue;
      seen.add(key);
      result.push({ oid: entry.oid, value: entry.value, type: entry.type });
    }
    return result;
  } catch {
    return [];
  }
}

export function writeFavorites(items: SelectItem[]) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

export function hydrateFavorites(favorites: SelectItem[], items: SelectItem[]): SelectItem[] {
  return favorites.map((favorite) => {
    const match = items.find(
      (item) => item.oid === favorite.oid && item.type === favorite.type,
    );
    return match ?? favorite;
  });
}

export function toggleFavorite(favorites: SelectItem[], item: SelectItem): SelectItem[] {
  const key = favoriteKey(item);
  if (favorites.some((favorite) => favoriteKey(favorite) === key)) {
    return favorites.filter((favorite) => favoriteKey(favorite) !== key);
  }
  return [...favorites, { oid: item.oid, value: item.value, type: item.type }];
}

export function removeFavorite(
  favorites: SelectItem[],
  item: Pick<SelectItem, 'oid' | 'type'>,
): SelectItem[] {
  const key = favoriteKey(item);
  return favorites.filter((favorite) => favoriteKey(favorite) !== key);
}
