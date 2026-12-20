import type { ScheduleItemType, SelectItem } from '@/types/schedule';
import { getWeekRange, getWeekStart, normalizeDateRange, toIsoDate } from '@/lib/date-utils';

export interface ScheduleUrlState {
  oid?: string;
  type?: ScheduleItemType;
  week?: Date;
  from?: Date;
  to?: Date;
}

function parseIsoDate(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }
  date.setHours(0, 0, 0, 0);
  return date;
}

export function readScheduleUrl(search?: string): ScheduleUrlState {
  if (typeof window === 'undefined' && search === undefined) return {};
  const params = new URLSearchParams(search ?? window.location.search);
  const oid = params.get('id')?.trim() || undefined;
  const typeRaw = params.get('type');
  const type = typeRaw === '0' || typeRaw === '1' ? typeRaw : undefined;
  const weekRaw = params.get('week');
  const fromRaw = params.get('from');
  const toRaw = params.get('to');
  const week = weekRaw ? parseIsoDate(weekRaw) ?? undefined : undefined;
  const from = fromRaw ? parseIsoDate(fromRaw) ?? undefined : undefined;
  const to = toRaw ? parseIsoDate(toRaw) ?? undefined : undefined;
  return { oid, type, week, from, to };
}

export function rangeFromUrl(state: ScheduleUrlState = readScheduleUrl()): { from: Date; to: Date } | null {
  if (state.from && state.to) return normalizeDateRange(state.from, state.to);
  if (state.from) return normalizeDateRange(state.from, state.from);
  if (state.week) return getWeekRange(state.week);
  return null;
}

export function findUrlItem(items: SelectItem[]): SelectItem | null {
  const { oid, type } = readScheduleUrl();
  if (!oid || !type) return null;
  return items.find((item) => item.oid === oid && item.type === type) ?? null;
}

export function writeScheduleUrl(
  item: SelectItem | null,
  range: { from: Date; to: Date } | Date | null,
) {
  if (typeof window === 'undefined') return;
  const url = new URL(window.location.href);
  if (item) {
    url.searchParams.set('id', item.oid);
    url.searchParams.set('type', item.type);
  } else {
    url.searchParams.delete('id');
    url.searchParams.delete('type');
  }

  const normalized =
    range instanceof Date
      ? getWeekRange(range)
      : range
        ? normalizeDateRange(range.from, range.to)
        : null;

  if (normalized) {
    url.searchParams.set('from', toIsoDate(normalized.from));
    url.searchParams.set('to', toIsoDate(normalized.to));
    url.searchParams.set('week', toIsoDate(getWeekStart(normalized.from)));
  } else {
    url.searchParams.delete('from');
    url.searchParams.delete('to');
    url.searchParams.delete('week');
  }

  const next = `${url.pathname}${url.search}${url.hash}`;
  const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (next !== current) {
    window.history.replaceState(null, '', next);
  }
}
