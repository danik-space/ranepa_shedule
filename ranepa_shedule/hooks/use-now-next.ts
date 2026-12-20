'use client';

import { useEffect, useMemo, useState } from 'react';
import type { Lesson, SelectItem } from '@/types/schedule';
import { formatDate } from '@/lib/date-utils';
import { fetchScheduleRaw } from '@/lib/schedule-api';
import { parseApiSchedule } from '@/lib/schedule-parser';
import { findNowNext, remainingLabel, type NowNextState } from '@/lib/now-next';

const LOOKAHEAD_DAYS = 13;
const TICK_MS = 30_000;

interface NowNextPayload {
  key: string;
  lessons: Lesson[];
  error: string | null;
}

function itemKey(item: SelectItem | null): string | null {
  return item ? `${item.type}:${item.oid}` : null;
}

export function useNowNext(item: SelectItem | null) {
  const [payload, setPayload] = useState<NowNextPayload | null>(null);
  const [now, setNow] = useState(() => new Date());
  const key = itemKey(item);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), TICK_MS);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!item || !key) return;

    let cancelled = false;
    const from = new Date();
    from.setHours(0, 0, 0, 0);
    const to = new Date(from);
    to.setDate(from.getDate() + LOOKAHEAD_DAYS);

    fetchScheduleRaw(item, formatDate(from), formatDate(to))
      .then((data) => {
        if (cancelled) return;
        setPayload({
          key,
          lessons: parseApiSchedule(data, from, to),
          error: null,
        });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setPayload({
          key,
          lessons: [],
          error: err instanceof Error ? err.message : 'Не удалось загрузить ближайшие занятия',
        });
      });

    return () => {
      cancelled = true;
    };
  }, [item, key]);

  const lessons = useMemo(
    () => (payload?.key === key ? payload.lessons : []),
    [payload, key],
  );
  const error = payload?.key === key ? payload.error : null;
  const loading = Boolean(key) && payload?.key !== key;
  const state: NowNextState = useMemo(() => findNowNext(lessons, now), [lessons, now]);
  const label = remainingLabel(state, now);

  return {
    ...state,
    label,
    loading,
    error,
    now,
  };
}
