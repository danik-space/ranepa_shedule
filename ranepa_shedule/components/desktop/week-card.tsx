'use client';

import { useState } from 'react';
import { ChevronDownIcon } from 'lucide-react';
import {
  eachDateInRange,
  formatDateShort,
  formatLessonCount,
  getWeekDates,
  isDateInRange,
  isSameDay,
  toIsoDate,
} from '@/lib/date-utils';
import type { Lesson } from '@/types/schedule';
import { DayBlock } from './day-block';
import { Button } from '@/components/ui/button';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from '@/components/ui/empty';

interface WeekCardProps {
  weekStart: Date;
  lessons: Lesson[];
  dateRange?: { from: Date; to: Date };
}

export function WeekCard({ weekStart, lessons, dateRange }: WeekCardProps) {
  const [isOpen, setIsOpen] = useState(true);
  const weekDates = getWeekDates(weekStart);
  const weekEnd = weekDates[6];
  const visibleFrom =
    dateRange && dateRange.from > weekStart ? dateRange.from : weekStart;
  const visibleTo = dateRange && dateRange.to < weekEnd ? dateRange.to : weekEnd;
  const visibleDates = dateRange
    ? eachDateInRange({ from: visibleFrom, to: visibleTo })
    : weekDates;
  const today = new Date();

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen} className="flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2 className="text-base font-medium">
            {formatDateShort(visibleFrom)} — {formatDateShort(visibleTo)}
          </h2>
          <p className="text-sm text-muted-foreground">{formatLessonCount(lessons.length)}</p>
        </div>
        <CollapsibleTrigger render={<Button variant="ghost" size="icon" />}>
          <ChevronDownIcon className={isOpen ? 'rotate-180' : undefined} />
          <span className="sr-only">Свернуть неделю</span>
        </CollapsibleTrigger>
      </div>
      <CollapsibleContent className="flex flex-col gap-2">
        {lessons.length === 0 ? (
          <Empty className="p-6">
            <EmptyHeader>
              <EmptyTitle>Нет занятий</EmptyTitle>
              <EmptyDescription>На этой неделе занятия не найдены.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          visibleDates.map((date) => {
            if (dateRange && !isDateInRange(date, dateRange)) return null;
            const iso = toIsoDate(date);
            const dayLessons = lessons
              .filter((lesson) => lesson.date === iso)
              .sort((a, b) => a.startTime.localeCompare(b.startTime));
            if (dayLessons.length === 0 && !isSameDay(date, today)) return null;
            return <DayBlock key={iso} date={date} lessons={dayLessons} />;
          })
        )}
      </CollapsibleContent>
    </Collapsible>
  );
}
