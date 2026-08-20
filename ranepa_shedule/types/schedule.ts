// Типы для API RANEPA

export type ScheduleItemType = '0' | '1'; // '0' = группа, '1' = преподаватель

export interface SelectItem {
  oid: string;
  value: string;
  type: ScheduleItemType;
}

export type LessonType = 'lec' | 'prac' | 'lab';

export interface Lesson {
  id: string;
  lessonNumber: number;
  startTime: string;
  endTime: string;
  subject: string;
  type: LessonType;
  typeName: string;
  teacher: string;
  room: string;
  group: string;
  building: string;
  dayOfWeek: number; // 0=ПН, 1=ВТ, ..., 6=ВС
}

export type ViewMode = 'group' | 'teacher';
