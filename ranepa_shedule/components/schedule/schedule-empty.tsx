'use client';

import { CalendarX2Icon } from 'lucide-react';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';

interface ScheduleEmptyProps {
  isEmpty: boolean;
  hasSelection: boolean;
}

export function ScheduleEmpty({ isEmpty, hasSelection }: ScheduleEmptyProps) {
  if (!hasSelection) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <CalendarX2Icon />
          </EmptyMedia>
          <EmptyTitle>Выберите группу или преподавателя</EmptyTitle>
          <EmptyDescription>
            Найдите группу или ФИО преподавателя, чтобы открыть расписание занятий.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  if (isEmpty) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <CalendarX2Icon />
          </EmptyMedia>
          <EmptyTitle>Нет занятий</EmptyTitle>
          <EmptyDescription>
            На выбранный период занятия не найдены.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return null;
}
