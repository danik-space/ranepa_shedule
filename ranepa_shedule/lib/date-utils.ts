const DAYS_ABBR: readonly ['ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ', 'ВС'] = ['ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ', 'ВС'] as const;

/** Получить понедельник текущей недели */
export function getWeekStart(date?: Date): Date {
  const d = date ?? new Date();
  const day = d.getDay();
  const diff = day === 0 ? 6 : day - 1;
  const monday = new Date(d);
  monday.setDate(d.getDate() - diff);
  monday.setHours(0, 0, 0, 0);
  return monday;
}

/** Отформатировать дату в DD.MM */
export function formatDateShort(date: Date): string {
  const day = date.getDate().toString().padStart(2, '0');
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  return `${day}.${month}`;
}

/** Отформатировать дату в DD.MM.YYYY */
export function formatDate(date: Date): string {
  return `${formatDateShort(date)}.${date.getFullYear()}`;
}

/** Дата в YYYY-MM-DD по локальному календарю */
export function toIsoDate(date: Date): string {
  const day = date.getDate().toString().padStart(2, '0');
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

/** Ключ недели для словаря расписания */
export function weekKey(weekStart: Date): string {
  return toIsoDate(getWeekStart(weekStart));
}

/** Получение сокращения дня недели: "ПН", "ВТ" и т.д. */
export function getDayAbbrev(date: Date): string {
  const day = date.getDay();
  const index = day === 0 ? 6 : day - 1;
  return DAYS_ABBR[index] ?? 'ПН';
}

/** Получить массив 7 дат недели (с понедельника) */
export function getWeekDates(startOfWeek: Date): Date[] {
  const dates: Date[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(startOfWeek);
    d.setDate(startOfWeek.getDate() + i);
    dates.push(d);
  }
  return dates;
}

/**
 * Получить массив понедельников (начал недель), покрывающих диапазон дат.
 * Каждый элемент — понедельник начала соответствующей недели.
 */
export function getWeeksInRange(startDate: Date, endDate: Date): Date[] {
  const weeks: Date[] = [];
  const current = getWeekStart(new Date(startDate));
  const end = new Date(endDate);
  end.setHours(23, 59, 59, 999);

  while (current <= end) {
    weeks.push(new Date(current));
    current.setDate(current.getDate() + 7);
  }
  return weeks;
}

/** Текущая учебная неделя: понедельник–воскресенье */
export function getCurrentWeekRange(): { from: Date; to: Date } {
  return getWeekRange(new Date());
}

/** Неделя, в которую попадает дата: понедельник–воскресенье */
export function getWeekRange(date: Date): { from: Date; to: Date } {
  const from = getWeekStart(date);
  const to = getWeekDates(from)[6];
  return { from, to };
}

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export const MAX_RANGE_DAYS = 62;

export function startOfDay(date: Date): Date {
  const next = new Date(date);
  next.setHours(0, 0, 0, 0);
  return next;
}

export function normalizeDateRange(from: Date, to: Date): { from: Date; to: Date } {
  const start = startOfDay(from);
  const end = startOfDay(to);
  const range = start.getTime() <= end.getTime() ? { from: start, to: end } : { from: end, to: start };
  if (rangeDayCount(range) <= MAX_RANGE_DAYS) return range;
  const cappedTo = new Date(range.from);
  cappedTo.setDate(range.from.getDate() + MAX_RANGE_DAYS - 1);
  return { from: range.from, to: cappedTo };
}

export function rangeDayCount(range: { from: Date; to: Date }): number {
  const from = startOfDay(range.from).getTime();
  const to = startOfDay(range.to).getTime();
  return Math.round((to - from) / 86_400_000) + 1;
}

export function shiftDateRange(range: { from: Date; to: Date }, dir: number): { from: Date; to: Date } {
  const days = rangeDayCount(range);
  const from = startOfDay(range.from);
  const to = startOfDay(range.to);
  from.setDate(from.getDate() + dir * days);
  to.setDate(to.getDate() + dir * days);
  return { from, to };
}

export function isDateInRange(date: Date, range: { from: Date; to: Date }): boolean {
  const value = startOfDay(date).getTime();
  return value >= startOfDay(range.from).getTime() && value <= startOfDay(range.to).getTime();
}

export function isIsoDateInRange(isoDate: string, range: { from: Date; to: Date }): boolean {
  return isoDate >= toIsoDate(range.from) && isoDate <= toIsoDate(range.to);
}

export function isFullWeekRange(range: { from: Date; to: Date }): boolean {
  const week = getWeekRange(range.from);
  return isSameDay(range.from, week.from) && isSameDay(range.to, week.to);
}

export function eachDateInRange(range: { from: Date; to: Date }): Date[] {
  const dates: Date[] = [];
  const current = startOfDay(range.from);
  const end = startOfDay(range.to);
  while (current.getTime() <= end.getTime()) {
    dates.push(new Date(current));
    current.setDate(current.getDate() + 1);
  }
  return dates;
}

/** Отформатировать дату в DD.MM.YYYY */
export function formatDateFull(date: Date): string {
  const day = date.getDate().toString().padStart(2, '0');
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const year = date.getFullYear();
  return `${day}.${month}.${year}`;
}

/** «1 занятие», «2 занятия», «5 занятий» */
export function formatLessonCount(count: number): string {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return `${count} занятие`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${count} занятия`;
  return `${count} занятий`;
}
