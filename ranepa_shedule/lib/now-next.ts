import type { Lesson } from '@/types/schedule';

export interface TimedLesson {
  lesson: Lesson;
  start: Date;
  end: Date;
}

export interface NowNextState {
  current: TimedLesson | null;
  next: TimedLesson | null;
}

export function parseLessonDateTime(date: string, time: string): Date | null {
  const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  const timeMatch = /^(\d{1,2}):(\d{2})/.exec(time.trim());
  if (!dateMatch || !timeMatch) return null;
  const year = Number(dateMatch[1]);
  const month = Number(dateMatch[2]);
  const day = Number(dateMatch[3]);
  const hours = Number(timeMatch[1]);
  const minutes = Number(timeMatch[2]);
  if (hours > 23 || minutes > 59) return null;
  return new Date(year, month - 1, day, hours, minutes, 0, 0);
}

export function toTimedLesson(lesson: Lesson): TimedLesson | null {
  const start = parseLessonDateTime(lesson.date, lesson.startTime);
  const end = parseLessonDateTime(lesson.date, lesson.endTime);
  if (!start || !end) return null;
  if (end.getTime() <= start.getTime()) {
    end.setDate(end.getDate() + 1);
  }
  return { lesson, start, end };
}

export function findNowNext(lessons: Lesson[], now: Date): NowNextState {
  const timed = lessons
    .map(toTimedLesson)
    .filter((item): item is TimedLesson => item !== null)
    .sort((a, b) => a.start.getTime() - b.start.getTime());

  const current =
    timed.find((item) => item.start.getTime() <= now.getTime() && now.getTime() < item.end.getTime()) ??
    null;
  const next = timed.find((item) => item.start.getTime() > now.getTime()) ?? null;

  return { current, next };
}

export function formatRemaining(ms: number): string {
  const totalMinutes = Math.max(0, Math.round(ms / 60_000));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `${minutes} мин`;
  if (minutes === 0) return `${hours} ч`;
  return `${hours} ч ${minutes} мин`;
}

export function remainingLabel(state: NowNextState, now: Date): string | null {
  if (state.current) {
    return `Осталось ${formatRemaining(state.current.end.getTime() - now.getTime())}`;
  }
  if (state.next) {
    return `Через ${formatRemaining(state.next.start.getTime() - now.getTime())}`;
  }
  return null;
}
