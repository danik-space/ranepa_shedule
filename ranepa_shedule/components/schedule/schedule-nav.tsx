'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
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
    <div className="flex items-center justify-between mb-4">
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          onClick={onPrevWeek}
          className="h-8 w-8"
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <span className="text-sm font-medium tabular-nums">
          {start} — {end}
        </span>
        <Button
          variant="ghost"
          size="icon"
          onClick={onNextWeek}
          className="h-8 w-8"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
      <Button
        variant="outline"
        size="sm"
        onClick={onToday}
        className="text-xs"
      >
        Сегодня
      </Button>
    </div>
  );
}
