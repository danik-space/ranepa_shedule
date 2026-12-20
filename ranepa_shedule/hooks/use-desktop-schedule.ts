'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { SelectItem, Lesson } from '@/types/schedule';
import {
  formatDate,
  getCurrentWeekRange,
  getWeekDates,
  getWeekRange,
  getWeekStart,
  getWeeksInRange,
  weekKey,
} from '@/lib/date-utils';
import { fetchScheduleRaw, fetchSelectItems } from '@/lib/schedule-api';
import { parseApiSchedule } from '@/lib/schedule-parser';
import { findStoredItem, writeStoredSelection } from '@/lib/selection-storage';
import { findUrlItem, readScheduleUrl, writeScheduleUrl } from '@/lib/schedule-url';

export function useDesktopSchedule() {
  const [allItems, setAllItems] = useState<SelectItem[]>([]);
  const [itemsLoading, setItemsLoading] = useState(true);
  const [itemsError, setItemsError] = useState<string | null>(null);
  const [selectedItem, setSelectedItem] = useState<SelectItem | null>(null);

  const [dateRange, setDateRange] = useState<{ from: Date; to: Date } | null>(getCurrentWeekRange);
  const [scheduleByWeek, setScheduleByWeek] = useState<Record<string, Lesson[]>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedItemRef = useRef(selectedItem);
  const dateRangeRef = useRef(dateRange);
  const scheduleByWeekRef = useRef(scheduleByWeek);
  const restoredSelectionRef = useRef(false);
  const handleSelectItemRef = useRef<(item: SelectItem | null) => void>(() => {});

  useEffect(() => {
    selectedItemRef.current = selectedItem;
  }, [selectedItem]);

  useEffect(() => {
    dateRangeRef.current = dateRange;
  }, [dateRange]);

  useEffect(() => {
    scheduleByWeekRef.current = scheduleByWeek;
  }, [scheduleByWeek]);

  useEffect(() => {
    let cancelled = false;
    fetchSelectItems()
      .then((items) => {
        if (cancelled) return;
        setAllItems(items);
        if (!restoredSelectionRef.current) {
          restoredSelectionRef.current = true;
          const urlWeek = readScheduleUrl().week;
          if (urlWeek) {
            const range = getWeekRange(urlWeek);
            dateRangeRef.current = range;
            setDateRange(range);
          }
          const restored = findUrlItem(items) ?? findStoredItem(items);
          if (restored) handleSelectItemRef.current(restored);
          else writeScheduleUrl(null, dateRangeRef.current?.from ?? null);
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

  const loadWeeks = useCallback(async (range: { from: Date; to: Date }, force = false) => {
    const item = selectedItemRef.current;
    if (!item) return;

    const weeks = getWeeksInRange(range.from, range.to);
    const cached = scheduleByWeekRef.current;
    const pending = force
      ? weeks
      : weeks.filter((weekStart) => cached[weekKey(weekStart)] === undefined);

    if (pending.length === 0) return;

    setLoading(true);
    setError(null);

    const results = await Promise.all(
      pending.map(async (weekStart) => {
        const key = weekKey(weekStart);
        const dates = getWeekDates(weekStart);
        try {
          const data = await fetchScheduleRaw(item, formatDate(dates[0]), formatDate(dates[6]));
          return { key, lessons: parseApiSchedule(data, dates[0], dates[6]), ok: true as const };
        } catch {
          return { key, lessons: [] as Lesson[], ok: false as const };
        }
      }),
    );

    const failed = results.some((result) => !result.ok);
    setScheduleByWeek((prev) => {
      const next = { ...prev };
      results.forEach((result) => {
        next[result.key] = result.lessons;
      });
      return next;
    });
    if (failed) {
      setError('Не удалось загрузить часть недель. Попробуйте ещё раз.');
    }
    setLoading(false);
  }, []);

  const handleSelectItem = useCallback((item: SelectItem | null) => {
    setSelectedItem(item);
    selectedItemRef.current = item;
    writeStoredSelection(item);
    writeScheduleUrl(item, dateRangeRef.current?.from ?? null);
    setScheduleByWeek({});
    scheduleByWeekRef.current = {};
    setError(null);

    if (!item) return;

    const range = dateRangeRef.current ?? getCurrentWeekRange();
    setDateRange(range);
    dateRangeRef.current = range;
    void loadWeeks(range, true);
  }, [loadWeeks]);

  useEffect(() => {
    handleSelectItemRef.current = handleSelectItem;
  }, [handleSelectItem]);

  const handleSetDateRange = useCallback((range: { from: Date; to: Date } | null) => {
    const next = range ? getWeekRange(range.from) : null;
    setDateRange(next);
    dateRangeRef.current = next;
    writeScheduleUrl(selectedItemRef.current, next?.from ?? null);
    if (!next || !selectedItemRef.current) return;
    void loadWeeks(next);
  }, [loadWeeks]);

  const handleQuickSelect = useCallback((type: 'thisWeek' | 'nextWeek') => {
    const weekStart = getWeekStart(new Date());
    if (type === 'nextWeek') {
      weekStart.setDate(weekStart.getDate() + 7);
    }
    const range = { from: weekStart, to: getWeekDates(weekStart)[6] };
    handleSetDateRange(range);
  }, [handleSetDateRange]);

  const handleWeekShift = useCallback((dir: number) => {
    const current = dateRangeRef.current ?? getCurrentWeekRange();
    const from = getWeekStart(current.from);
    from.setDate(from.getDate() + dir * 7);
    handleSetDateRange({ from, to: getWeekDates(from)[6] });
  }, [handleSetDateRange]);

  const handleToday = useCallback(() => {
    handleSetDateRange(getCurrentWeekRange());
  }, [handleSetDateRange]);

  const reload = useCallback(() => {
    const range = dateRangeRef.current;
    if (!range) return;
    void loadWeeks(range, true);
  }, [loadWeeks]);

  return {
    allItems,
    itemsLoading,
    itemsError,
    selectedItem,
    handleSelectItem,
    dateRange,
    handleSetDateRange,
    scheduleByWeek,
    loading,
    error,
    handleQuickSelect,
    handleWeekShift,
    handleToday,
    reload,
  };
}
