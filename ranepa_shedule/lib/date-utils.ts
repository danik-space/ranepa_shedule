// Утилиты для работы с датами

const DAYS_ABBR = ['ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ', 'ВС'] as const;

/** Получить понедельник текущей недели */
export function getWeekStart(date?: Date): Date {
  const d = date ?? new Date();
  const day = d.getDay();
  // getDay(): 0=Вс, 1=Пн, ..., 6=Сб
  // Нам нужно: 0=Пн, ..., 6=Вс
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

/** Получениеabbreviatии дня недели: "ПН", "ВТ" и т.д. */
export function getDayAbbrev(date: Date): string {
  const day = date.getDay();
  // getDay(): 0=Вс, 1=Пн, ..., 6=Сб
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
