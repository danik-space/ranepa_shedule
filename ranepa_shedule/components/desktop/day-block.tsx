'use client';

import type { Lesson } from '@/types/schedule';
import { formatDateShort, formatLessonCount } from '@/lib/date-utils';
import { LESSON_TYPE_VARIANT } from '@/lib/lesson-type';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from '@/components/ui/item';

const DAY_NAMES = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'];

export function LessonRow({ lesson }: { lesson: Lesson }) {
  const isRemote = lesson.room.toUpperCase().includes('СДО');

  return (
    <Item variant="outline" size="sm">
      <ItemMedia>
        <div className="flex min-w-14 flex-col items-center gap-0.5">
          <span className="text-sm font-medium tabular-nums">{lesson.startTime}</span>
          <span className="text-xs text-muted-foreground tabular-nums">{lesson.endTime}</span>
        </div>
      </ItemMedia>
      <ItemContent>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={LESSON_TYPE_VARIANT[lesson.type]}>{lesson.typeName}</Badge>
        </div>
        <ItemTitle className="line-clamp-none w-full whitespace-normal">{lesson.subject}</ItemTitle>
        <ItemDescription>
          {[lesson.teacher, lesson.group].filter(Boolean).join(' · ')}
        </ItemDescription>
      </ItemContent>
      {lesson.room ? (
        <ItemActions>
          <Badge variant={isRemote ? 'outline' : 'secondary'}>{lesson.room}</Badge>
        </ItemActions>
      ) : null}
    </Item>
  );
}

interface DayBlockProps {
  date: Date;
  lessons: Lesson[];
}

export function DayBlock({ date, lessons }: DayBlockProps) {
  const dayOfWeek = date.getDay();
  const index = dayOfWeek === 0 ? 6 : dayOfWeek - 1;

  return (
    <Card size="sm">
      <CardHeader>
        <CardTitle>{DAY_NAMES[index]}</CardTitle>
        <CardDescription>
          {formatDateShort(date)} · {formatLessonCount(lessons.length)}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ItemGroup className="gap-2">
          {lessons.map((lesson) => (
            <LessonRow key={lesson.id} lesson={lesson} />
          ))}
        </ItemGroup>
      </CardContent>
    </Card>
  );
}
