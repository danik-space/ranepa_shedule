'use client';

import { ClockIcon } from 'lucide-react';
import type { SelectItem } from '@/types/schedule';
import { useNowNext } from '@/hooks/use-now-next';
import { LESSON_TYPE_VARIANT } from '@/lib/lesson-type';
import { formatDateShort } from '@/lib/date-utils';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import type { TimedLesson } from '@/lib/now-next';

interface NowNextCardProps {
  selectedItem: SelectItem | null;
}

function LessonSummary({ timed, caption }: { timed: TimedLesson; caption: string }) {
  const { lesson } = timed;
  const date = new Date(`${lesson.date}T12:00:00`);

  return (
    <div className="flex flex-col gap-1.5">
      <p className="text-xs font-medium text-muted-foreground">{caption}</p>
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant={LESSON_TYPE_VARIANT[lesson.type]}>{lesson.typeName}</Badge>
        <span className="text-sm tabular-nums text-muted-foreground">
          {formatDateShort(date)} · {lesson.startTime}–{lesson.endTime}
        </span>
      </div>
      <p className="font-medium">{lesson.subject}</p>
      <p className="text-sm text-muted-foreground">
        {[lesson.teacher, lesson.group, lesson.room].filter(Boolean).join(' · ')}
      </p>
    </div>
  );
}

export function NowNextCard({ selectedItem }: NowNextCardProps) {
  const { current, next, label, loading, error } = useNowNext(selectedItem);

  if (!selectedItem) return null;

  if (loading && !current && !next) {
    return <Skeleton className="h-28 w-full" />;
  }

  if (error) {
    return (
      <Card size="sm">
        <CardHeader>
          <CardTitle>Сейчас и дальше</CardTitle>
          <CardDescription>{error}</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  if (!current && !next) {
    return (
      <Card size="sm">
        <CardHeader>
          <CardTitle>Сейчас и дальше</CardTitle>
          <CardDescription>В ближайшие две недели занятий нет.</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card size="sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ClockIcon className="size-4" />
          {current ? 'Сейчас идёт' : 'Следующее занятие'}
        </CardTitle>
        {label ? <CardDescription>{label}</CardDescription> : null}
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {current ? <LessonSummary timed={current} caption="Текущее занятие" /> : null}
        {next ? (
          <LessonSummary
            timed={next}
            caption={current ? 'Дальше' : 'Ближайшее занятие'}
          />
        ) : null}
      </CardContent>
    </Card>
  );
}
