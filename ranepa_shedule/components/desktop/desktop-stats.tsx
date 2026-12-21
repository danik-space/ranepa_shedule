'use client';

import { Skeleton } from '@/components/ui/skeleton';
import {
  formatLessonCount,
  getWeeksInRange,
  isIsoDateInRange,
  rangeDayCount,
  weekKey,
} from '@/lib/date-utils';

function formatCount(count: number, one: string, few: string, many: string): string {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return `${count} ${one}`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${count} ${few}`;
  return `${count} ${many}`;
}
import type { Lesson } from '@/types/schedule';

interface DesktopStatsProps {
  scheduleByWeek: Record<string, Lesson[]>;
  dateRange: { from: Date; to: Date } | null;
  loading: boolean;
}

export function DesktopStats({ scheduleByWeek, dateRange, loading }: DesktopStatsProps) {
  const weeks = dateRange ? getWeeksInRange(dateRange.from, dateRange.to) : [];
  const lessons = weeks
    .flatMap((weekStart) => scheduleByWeek[weekKey(weekStart)] ?? [])
    .filter((lesson) => (dateRange ? isIsoDateInRange(lesson.date, dateRange) : false));
  const days = dateRange ? rangeDayCount(dateRange) : 0;
  const subjects = new Set(lessons.map((lesson) => lesson.subject)).size;
  const teachers = new Set(lessons.map((lesson) => lesson.teacher).filter(Boolean)).size;

  if (loading) {
    return <Skeleton className="h-5 w-full" />;
  }

  return (
    <p className="text-sm text-muted-foreground">
      {formatLessonCount(lessons.length)} · {formatCount(days, 'день', 'дня', 'дней')} ·{' '}
      {formatCount(subjects, 'дисциплина', 'дисциплины', 'дисциплин')} ·{' '}
      {formatCount(teachers, 'преподаватель', 'преподавателя', 'преподавателей')}
    </p>
  );
}
