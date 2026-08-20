'use client';

import type { Lesson } from '@/types/schedule';
import { getWeekDates, formatDateShort, getDayAbbrev } from '@/lib/date-utils';

interface DayTabsProps {
  weekStart: Date;
  activeDayIndex: number;
  scheduleData: Lesson[];
  onDayChange: (index: number) => void;
}

export function DayTabs({
  weekStart,
  activeDayIndex,
  scheduleData,
  onDayChange,
}: DayTabsProps) {
  const dates = getWeekDates(weekStart);

  // Подсчёт пар для каждого дня
  const lessonsPerDay: number[] = dates.map((_, dayIndex) =>
    scheduleData.filter((l) => l.dayOfWeek === dayIndex).length
  );

  return (
    <div className="w-full mb-6">
      <div className="flex gap-1 overflow-x-auto hide-scrollbar">
        {dates.map((date, index) => {
          const isToday = index === activeDayIndex;
          const hasLessons = lessonsPerDay[index] > 0;
          const isWeekend = index >= 5;

          return (
            <button
              key={index}
              onClick={() => onDayChange(index)}
              className={`
                relative flex flex-col items-center justify-center min-w-[48px] px-3 py-2 rounded-lg
                transition-all duration-200 shrink-0
                ${isToday
                  ? 'bg-primary text-primary-foreground font-semibold shadow-sm'
                  : isWeekend
                    ? 'text-muted-foreground/70 hover:bg-muted'
                    : 'hover:bg-muted'
                }
              `}
            >
              <span className="text-xs leading-none">{getDayAbbrev(date)}</span>
              <span className="text-sm leading-tight mt-1">{formatDateShort(date)}</span>
              {hasLessons && (
                <span
                  className={`
                    absolute -bottom-1 text-[10px] font-medium
                    ${isToday ? 'text-primary-foreground/80' : 'text-muted-foreground'}
                  `}
                >
                  {lessonsPerDay[index]}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
