export type ScheduleView = 'table' | 'list';

const STORAGE_KEY = 'ranepa-schedule-view';

export function isScheduleView(value: unknown): value is ScheduleView {
  return value === 'table' || value === 'list';
}

export function readStoredScheduleView(): ScheduleView | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return isScheduleView(raw) ? raw : null;
  } catch {
    return null;
  }
}

export function writeStoredScheduleView(view: ScheduleView) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEY, view);
}
