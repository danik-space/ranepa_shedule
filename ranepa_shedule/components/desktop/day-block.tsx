'use client';

import type { Lesson } from '@/types/schedule';
import { formatDateShort, formatLessonCount, isSameDay } from '@/lib/date-utils';
import { LessonRow } from '@/components/schedule/lesson-row';
import { ItemGroup } from '@/components/ui/item';
import { useScrollToToday } from '@/hooks/use-scroll-to-today';
import { cn } from '@/lib/utils';

const DAY_NAMES = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'];

interface DayBlockProps {
  date: Date;
  lessons: Lesson[];
}

export function DayBlock({ date, lessons }: DayBlockProps) {
  const dayOfWeek = date.getDay();
  const index = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
  const isToday = isSameDay(date, new Date());
  const todayRef = useScrollToToday(isToday, date.toISOString());

  return (
    <section
      ref={todayRef}
      className={cn('flex flex-col gap-2 rounded-2xl px-1 py-2', isToday && 'bg-muted/60 px-3')}
    >
      <div className="flex flex-wrap items-baseline gap-2">
        <h3 className="text-sm font-medium">{DAY_NAMES[index]}</h3>
        <p className="text-sm text-muted-foreground">
          {formatDateShort(date)} · {formatLessonCount(lessons.length)}
          {isToday ? ' · сегодня' : ''}
        </p>
      </div>
      {lessons.length === 0 ? (
        <p className="px-1 text-sm text-muted-foreground">Занятий нет</p>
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
