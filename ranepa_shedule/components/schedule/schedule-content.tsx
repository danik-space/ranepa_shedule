'use client';

import { LessonCard } from './lesson-card';
import { ScheduleEmpty } from './schedule-empty';
import { ScheduleError } from './schedule-error';
import { getWeekDates, getDayAbbrev, formatDateShort } from '@/lib/date-utils';
import { Skeleton } from '@/components/ui/skeleton';
import { ItemGroup } from '@/components/ui/item';
import type { Lesson } from '@/types/schedule';

interface ScheduleContentProps {
  weekStart: Date;
  activeDayIndex: number;
  scheduleData: Lesson[];
  selectedItem: { value: string } | null;
  loading: boolean;
  error: string | null;
  onRetry?: () => void;
}

export function ScheduleContent({
  weekStart,
  activeDayIndex,
  scheduleData,
  selectedItem,
  loading,
  error,
  onRetry,
}: ScheduleContentProps) {
  const dates = getWeekDates(weekStart);

  if (error) {
    return <ScheduleError message={error} onRetry={onRetry} />;
  }

  if (loading) {
    return (
      <div className="flex flex-col gap-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <Skeleton key={index} className="h-20 w-full" />
        ))}
      </div>
    );
  }

  if (!selectedItem) {
    return <ScheduleEmpty isEmpty={true} hasSelection={false} />;
  }

  const dayLessons = scheduleData
    .filter((lesson) => lesson.dayOfWeek === activeDayIndex)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  if (dayLessons.length === 0) {
    return <ScheduleEmpty isEmpty={true} hasSelection={true} />;
  }

  const date = dates[activeDayIndex];

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2 px-1">
        <span className="text-sm font-medium">{getDayAbbrev(date)}</span>
        <span className="text-sm text-muted-foreground">{formatDateShort(date)}</span>
      </div>
      <ItemGroup>
        {dayLessons.map((lesson) => (
          <LessonCard key={lesson.id} lesson={lesson} />
        ))}
      </ItemGroup>
    </div>
  );
}
