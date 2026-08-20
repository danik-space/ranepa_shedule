'use client';

import { CalendarX2 } from 'lucide-react';

interface ScheduleEmptyProps {
  isEmpty: boolean;
  hasSelection: boolean;
  dayLabel?: string;
}

export function ScheduleEmpty({ isEmpty, hasSelection, dayLabel }: ScheduleEmptyProps) {
  if (!hasSelection) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <CalendarX2 className="h-12 w-12 text-muted-foreground/40 mb-4" />
        <p className="text-sm text-muted-foreground">
          Введите группу или ФИО преподавателя для просмотра расписания
        </p>
      </div>
    );
  }

  if (isEmpty) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <CalendarX2 className="h-10 w-10 text-muted-foreground/40 mb-3" />
        <p className="text-sm text-muted-foreground font-medium">
          {dayLabel ? `Нет занятий на ${dayLabel}` : 'Нет занятий'}
        </p>
      </div>
    );
  }

  return null;
}
