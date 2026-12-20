'use client';

import { getWeeksInRange, isIsoDateInRange, weekKey } from '@/lib/date-utils';
import { WeekCard } from './week-card';
import { ScheduleEmpty } from '@/components/schedule/schedule-empty';
import { ScheduleError } from '@/components/schedule/schedule-error';
import { Skeleton } from '@/components/ui/skeleton';
import type { Lesson } from '@/types/schedule';

interface DesktopScheduleContentProps {
  dateRange: { from: Date; to: Date } | null;
  scheduleByWeek: Record<string, Lesson[]>;
  loading: boolean;
  error: string | null;
  hasSelection: boolean;
  onRetry?: () => void;
}

export function DesktopScheduleContent({
  dateRange,
  scheduleByWeek,
  loading,
  error,
  hasSelection,
  onRetry,
}: DesktopScheduleContentProps) {
  if (!hasSelection) {
    return <ScheduleEmpty isEmpty={true} hasSelection={false} />;
  }

  if (error && Object.keys(scheduleByWeek).length === 0) {
    return <ScheduleError message={error} onRetry={onRetry} />;
  }

  if (!dateRange) {
    return <ScheduleEmpty isEmpty={true} hasSelection={true} />;
  }

  const weeks = getWeeksInRange(dateRange.from, dateRange.to);

  if (loading && Object.keys(scheduleByWeek).length === 0) {
    return (
      <div className="flex flex-col gap-4">
        {Array.from({ length: Math.max(weeks.length, 1) }).map((_, index) => (
          <Skeleton key={index} className="h-40 w-full" />
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {error ? <ScheduleError message={error} onRetry={onRetry} /> : null}
      {weeks.map((weekStart) => {
        const key = weekKey(weekStart);
        const weekLessons = (scheduleByWeek[key] ?? []).filter((lesson) =>
          isIsoDateInRange(lesson.date, dateRange),
        );
        return (
          <WeekCard
            key={key}
            weekStart={weekStart}
            lessons={weekLessons}
            dateRange={dateRange}
          />
        );
      })}
    </div>
  );
}
