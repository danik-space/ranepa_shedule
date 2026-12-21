import type { Lesson } from '@/types/schedule';
import { LESSON_TYPE_VARIANT } from '@/lib/lesson-type';
import { Badge } from '@/components/ui/badge';
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from '@/components/ui/item';

interface LessonRowProps {
  lesson: Lesson;
  compact?: boolean;
}

export function LessonRow({ lesson, compact = false }: LessonRowProps) {
  const details = [lesson.teacher, lesson.group, lesson.room].filter(Boolean).join(' · ');

  if (compact) {
    return (
      <Item variant="muted" size="xs" className="items-start">
        <ItemContent>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={LESSON_TYPE_VARIANT[lesson.type]}>{lesson.typeName}</Badge>
          </div>
          <ItemTitle className="line-clamp-none w-full whitespace-normal">{lesson.subject}</ItemTitle>
          {details ? <ItemDescription>{details}</ItemDescription> : null}
        </ItemContent>
      </Item>
    );
  }

  return (
    <Item variant="default" size="sm">
      <ItemMedia>
        <div className="flex min-w-12 flex-col items-start gap-0.5">
          <span className="text-sm font-medium tabular-nums">{lesson.startTime}</span>
          <span className="text-xs text-muted-foreground tabular-nums">{lesson.endTime}</span>
        </div>
      </ItemMedia>
      <ItemContent>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={LESSON_TYPE_VARIANT[lesson.type]}>{lesson.typeName}</Badge>
        </div>
        <ItemTitle className="line-clamp-none w-full whitespace-normal">{lesson.subject}</ItemTitle>
        {details ? <ItemDescription>{details}</ItemDescription> : null}
      </ItemContent>
    </Item>
  );
}
