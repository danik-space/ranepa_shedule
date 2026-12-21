'use client';

import type { Lesson } from '@/types/schedule';
import {
  formatDateShort,
  getDayAbbrev,
  getWeekDates,
  isDateInRange,
  isSameDay,
  toIsoDate,
} from '@/lib/date-utils';
import { LessonRow } from '@/components/schedule/lesson-row';
import { ItemGroup } from '@/components/ui/item';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from '@/components/ui/empty';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useScrollToToday } from '@/hooks/use-scroll-to-today';
import { cn } from '@/lib/utils';

interface WeekGridProps {
  weekStart: Date;
  lessons: Lesson[];
  dateRange?: { from: Date; to: Date };
}

export function WeekGrid({ weekStart, lessons, dateRange }: WeekGridProps) {
  const weekDates = getWeekDates(weekStart).filter(
    (date) => !dateRange || isDateInRange(date, dateRange),
  );
  const today = new Date();
  const todayIso = weekDates.some((date) => isSameDay(date, today)) ? toIsoDate(today) : '';
  const todayRef = useScrollToToday<HTMLTableCellElement>(
    Boolean(todayIso),
    `${toIsoDate(weekStart)}:${todayIso}`,
  );
  const times = [...new Set(lessons.map((lesson) => lesson.startTime))].sort((a, b) =>
    a.localeCompare(b),
  );

  if (lessons.length === 0) {
    return (
      <Empty className="p-6">
        <EmptyHeader>
          <EmptyTitle>Нет занятий</EmptyTitle>
          <EmptyDescription>На этой неделе занятия не найдены.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="sticky left-0 z-10 w-16 bg-background">Время</TableHead>
          {weekDates.map((date) => {
            const isToday = isSameDay(date, today);
            return (
              <TableHead
                key={toIsoDate(date)}
                ref={isToday ? todayRef : undefined}
                className={cn('min-w-52 align-bottom', isToday && 'bg-muted/60')}
              >
                <div className="flex flex-col gap-0.5">
                  <span>{getDayAbbrev(date)}</span>
                  <span className="font-normal text-muted-foreground">
                    {formatDateShort(date)}
                    {isToday ? ' · сегодня' : ''}
                  </span>
                </div>
              </TableHead>
            );
          })}
        </TableRow>
      </TableHeader>
      <TableBody>
        {times.map((time) => (
          <TableRow key={time}>
            <TableCell className="sticky left-0 z-10 bg-background align-top font-medium tabular-nums">
              {time}
            </TableCell>
            {weekDates.map((date) => {
              const iso = toIsoDate(date);
              const cellLessons = lessons
                .filter((lesson) => lesson.date === iso && lesson.startTime === time)
                .sort((a, b) => a.startTime.localeCompare(b.startTime));
              const isToday = isSameDay(date, today);
              return (
                <TableCell
                  key={`${iso}-${time}`}
                  className={cn('align-top whitespace-normal', isToday && 'bg-muted/40')}
                >
                  {cellLessons.length > 0 ? (
                    <ItemGroup className="gap-2">
                      {cellLessons.map((lesson) => (
                        <LessonRow key={lesson.id} lesson={lesson} compact />
                      ))}
                    </ItemGroup>
                  ) : null}
                </TableCell>
              );
            })}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
