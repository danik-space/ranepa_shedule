import type { ScheduleItemType, SelectItem } from '@/types/schedule';
import { getWeekStart, toIsoDate } from '@/lib/date-utils';

export interface ScheduleUrlState {
  oid?: string;
  type?: ScheduleItemType;
  week?: Date;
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
  const week = weekRaw ? parseIsoDate(weekRaw) ?? undefined : undefined;
  return { oid, type, week };
}

export function findUrlItem(items: SelectItem[]): SelectItem | null {
  const { oid, type } = readScheduleUrl();
  if (!oid || !type) return null;
  return items.find((item) => item.oid === oid && item.type === type) ?? null;
}

export function writeScheduleUrl(item: SelectItem | null, week: Date | null) {
  if (typeof window === 'undefined') return;
  const url = new URL(window.location.href);
  if (item) {
    url.searchParams.set('id', item.oid);
    url.searchParams.set('type', item.type);
  } else {
    url.searchParams.delete('id');
    url.searchParams.delete('type');
  }
  if (week) {
    url.searchParams.set('week', toIsoDate(getWeekStart(week)));
  } else {
    url.searchParams.delete('week');
  }
  const next = `${url.pathname}${url.search}${url.hash}`;
  const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (next !== current) {
    window.history.replaceState(null, '', next);
  }
}
