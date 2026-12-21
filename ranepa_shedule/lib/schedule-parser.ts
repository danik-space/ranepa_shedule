import type { Lesson, LessonType } from '../types/schedule';

/** Сырой ответ RANEPA API для одной записи расписания */
export interface RawApiEntry {
  xdt?: string;
  nf?: string;
  kf?: string;
  number?: string;
  group?: string;
  subject?: string;
  teacher?: string;
  type?: string;
  [key: string]: unknown;
}

/** Преобразовать строку даты API (например "2025-09-01T08:30:00") в YYYY-MM-DD */
export function parseDateFromXdt(xdt: string): string | null {
  const match = /^(\d{4}-\d{2}-\d{2})/.exec(xdt);
  if (match) return match[1];

  const parsed = new Date(xdt);
  if (Number.isNaN(parsed.getTime())) return null;

  const day = parsed.getDate().toString().padStart(2, '0');
  const month = (parsed.getMonth() + 1).toString().padStart(2, '0');
  return `${parsed.getFullYear()}-${month}-${day}`;
}

function localNoon(isoDate: string): Date {
  return new Date(`${isoDate}T12:00:00`);
}

const LESSON_TYPE_RULES: Array<{ prefix: string; type: LessonType; typeName: string }> = [
  { prefix: 'ЗачДиф', type: 'creditDiff', typeName: 'Диф. зачёт' },
  { prefix: 'ЗащДР', type: 'defense', typeName: 'Защита ВКР' },
  { prefix: 'КонсЭкз', type: 'consult', typeName: 'Консультация к экзамену' },
  { prefix: 'КонсГЭК', type: 'consult', typeName: 'Консультация к ГЭК' },
  { prefix: 'Конс', type: 'consult', typeName: 'Консультация' },
  { prefix: 'ЭкзМод', type: 'exam', typeName: 'Модульный экзамен' },
  { prefix: 'ЭкзГос', type: 'exam', typeName: 'Госэкзамен' },
  { prefix: 'ЭкзКвал', type: 'exam', typeName: 'Квалификационный экзамен' },
  { prefix: 'Лек', type: 'lec', typeName: 'Лекция' },
  { prefix: 'Лаб', type: 'lab', typeName: 'Лабораторная' },
  { prefix: 'Прак', type: 'prac', typeName: 'Практика' },
  { prefix: 'Экз', type: 'exam', typeName: 'Экзамен' },
  { prefix: 'Зач', type: 'credit', typeName: 'Зачёт' },
];

export function lessonTypeFromRaw(typeR: string): { type: LessonType; typeName: string } {
  const kind = typeR.split(',')[0]?.trim() ?? '';
  const rule = LESSON_TYPE_RULES.find((item) => kind.startsWith(item.prefix));
  if (rule) return { type: rule.type, typeName: rule.typeName };
  return { type: 'other', typeName: kind || 'Занятие' };
}

export function parseApiSchedule(raw: unknown, weekStart: Date, weekEnd: Date): Lesson[] {
  if (!Array.isArray(raw)) return [];

  const ws = new Date(weekStart);
  ws.setHours(0, 0, 0, 0);
  const we = new Date(weekEnd);
  we.setHours(23, 59, 59, 999);

  const result: Lesson[] = [];
  const seenIds = new Map<string, number>();

  for (const entry of raw) {
    if (typeof entry !== 'object' || entry === null) continue;
    const e = entry as RawApiEntry;

    const xdt = e.xdt ?? '';
    if (!xdt) continue;

    const date = parseDateFromXdt(xdt);
    if (!date) continue;

    const lessonDate = localNoon(date);
    if (lessonDate < ws || lessonDate > we) continue;

    const startTime = e.nf ?? '';
    const endTime = e.kf ?? '';
    const room = e.number ?? '';
    const group = e.group ?? '';
    const subject = e.subject ?? '';
    const typeR = e.type ?? '';
    const teacher = e.teacher ?? '';

    let groupName = group;
    if (typeR.includes(',')) {
      const parts = typeR.split(',').map((s: string) => s.trim());
      groupName = parts[1] ?? group;
    }

    const { type, typeName } = lessonTypeFromRaw(typeR);
    const dayOfWeek = lessonDate.getDay() === 0 ? 6 : lessonDate.getDay() - 1;

    const baseId = `${date}|${startTime}|${endTime}|${subject}|${room}|${groupName}|${teacher}`;
    const dup = seenIds.get(baseId) ?? 0;
    seenIds.set(baseId, dup + 1);

    result.push({
      id: dup === 0 ? baseId : `${baseId}|${dup}`,
      date,
      lessonNumber: 0,
      startTime,
      endTime,
      subject,
      type,
      typeName,
      teacher,
      room,
      group: groupName,
      building: undefined,
      dayOfWeek,
    });
  }

  result.sort((a, b) => {
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    return a.startTime.localeCompare(b.startTime);
  });

  const counters = new Map<string, number>();
  for (const lesson of result) {
    const next = (counters.get(lesson.date) ?? 0) + 1;
    counters.set(lesson.date, next);
    lesson.lessonNumber = next;
  }

  return result;
}
