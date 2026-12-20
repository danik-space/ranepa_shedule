import type { SelectItem } from '@/types/schedule';

const STORAGE_KEY = 'ranepa-schedule-selection';

export function readStoredSelection(): Pick<SelectItem, 'oid' | 'type'> | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { oid?: unknown; type?: unknown };
    if (typeof parsed.oid !== 'string' || (parsed.type !== '0' && parsed.type !== '1')) {
      return null;
    }
    return { oid: parsed.oid, type: parsed.type };
  } catch {
    return null;
  }
}

export function writeStoredSelection(item: SelectItem | null) {
  if (typeof window === 'undefined') return;
  if (!item) {
    window.localStorage.removeItem(STORAGE_KEY);
    return;
  }
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ oid: item.oid, type: item.type }));
}

export function findStoredItem(items: SelectItem[]): SelectItem | null {
  const stored = readStoredSelection();
  if (!stored) return null;
  return items.find((item) => item.oid === stored.oid && item.type === stored.type) ?? null;
}
