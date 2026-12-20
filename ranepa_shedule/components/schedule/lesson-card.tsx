import type { Lesson } from '@/types/schedule';
import { LESSON_TYPE_VARIANT } from '@/lib/lesson-type';
import { Badge } from '@/components/ui/badge';
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from '@/components/ui/item';

interface LessonCardProps {
  lesson: Lesson;
}

export function LessonCard({ lesson }: LessonCardProps) {
  const isRemote = lesson.room.toUpperCase().includes('СДО');

  return (
    <Item variant="outline">
      <ItemMedia>
        <div className="flex min-w-14 flex-col items-center gap-0.5">
          <span className="text-sm font-medium tabular-nums">{lesson.startTime}</span>
          <span className="text-xs text-muted-foreground tabular-nums">{lesson.endTime}</span>
        </div>
      </ItemMedia>
      <ItemContent>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={LESSON_TYPE_VARIANT[lesson.type]}>{lesson.typeName}</Badge>
          {isRemote ? <Badge variant="outline">{lesson.room}</Badge> : null}
        </div>
        <ItemTitle className="line-clamp-none w-full whitespace-normal">{lesson.subject}</ItemTitle>
        <ItemDescription>
          {[lesson.teacher, lesson.group].filter(Boolean).join(' · ')}
        </ItemDescription>
      </ItemContent>
      {!isRemote && lesson.room ? (
        <ItemActions>
          <Badge variant="outline">{lesson.room}</Badge>
        </ItemActions>
      ) : null}
    </Item>
  );
}
