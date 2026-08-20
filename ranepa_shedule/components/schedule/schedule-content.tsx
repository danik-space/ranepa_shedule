'use client';

import { LessonCard } from './lesson-card';
import { ScheduleEmpty } from './schedule-empty';
import { getWeekDates, getDayAbbrev, formatDateShort } from '@/lib/date-utils';
import type { Lesson } from '@/types/schedule';

interface ScheduleContentProps {
  weekStart: Date;
  activeDayIndex: number;
  scheduleData: Lesson[];
  selectedItem: { value: string } | null;
  loading: boolean;
}

export function ScheduleContent({
  weekStart,
  activeDayIndex,
  scheduleData,
  selectedItem,
  loading,
}: ScheduleContentProps) {
  const dates = getWeekDates(weekStart);

  if (loading) {
    return (
      <div className="space-y-6">
        {Array.from({ length: 7 }).map((_, dayIdx) => (
          <div key={dayIdx} className={dayIdx === activeDayIndex ? '' : 'opacity-50'}>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-semibold text-muted-foreground">
                {getDayAbbrev(dates[dayIdx])}
              </span>
              <span className="text-xs text-muted-foreground">{formatDateShort(dates[dayIdx])}</span>
            </div>
            <div className="space-y-3">
              {Array.from({ length: 2 }).map((_, i) => (
                <div
                  key={i}
                  className="flex gap-4 p-4 rounded-xl border border-border/50 bg-card animate-pulse"
                >
                  <div className="flex flex-col items-center shrink-0 gap-1">
                    <div className="h-4 w-12 bg-muted rounded" />
                    <div className="h-3 w-3 bg-muted rounded" />
                    <div className="h-4 w-12 bg-muted rounded" />
                  </div>
                  <div className="w-px bg-border" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 w-16 bg-muted rounded" />
                    <div className="h-5 w-3/4 bg-muted rounded" />
                    <div className="h-3 w-1/2 bg-muted rounded" />
                    <div className="h-3 w-1/3 bg-muted rounded" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }

  // Группируем пары по дням недели
  const lessonsByDay: Record<number, Lesson[]> = {};
  for (let i = 0; i < 7; i++) {
    lessonsByDay[i] = scheduleData
      .filter((l) => l.dayOfWeek === i)
      .sort((a, b) => a.lessonNumber - b.lessonNumber);
  }

  // Определяем, есть ли хотя бы один день с парами
  const hasAnyLessons = scheduleData.length > 0;

  return (
    <div className="space-y-6">
      {!hasAnyLessons ? (
        <ScheduleEmpty isEmpty={true} hasSelection={selectedItem !== null} />
      ) : (
        dates.map((date, dayIdx) => {
          const dayLessons = lessonsByDay[dayIdx];
          const isToday = dayIdx === activeDayIndex;

          // Скрываем дни без пар (но оставляем активный день)
          if (dayLessons.length === 0 && !isToday) {
            return null;
          }

          return (
            <div
              key={dayIdx}
              className={`transition-opacity duration-200 ${
                dayLessons.length === 0 ? 'opacity-40' : 'opacity-100'
              }`}
            >
              {/* Day header */}
              <div
                className={`flex items-center gap-2 mb-2 px-1 ${
                  isToday ? 'text-foreground' : 'text-muted-foreground'
                }`}
              >
                <span className="text-sm font-semibold">
                  {getDayAbbrev(date)}
                </span>
                <span className="text-sm">{formatDateShort(date)}</span>
                {dayLessons.length > 0 && (
                  <span className="text-xs text-muted-foreground">
                    {dayLessons.length} {dayLessons.length === 1 ? 'пара' : 'пар'}
                  </span>
                )}
              </div>

              {/* Lessons for this day */}
              <div className="space-y-3">
                {dayLessons.map((lesson) => (
                  <LessonCard key={lesson.id} lesson={lesson} />
                ))}
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
