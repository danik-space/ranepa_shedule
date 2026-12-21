'use client';

import type { Lesson } from '@/types/schedule';
import { getWeekDates, formatDateShort, getDayAbbrev, isSameDay } from '@/lib/date-utils';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';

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

  return (
    <Tabs
      value={String(activeDayIndex)}
      onValueChange={(value) => {
        if (typeof value === 'string') onDayChange(Number(value));
      }}
    >
      <TabsList className="grid h-auto w-full grid-cols-7 group-data-horizontal/tabs:h-auto">
        {dates.map((date, index) => {
          const count = scheduleData.filter((lesson) => lesson.dayOfWeek === index).length;
          const isToday = isSameDay(date, new Date());
          return (
            <TabsTrigger
              key={index}
              value={String(index)}
              aria-current={isToday ? 'date' : undefined}
              className="h-auto min-w-0 flex-col gap-0.5 px-0.5 py-1.5"
            >
              <span>{getDayAbbrev(date)}</span>
              <span className="text-xs">{formatDateShort(date)}</span>
              {count > 0 ? <Badge variant="secondary">{count}</Badge> : <span className="h-5" />}
            </TabsTrigger>
          );
        })}
      </TabsList>
    </Tabs>
  );
}
