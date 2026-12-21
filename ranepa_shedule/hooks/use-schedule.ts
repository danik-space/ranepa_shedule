'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { SelectItem, Lesson } from '@/types/schedule';
import {
  formatDate,
  getCurrentWeekRange,
  getWeekDates,
  getWeekStart,
  getWeeksInRange,
  isFullWeekRange,
  isIsoDateInRange,
  isSameDay,
  normalizeDateRange,
  shiftDateRange,
} from '@/lib/date-utils';
import { fetchScheduleRaw, fetchSelectItems } from '@/lib/schedule-api';
import { parseApiSchedule } from '@/lib/schedule-parser';
import { findStoredItem, writeStoredSelection } from '@/lib/selection-storage';
import { findUrlItem, rangeFromUrl, writeScheduleUrl } from '@/lib/schedule-url';

function dayIndexForRange(range: { from: Date; to: Date }, lessons: Lesson[]): number {
  const today = new Date();
  if (isFullWeekRange(range) && isSameDay(range.from, getWeekStart(today))) {
    return today.getDay() === 0 ? 6 : today.getDay() - 1;
  }
  const firstBusy = lessons.find((lesson) => isIsoDateInRange(lesson.date, range));
  return firstBusy?.dayOfWeek ?? 0;
}

export function useSchedule() {
  const [allItems, setAllItems] = useState<SelectItem[]>([]);
  const [itemsLoading, setItemsLoading] = useState(true);
  const [itemsError, setItemsError] = useState<string | null>(null);
  const [selectedItem, setSelectedItem] = useState<SelectItem | null>(null);

  const [dateRange, setDateRange] = useState<{ from: Date; to: Date }>(getCurrentWeekRange);
  const [scheduleData, setScheduleData] = useState<Lesson[]>([]);
  const [activeDayIndex, setActiveDayIndex] = useState(() => {
    const d = new Date().getDay();
    return d === 0 ? 6 : d - 1;
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedItemRef = useRef(selectedItem);
  const dateRangeRef = useRef(dateRange);
  const pickFirstBusyDayRef = useRef(false);
  const restoredSelectionRef = useRef(false);
  const handleSelectItemRef = useRef<(item: SelectItem | null) => void>(() => {});

  useEffect(() => {
    selectedItemRef.current = selectedItem;
  }, [selectedItem]);

  useEffect(() => {
    dateRangeRef.current = dateRange;
  }, [dateRange]);

  useEffect(() => {
    let cancelled = false;
    fetchSelectItems()
      .then((items) => {
        if (cancelled) return;
        setAllItems(items);
        if (!restoredSelectionRef.current) {
          restoredSelectionRef.current = true;
          const urlRange = rangeFromUrl() ?? getCurrentWeekRange();
          dateRangeRef.current = urlRange;
          setDateRange(urlRange);
          const restored = findUrlItem(items) ?? findStoredItem(items);
          if (restored) handleSelectItemRef.current(restored);
          else writeScheduleUrl(null, urlRange);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setAllItems([]);
          setItemsError(err instanceof Error ? err.message : 'Не удалось загрузить список');
        }
      })
      .finally(() => {
        if (!cancelled) setItemsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const loadSchedule = useCallback(() => {
    const item = selectedItemRef.current;
    if (!item) return;

    const range = dateRangeRef.current;
    const weeks = getWeeksInRange(range.from, range.to);
    setLoading(true);
    setError(null);

    Promise.all(
      weeks.map(async (weekStart) => {
        const dates = getWeekDates(weekStart);
        const data = await fetchScheduleRaw(item, formatDate(dates[0]), formatDate(dates[6]));
        return parseApiSchedule(data, dates[0], dates[6]);
      }),
    )
      .then((chunks) => {
        const lessons = chunks
          .flat()
          .filter((lesson) => isIsoDateInRange(lesson.date, range));
        setScheduleData(lessons);
        if (pickFirstBusyDayRef.current) {
          pickFirstBusyDayRef.current = false;
          setActiveDayIndex(dayIndexForRange(range, lessons));
        }
      })
      .catch((err: unknown) => {
        setScheduleData([]);
        setError(err instanceof Error ? err.message : 'Не удалось загрузить расписание');
      })
      .finally(() => setLoading(false));
  }, []);

  const applyRange = useCallback(
    (range: { from: Date; to: Date }, pickBusyDay: boolean) => {
      const next = normalizeDateRange(range.from, range.to);
      dateRangeRef.current = next;
      setDateRange(next);
      writeScheduleUrl(selectedItemRef.current, next);
      if (pickBusyDay) pickFirstBusyDayRef.current = true;
      if (isFullWeekRange(next)) {
        const today = new Date();
        setActiveDayIndex(
          isSameDay(next.from, getWeekStart(today))
            ? today.getDay() === 0
              ? 6
              : today.getDay() - 1
            : 0,
        );
      }
      if (selectedItemRef.current) loadSchedule();
    },
    [loadSchedule],
  );

  const handleSelectItem = useCallback((item: SelectItem | null) => {
    setSelectedItem(item);
    selectedItemRef.current = item;
    writeStoredSelection(item);
    writeScheduleUrl(item, dateRangeRef.current);
    if (!item) {
      setScheduleData([]);
      setError(null);
      return;
    }
    pickFirstBusyDayRef.current = true;
    loadSchedule();
  }, [loadSchedule]);

  useEffect(() => {
    handleSelectItemRef.current = handleSelectItem;
  }, [handleSelectItem]);

  const handleSetDateRange = useCallback(
    (range: { from: Date; to: Date } | null) => {
      if (!range) return;
      applyRange(range, true);
    },
    [applyRange],
  );

  const handleQuickSelect = useCallback(
    (type: 'thisWeek' | 'nextWeek') => {
      const weekStart = getWeekStart(new Date());
      if (type === 'nextWeek') {
        weekStart.setDate(weekStart.getDate() + 7);
      }
      applyRange({ from: weekStart, to: getWeekDates(weekStart)[6] }, true);
    },
    [applyRange],
  );

  const handleRangeShift = useCallback(
    (dir: number) => {
      applyRange(shiftDateRange(dateRangeRef.current, dir), true);
    },
    [applyRange],
  );

  const handleToday = useCallback(() => {
    applyRange(getCurrentWeekRange(), false);
    const today = new Date();
    setActiveDayIndex(today.getDay() === 0 ? 6 : today.getDay() - 1);
  }, [applyRange]);

  const handleDayChange = useCallback((idx: number) => {
    setActiveDayIndex(idx);
  }, []);

  return {
    allItems,
    itemsLoading,
    itemsError,
    selectedItem,
    handleSelectItem,
    dateRange,
    selectedWeek: getWeekStart(dateRange.from),
    activeDayIndex,
    scheduleData,
    loading,
    error,
    handleSetDateRange,
    handleQuickSelect,
    handleRangeShift,
    handleToday,
    handleDayChange,
    reload: loadSchedule,
  };
}
