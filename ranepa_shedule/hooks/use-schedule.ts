'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { SelectItem, Lesson } from '@/types/schedule';
import { getWeekStart, getWeekDates, formatDate } from '@/lib/date-utils';

// ---------- debounce ----------
function useDebounce<T>(value: T, delay: number): T {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return v;
}

// ---------- маппинг API → Lesson с фильтром по неделе ----------
function parseApiSchedule(raw: unknown, weekStart: Date, weekEnd: Date): Lesson[] {
  if (!Array.isArray(raw)) return [];

  const ws = new Date(weekStart);
  ws.setHours(0, 0, 0, 0);
  const we = new Date(weekEnd);
  we.setHours(23, 59, 59, 999);
  // Важно: создаём NEW объекты, не мутируем переданные (иначе ломаем weekDates в schedule-content)

  return raw
    .filter((e: Record<string, unknown>) => typeof e === 'object' && e !== null)
    .map((entry: Record<string, unknown>, idx: number) => {
      const xdt   = String(entry.xdt ?? '');          // "2026-09-04 00:00:00.000"
      const nf    = String(entry.nf ?? '');            // "08:00"
      const kf    = String(entry.kf ?? '');            // "09:30"
      const room  = String(entry.number ?? '');        // "П8-214"
      const group = String(entry.group ?? '');
      const subj  = String(entry.subject ?? '');
      const typeR = String(entry.type ?? 'Прак');

      // день недели: 0=ПН … 6=ВС
      let dow = 0;
      if (xdt) {
        try {
          const d = new Date(xdt);
          dow = d.getDay() === 0 ? 6 : d.getDay() - 1;
        } catch { /* 0 */ }
      }

      let lt: Lesson['type'] = 'prac';
      let fullTypeName = 'Практика';
      let teacherName = String(entry.teacher ?? '');  // для группы — ФИО из API
      let groupName = '';
      let typeOnly = '';

      if (typeR.includes(',')) {
        // Ответ группы: type = "Лек, Гб-320" →teacher=ФИО, group=Гб-320
        const parts = typeR.split(',').map((s: string) => s.trim());
        typeOnly = parts[0];
        groupName = parts[1] ?? '';
      } else {
        typeOnly = typeR;
        groupName = group;  // для преподавателя — название группы
      }

      if (typeR.startsWith('Лек')) { lt = 'lec'; fullTypeName = 'Лекция'; }
      else if (typeR.startsWith('Лаб')) { lt = 'lab'; fullTypeName = 'Лабораторная'; }

      return {
        id: `api-${idx}`,
        lessonNumber: idx + 1,
        startTime: nf,
        endTime: kf,
        subject: subj,
        type: lt,
        typeName: fullTypeName,
        teacher: teacherName,   // для группы — ФИО преподавателя из API
        room,
        group: groupName,      // для преподавателя — название группы
        building: '',
        dayOfWeek: dow,
        // храним дату для фильтрации
        _date: xdt,
      } as Lesson & { _date: string };
    })
    // Фильтруем: только пары в выбранной неделе
    .filter((l: Lesson & { _date: string }) => {
      if (!l._date) return false;
      const lessonDate = new Date(l._date);
      return lessonDate >= ws && lessonDate <= we;
    }) as Lesson[];
}

