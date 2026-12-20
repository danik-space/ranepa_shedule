import type { SelectItem } from '@/types/schedule';

export class ScheduleApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ScheduleApiError';
    this.status = status;
  }
}

async function readError(response: Response, fallback: string): Promise<never> {
  let message = fallback;
  try {
    const data = (await response.json()) as { error?: string };
    if (data?.error) message = data.error;
  } catch {
    // keep fallback
  }
  throw new ScheduleApiError(message, response.status);
}

export async function fetchSelectItems(): Promise<SelectItem[]> {
  const response = await fetch('/api/schedule?endpoint=teacher/teachersAndGroupsList', {
    method: 'GET',
  });

  if (!response.ok) {
    await readError(response, 'Не удалось загрузить список групп и преподавателей');
  }

  const data: unknown = await response.json();
  if (!Array.isArray(data)) {
    throw new ScheduleApiError('Некорректный ответ списка групп и преподавателей', 500);
  }

  return data as SelectItem[];
}

export async function fetchScheduleRaw(
  item: SelectItem,
  dateBegin: string,
  dateEnd: string,
): Promise<unknown> {
  const endpoint = item.type === '0' ? 'group/getSchedule' : 'teacher/getSchedule';
  const body = new URLSearchParams({
    id: item.oid,
    dateBegin,
    dateEnd,
  });

  const response = await fetch(`/api/schedule?endpoint=${endpoint}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });

  if (!response.ok) {
    await readError(response, 'Не удалось загрузить расписание');
  }

  return response.json();
}
