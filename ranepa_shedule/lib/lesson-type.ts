import type { LessonType } from '@/types/schedule';

export const LESSON_TYPE_VARIANT: Record<
  LessonType,
  | 'default'
  | 'secondary'
  | 'outline'
  | 'destructive'
  | 'prac'
  | 'lab'
  | 'credit'
  | 'creditDiff'
  | 'consult'
  | 'defense'
> = {
  lec: 'secondary',
  prac: 'prac',
  lab: 'lab',
  exam: 'destructive',
  credit: 'credit',
  creditDiff: 'creditDiff',
  consult: 'consult',
  defense: 'defense',
  other: 'outline',
};
