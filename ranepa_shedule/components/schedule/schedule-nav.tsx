'use client';

import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ButtonGroup } from '@/components/ui/button-group';
import { getWeekDates, formatDateShort } from '@/lib/date-utils';

interface ScheduleNavProps {
  weekStart: Date;
  onPrevWeek: () => void;
  onNextWeek: () => void;
  onToday: () => void;
}

export function ScheduleNav({
  weekStart,
  onPrevWeek,
  onNextWeek,
  onToday,
}: ScheduleNavProps) {
  const dates = getWeekDates(weekStart);
  const start = formatDateShort(dates[0]);
  const end = formatDateShort(dates[6]);

  return (
    <div className="flex items-center justify-between gap-3">
      <ButtonGroup>
        <Button variant="outline" size="icon" onClick={onPrevWeek} aria-label="Предыдущая неделя">
          <ChevronLeftIcon data-icon="inline-start" />
        </Button>
        <Button variant="outline" disabled className="min-w-28 tabular-nums">
          {start} — {end}
        </Button>
        <Button variant="outline" size="icon" onClick={onNextWeek} aria-label="Следующая неделя">
          <ChevronRightIcon data-icon="inline-end" />
        </Button>
      </ButtonGroup>
      <Button variant="outline" size="sm" onClick={onToday}>
        Сегодня
      </Button>
    </div>
  );
}
