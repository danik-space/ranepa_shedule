'use client';

import { useState } from 'react';
import { ChevronDownIcon } from 'lucide-react';
import { getWeekDates, formatDateShort, formatLessonCount, isDateInRange } from '@/lib/date-utils';
import type { Lesson } from '@/types/schedule';
import { DayBlock } from './day-block';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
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

  const lessonsByDay: Record<number, Lesson[]> = {};
  for (let i = 0; i < 7; i++) {
    lessonsByDay[i] = lessons
      .filter((lesson) => lesson.dayOfWeek === i)
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  }

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <Card>
        <CardHeader className="border-b">
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-col gap-1">
              <CardTitle>
                {formatDateShort(visibleFrom)} — {formatDateShort(visibleTo)}
              </CardTitle>
              <CardDescription>
                {formatLessonCount(lessons.length)}
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="secondary">{lessons.length}</Badge>
              <CollapsibleTrigger render={<Button variant="ghost" size="icon" />}>
                <ChevronDownIcon className={isOpen ? 'rotate-180' : undefined} />
                <span className="sr-only">Свернуть неделю</span>
              </CollapsibleTrigger>
            </div>
          </div>
        </CardHeader>
        <CollapsibleContent>
          <CardContent className="flex flex-col gap-3 pt-(--card-spacing)">
            {lessons.length === 0 ? (
              <Empty className="p-6">
                <EmptyHeader>
                  <EmptyTitle>Нет занятий</EmptyTitle>
                  <EmptyDescription>На этой неделе занятия не найдены.</EmptyDescription>
                </EmptyHeader>
              </Empty>
            ) : (
              weekDates.map((date, idx) => {
                if (dateRange && !isDateInRange(date, dateRange)) return null;
                const dayLessons = lessonsByDay[idx];
                if (!dayLessons || dayLessons.length === 0) return null;
                return <DayBlock key={date.toISOString()} date={date} lessons={dayLessons} />;
              })
            )}
          </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
}
