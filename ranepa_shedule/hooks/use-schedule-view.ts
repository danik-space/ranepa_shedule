'use client';

import { useCallback, useSyncExternalStore } from 'react';
import { isFullWeekRange } from '@/lib/date-utils';
import {
  isScheduleView,
  readStoredScheduleView,
  writeStoredScheduleView,
  type ScheduleView,
} from '@/lib/schedule-view-storage';

const VIEW_EVENT = 'ranepa-schedule-view';

function subscribe(onStoreChange: () => void) {
  window.addEventListener('storage', onStoreChange);
  window.addEventListener(VIEW_EVENT, onStoreChange);
  return () => {
    window.removeEventListener('storage', onStoreChange);
    window.removeEventListener(VIEW_EVENT, onStoreChange);
  };
}

function getSnapshot() {
  return readStoredScheduleView() ?? '';
}

function getServerSnapshot() {
  return '';
}

export function defaultScheduleView(
  dateRange: { from: Date; to: Date } | null,
): ScheduleView {
  if (dateRange && isFullWeekRange(dateRange)) return 'table';
  return 'list';
}

export function useScheduleView(dateRange: { from: Date; to: Date } | null) {
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const stored = isScheduleView(raw) ? raw : null;
  const view = stored ?? defaultScheduleView(dateRange);

  const setView = useCallback((next: ScheduleView) => {
    writeStoredScheduleView(next);
    window.dispatchEvent(new Event(VIEW_EVENT));
  }, []);

  return { view, setView };
}
