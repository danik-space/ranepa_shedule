// Типы для API RANEPA

export type ScheduleItemType = '0' | '1'; // '0' = группа, '1' = преподаватель

export interface SelectItem {
  oid: string;
  value: string;
  type: ScheduleItemType;
}

export type LessonType =
  | 'lec'
  | 'prac'
  | 'lab'
  | 'exam'
  | 'credit'
  | 'creditDiff'
  | 'consult'
  | 'defense'
  | 'other';

export interface Lesson {
  id: string;
  date: string; // YYYY-MM-DD — для группировки по неделям
  lessonNumber: number;
  startTime: string;
  endTime: string;
  subject: string;
  type: LessonType;
  typeName: string;
  teacher: string;
  room: string;
  group: string;
  building?: string;
  dayOfWeek: number; // 0=ПН, 1=ВТ, ..., 6=ВС
}

// @deprecated Use ScheduleItemType instead
export type ViewMode = ScheduleItemType;
