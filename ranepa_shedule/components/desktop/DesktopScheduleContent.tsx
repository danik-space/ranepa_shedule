'use client';

import { formatDateShort, getWeekDates, getWeeksInRange, isIsoDateInRange, weekKey } from '@/lib/date-utils';
import type { ScheduleView } from '@/lib/schedule-view-storage';
import { WeekCard } from './week-card';
import { WeekGrid } from './week-grid';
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
  view: ScheduleView;
  onRetry?: () => void;
}

export function DesktopScheduleContent({
  dateRange,
  scheduleByWeek,
  loading,
  error,
  hasSelection,
  view,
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
    <div className="flex flex-col gap-6">
      {error ? <ScheduleError message={error} onRetry={onRetry} /> : null}
      {weeks.map((weekStart) => {
        const key = weekKey(weekStart);
        const weekLessons = (scheduleByWeek[key] ?? []).filter((lesson) =>
          isIsoDateInRange(lesson.date, dateRange),
        );
        if (view === 'list') {
          return (
            <WeekCard
              key={key}
              weekStart={weekStart}
              lessons={weekLessons}
              dateRange={dateRange}
            />
          );
        }

        const weekDates = getWeekDates(weekStart);
        const visibleFrom = dateRange.from > weekStart ? dateRange.from : weekStart;
        const visibleTo = dateRange.to < weekDates[6] ? dateRange.to : weekDates[6];
        return (
          <div key={key} className="flex flex-col gap-3">
            {weeks.length > 1 ? (
              <h2 className="text-base font-medium">
                {formatDateShort(visibleFrom)} — {formatDateShort(visibleTo)}
              </h2>
            ) : null}
            <WeekGrid weekStart={weekStart} lessons={weekLessons} dateRange={dateRange} />
          </div>
        );
      })}
    </div>
  );
}