// ---------- хук ----------
export function useSchedule() {
  // поиск
  const [allItems, setAllItems] = useState<SelectItem[]>([]);
  const [itemsLoading, setItemsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState<SelectItem[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [selectedItem, setSelectedItem] = useState<SelectItem | null>(null);

  // расписание
  const [selectedWeek, setSelectedWeek] = useState<Date>(getWeekStart(new Date()));
  const [scheduleData, setScheduleData] = useState<Lesson[]>([]);
  const [activeDayIndex, setActiveDayIndex] = useState(() => {
    const d = new Date().getDay();
    return d === 0 ? 6 : d - 1; // 0=ПН … 6=ВС
  });
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const debouncedSearch = useDebounce(searchTerm, 200);

  // ref = актуальная неделя (читается при loadSchedule)
  // Обновляем синхронно в handleWeekChange / handleSelectItem / handleToday
  const weekRef = useRef(selectedWeek);

  // ── загрузка списка групп/преподавателей ──
  useEffect(() => {
    let cancelled = false;
    setItemsLoading(true);
    fetch('/api/schedule?endpoint=teacher/teachersAndGroupsList', { method: 'GET' })
      .then(async (r) => {
        if (r.ok) { const d = await r.json(); if (Array.isArray(d) && !cancelled) setAllItems(d); }
      })
      .catch(() => {})
      .finally(() => { if (!cancelled) setItemsLoading(false); });
    return () => { cancelled = true; };
  }, []);

  // ── фильтрация поиска ──
  useEffect(() => {
    if (!debouncedSearch.trim() || allItems.length === 0) { setSearchResults([]); return; }
    const term = debouncedSearch.toLowerCase().trim();
    setSearchResults(allItems.filter((i) => i.value.toLowerCase().includes(term)).slice(0, 10));
  }, [debouncedSearch, allItems]);

  // ── загрузка расписания ──
  const loadSchedule = useCallback(() => {
    const item = selectedItem;
    const week = weekRef.current;
    if (!item) return;

    setLoading(true);
    const dates = getWeekDates(week);
    const db = formatDate(dates[0]);
    const de = formatDate(dates[6]);
    const ep = item.type === '0' ? 'group/getSchedule' : 'teacher/getSchedule';
    const body = `id=${item.oid}&dateBegin=${db}&dateEnd=${de}`;

    fetch(`/api/schedule?endpoint=${ep}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    })
      .then(async (r) => {
        if (r.ok) {
          const data = await r.json();
          const lessons = parseApiSchedule(data, dates[0], dates[6]);
          setScheduleData(lessons.length > 0 ? lessons : []);
        } else {
          setScheduleData([]);
        }
      })
      .catch(() => setScheduleData([]))
      .finally(() => setLoading(false));
  }, [selectedItem]);

  // ── выбор элемента ──
  const handleSelectItem = useCallback((item: SelectItem) => {
    setSelectedItem(item);
    setSearchTerm(item.value);        // ← остаётся в поле поиска
    setShowResults(false);
    setHasSearched(true);
    setActiveDayIndex(0);
    weekRef.current = selectedWeek;   // ← синхронно, чтобы loadSchedule читал актуальное значение
    loadSchedule();
  }, [loadSchedule, selectedWeek]);

  // ── переключение недель ──
  const handleWeekChange = useCallback((dir: number) => {
    const nw = new Date(selectedWeek);
    nw.setDate(selectedWeek.getDate() + dir * 7);
    weekRef.current = nw;   // ← синхронно, чтобы loadSchedule читал новое значение
    setSelectedWeek(nw);
    setActiveDayIndex(0);
    if (selectedItem) loadSchedule();
  }, [selectedWeek, selectedItem, loadSchedule]);

  // ── сегодня ──
  const handleToday = useCallback(() => {
    const today = new Date();
    const wStart = getWeekStart(today);
    // 0=ПН … 6=ВС, getDay(): ВС=0 → 6, ПН=1 → 0
    const dayIdx = today.getDay() === 0 ? 6 : today.getDay() - 1;
    setSelectedWeek(wStart);
    setActiveDayIndex(dayIdx);
    if (selectedItem) {
      weekRef.current = wStart;
      loadSchedule();
    }
  }, [selectedItem, loadSchedule]);

  const handleDayChange = useCallback((idx: number) => {
    setActiveDayIndex(idx);
  }, []);

  return {
    searchTerm, setSearchTerm,
    searchResults, showResults, setShowResults,
    allItems, itemsLoading, hasSearched,
    selectedItem, handleSelectItem,
    selectedWeek, activeDayIndex, scheduleData, loading,
    handleWeekChange, handleToday, handleDayChange,
  };
}
