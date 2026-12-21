'use client';

import { LessonRow } from './lesson-row';
import { ScheduleEmpty } from './schedule-empty';
import { ScheduleError } from './schedule-error';
import {
  eachDateInRange,
  formatDateShort,
  getDayAbbrev,
  getWeekDates,
  isFullWeekRange,
  isSameDay,
  toIsoDate,
} from '@/lib/date-utils';
import { Skeleton } from '@/components/ui/skeleton';
import { ItemGroup } from '@/components/ui/item';
import { useScrollToToday } from '@/hooks/use-scroll-to-today';
import { cn } from '@/lib/utils';
import type { Lesson } from '@/types/schedule';

interface ScheduleContentProps {
  dateRange: { from: Date; to: Date };
  activeDayIndex: number;
  scheduleData: Lesson[];
  selectedItem: { value: string } | null;
  loading: boolean;
  error: string | null;
  onRetry?: () => void;
}

function DayLessons({
  date,
  lessons,
}: {
  date: Date;
  lessons: Lesson[];
}) {
  const isToday = isSameDay(date, new Date());
  const todayRef = useScrollToToday(isToday, toIsoDate(date));

  return (
    <section
      ref={todayRef}
      className={cn('flex flex-col gap-2 rounded-2xl px-1 py-2', isToday && 'bg-muted/60 px-3')}
    >
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium">{getDayAbbrev(date)}</span>
        <span className="text-sm text-muted-foreground">
          {formatDateShort(date)}
          {isToday ? ' · сегодня' : ''}
        </span>
      </div>
      {lessons.length === 0 ? (
        <ScheduleEmpty isEmpty={true} hasSelection={true} />
      ) : (
        <ItemGroup className="gap-1">
          {lessons.map((lesson) => (
            <LessonRow key={lesson.id} lesson={lesson} />
          ))}
        </ItemGroup>
      )}
    </section>
  );
}

export function ScheduleContent({
  dateRange,
  activeDayIndex,
  scheduleData,
  selectedItem,
  loading,
  error,
  onRetry,
}: ScheduleContentProps) {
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

  if (isFullWeekRange(dateRange)) {
    const dates = getWeekDates(dateRange.from);
    const date = dates[activeDayIndex];
    const iso = toIsoDate(date);
    const dayLessons = scheduleData
      .filter((lesson) => lesson.date === iso)
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
    return <DayLessons date={date} lessons={dayLessons} />;
  }

  const days = eachDateInRange(dateRange);
  const hasLessons = scheduleData.length > 0;
  if (!hasLessons) {
    return <ScheduleEmpty isEmpty={true} hasSelection={true} />;
  }

  return (
    <div className="flex flex-col gap-3">
      {days.map((date) => {
        const iso = toIsoDate(date);
        const dayLessons = scheduleData
          .filter((lesson) => lesson.date === iso)
          .sort((a, b) => a.startTime.localeCompare(b.startTime));
        if (dayLessons.length === 0 && !isSameDay(date, new Date())) return null;
        return <DayLessons key={iso} date={date} lessons={dayLessons} />;
      })}
    </div>
  );
}
