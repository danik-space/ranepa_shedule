'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { SelectItem, Lesson } from '@/types/schedule';
import { getWeekStart, getWeekDates, getWeekRange, formatDate } from '@/lib/date-utils';
import { fetchScheduleRaw, fetchSelectItems } from '@/lib/schedule-api';
import { parseApiSchedule } from '@/lib/schedule-parser';
import { findStoredItem, writeStoredSelection } from '@/lib/selection-storage';
import { findUrlItem, rangeFromUrl, writeScheduleUrl } from '@/lib/schedule-url';

export function useSchedule() {
  const [allItems, setAllItems] = useState<SelectItem[]>([]);
  const [itemsLoading, setItemsLoading] = useState(true);
  const [itemsError, setItemsError] = useState<string | null>(null);
  const [selectedItem, setSelectedItem] = useState<SelectItem | null>(null);

  const [selectedWeek, setSelectedWeek] = useState<Date>(getWeekStart(new Date()));
  const [scheduleData, setScheduleData] = useState<Lesson[]>([]);
  const [activeDayIndex, setActiveDayIndex] = useState(() => {
    const d = new Date().getDay();
    return d === 0 ? 6 : d - 1;
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedItemRef = useRef(selectedItem);
  const weekRef = useRef(selectedWeek);
  const pickFirstBusyDayRef = useRef(false);
  const restoredSelectionRef = useRef(false);
  const handleSelectItemRef = useRef<(item: SelectItem | null) => void>(() => {});

  useEffect(() => {
    selectedItemRef.current = selectedItem;
  }, [selectedItem]);

  useEffect(() => {
    weekRef.current = selectedWeek;
  }, [selectedWeek]);

  useEffect(() => {
    let cancelled = false;
    fetchSelectItems()
      .then((items) => {
        if (cancelled) return;
        setAllItems(items);
        if (!restoredSelectionRef.current) {
          restoredSelectionRef.current = true;
          const urlRange = rangeFromUrl();
          const urlWeek = urlRange?.from;
          if (urlWeek) {
            const weekStart = getWeekStart(urlWeek);
            weekRef.current = weekStart;
            setSelectedWeek(weekStart);
            const today = new Date();
            const currentWeek = getWeekStart(today);
            setActiveDayIndex(
              weekStart.getTime() === currentWeek.getTime()
                ? today.getDay() === 0
                  ? 6
                  : today.getDay() - 1
                : 0,
            );
            if (weekStart.getTime() !== currentWeek.getTime()) {
              pickFirstBusyDayRef.current = true;
            }
          }
          const restored = findUrlItem(items) ?? findStoredItem(items);
          if (restored) handleSelectItemRef.current(restored);
          else writeScheduleUrl(null, urlRange ?? getWeekRange(weekRef.current));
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

    const week = weekRef.current;
    const dates = getWeekDates(week);
    setLoading(true);
    setError(null);

    fetchScheduleRaw(item, formatDate(dates[0]), formatDate(dates[6]))
      .then((data) => {
        const lessons = parseApiSchedule(data, dates[0], dates[6]);
        setScheduleData(lessons);
        if (pickFirstBusyDayRef.current) {
          pickFirstBusyDayRef.current = false;
          const firstBusyDay = lessons[0]?.dayOfWeek;
          if (firstBusyDay !== undefined) setActiveDayIndex(firstBusyDay);
        }
      })
      .catch((err: unknown) => {
        setScheduleData([]);
        setError(err instanceof Error ? err.message : 'Не удалось загрузить расписание');
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSelectItem = useCallback((item: SelectItem | null) => {
    setSelectedItem(item);
    selectedItemRef.current = item;
    writeStoredSelection(item);
    writeScheduleUrl(item, getWeekRange(weekRef.current));
    const today = new Date();
    const currentWeek = getWeekStart(today);
    const viewingCurrentWeek = weekRef.current.getTime() === currentWeek.getTime();
    setActiveDayIndex(
      viewingCurrentWeek ? (today.getDay() === 0 ? 6 : today.getDay() - 1) : 0,
    );
    if (!item) {
      setScheduleData([]);
      setError(null);
      return;
    }
    loadSchedule();
  }, [loadSchedule]);

  useEffect(() => {
    handleSelectItemRef.current = handleSelectItem;
  }, [handleSelectItem]);

  const handleWeekChange = useCallback((dir: number) => {
    const next = new Date(selectedWeek);
    next.setDate(selectedWeek.getDate() + dir * 7);
    weekRef.current = next;
    setSelectedWeek(next);
    writeScheduleUrl(selectedItemRef.current, getWeekRange(next));
    pickFirstBusyDayRef.current = true;
    setActiveDayIndex(0);
    if (selectedItem) loadSchedule();
  }, [selectedWeek, selectedItem, loadSchedule]);

  const handleToday = useCallback(() => {
    const today = new Date();
    const weekStart = getWeekStart(today);
    const dayIdx = today.getDay() === 0 ? 6 : today.getDay() - 1;
    weekRef.current = weekStart;
    setSelectedWeek(weekStart);
    writeScheduleUrl(selectedItemRef.current, getWeekRange(weekStart));
    setActiveDayIndex(dayIdx);
    if (selectedItem) loadSchedule();
  }, [selectedItem, loadSchedule]);

  const handleDayChange = useCallback((idx: number) => {
    setActiveDayIndex(idx);
  }, []);

  return {
    allItems,
    itemsLoading,
    itemsError,
    selectedItem,
    handleSelectItem,
    selectedWeek,
    activeDayIndex,
    scheduleData,
    loading,
    error,
    handleWeekChange,
    handleToday,
    handleDayChange,
    reload: loadSchedule,
  };
}
