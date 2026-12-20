import type { LessonType } from '@/types/schedule';

export const LESSON_TYPE_VARIANT: Record<
  LessonType,
  'default' | 'secondary' | 'outline' | 'destructive'
> = {
  lec: 'default',
  prac: 'secondary',
  lab: 'outline',
  exam: 'destructive',
  credit: 'outline',
  other: 'outline',
};
