'use client';

import { type DateRange } from 'react-day-picker';
import { useCallback, useMemo } from 'react';

import { Calendar } from '@/components/ui/calendar';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { getCurrentWeekRange, getWeekRange, getWeekStart, isSameDay } from '@/lib/date-utils';

interface DesktopCalendarProps {
  dateRange: { from: Date; to: Date } | null;
  onDateRangeChange: (range: { from: Date; to: Date } | null) => void;
  onQuickSelect: (type: 'thisWeek' | 'nextWeek') => void;
}

export function DesktopCalendar({ dateRange, onDateRangeChange, onQuickSelect }: DesktopCalendarProps) {
  const selectedWeek = useMemo(() => {
    if (!dateRange) return undefined;
    return getWeekRange(dateRange.from);
  }, [dateRange]);

  const quickValue = useMemo(() => {
    if (!selectedWeek) return undefined;
    const thisWeek = getCurrentWeekRange();
    if (isSameDay(selectedWeek.from, thisWeek.from)) return 'thisWeek';
    const nextWeekStart = getWeekStart(thisWeek.from);
    nextWeekStart.setDate(nextWeekStart.getDate() + 7);
    if (isSameDay(selectedWeek.from, nextWeekStart)) return 'nextWeek';
    return undefined;
  }, [selectedWeek]);

  const handleSelect = useCallback(
    (range: DateRange | undefined) => {
      const day = range?.to ?? range?.from;
      if (!day) return;
      onDateRangeChange(getWeekRange(day));
    },
    [onDateRangeChange],
  );

  return (
    <div className="flex flex-col gap-2">
      <Calendar
        mode="range"
        defaultMonth={selectedWeek?.from}
        selected={selectedWeek}
        onSelect={handleSelect}
        numberOfMonths={1}
        className="w-full rounded-2xl border"
      />
      <ToggleGroup
        variant="outline"
        spacing={0}
        className="w-full"
        value={quickValue ? [quickValue] : []}
        onValueChange={(value) => {
          const selected = Array.isArray(value) ? value[0] : value;
          if (selected === 'thisWeek' || selected === 'nextWeek') {
            onQuickSelect(selected);
          }
        }}
      >
        <ToggleGroupItem value="thisWeek" className="flex-1">
          Эта неделя
        </ToggleGroupItem>
        <ToggleGroupItem value="nextWeek" className="flex-1">
          Следующая
        </ToggleGroupItem>
      </ToggleGroup>
    </div>
  );
}
