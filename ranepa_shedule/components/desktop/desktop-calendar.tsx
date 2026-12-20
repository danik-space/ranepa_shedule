'use client';

import { type DateRange } from 'react-day-picker';
import { useCallback, useMemo, useState } from 'react';
import { toast } from 'sonner';

import { Calendar } from '@/components/ui/calendar';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import {
  formatDateShort,
  getCurrentWeekRange,
  getWeekStart,
  isSameDay,
  MAX_RANGE_DAYS,
  normalizeDateRange,
  rangeDayCount,
  toIsoDate,
} from '@/lib/date-utils';

interface DesktopCalendarProps {
  dateRange: { from: Date; to: Date } | null;
  onDateRangeChange: (range: { from: Date; to: Date } | null) => void;
  onQuickSelect: (type: 'thisWeek' | 'nextWeek') => void;
}

export function DesktopCalendar({ dateRange, onDateRangeChange, onQuickSelect }: DesktopCalendarProps) {
  const rangeKey = dateRange ? `${toIsoDate(dateRange.from)}:${toIsoDate(dateRange.to)}` : '';
  const [draftState, setDraftState] = useState<{ key: string; range: DateRange } | null>(null);
  const draft = draftState?.key === rangeKey ? draftState.range : undefined;

  const selected = draft ?? (dateRange ? { from: dateRange.from, to: dateRange.to } : undefined);

  const quickValue = useMemo(() => {
    if (!dateRange || draft) return undefined;
    const thisWeek = getCurrentWeekRange();
    if (isSameDay(dateRange.from, thisWeek.from) && isSameDay(dateRange.to, thisWeek.to)) {
      return 'thisWeek';
    }
    const nextWeekStart = getWeekStart(thisWeek.from);
    nextWeekStart.setDate(nextWeekStart.getDate() + 7);
    const nextWeekEnd = new Date(nextWeekStart);
    nextWeekEnd.setDate(nextWeekStart.getDate() + 6);
    if (isSameDay(dateRange.from, nextWeekStart) && isSameDay(dateRange.to, nextWeekEnd)) {
      return 'nextWeek';
    }
    return undefined;
  }, [dateRange, draft]);

  const handleSelect = useCallback(
    (range: DateRange | undefined) => {
      if (!range?.from) {
        setDraftState(null);
        return;
      }
      if (!range.to) {
        setDraftState({ key: rangeKey, range: { from: range.from, to: undefined } });
        return;
      }

      const next = normalizeDateRange(range.from, range.to);
      if (rangeDayCount(next) > MAX_RANGE_DAYS) {
        toast.error(`Можно выбрать не больше ${MAX_RANGE_DAYS} дней`);
        setDraftState(null);
        return;
      }

      setDraftState(null);
      onDateRangeChange(next);
    },
    [onDateRangeChange, rangeKey],
  );

  return (
    <div className="flex flex-col gap-2">
      <Calendar
        key={dateRange ? `${toIsoDate(dateRange.from)}-${toIsoDate(dateRange.to)}` : 'empty'}
        mode="range"
        resetOnSelect
        max={MAX_RANGE_DAYS - 1}
        defaultMonth={dateRange?.from}
        selected={selected}
        onSelect={handleSelect}
        numberOfMonths={1}
        className="w-full rounded-2xl border"
      />
      <p className="px-1 text-xs text-muted-foreground">
        {draft?.from && !draft.to
          ? `Начало: ${formatDateShort(draft.from)}. Выберите конец периода.`
          : dateRange
            ? `${formatDateShort(dateRange.from)} — ${formatDateShort(dateRange.to)}`
            : 'Выберите начало и конец периода'}
      </p>
      <ToggleGroup
        variant="outline"
        spacing={0}
        className="w-full"
        value={quickValue ? [quickValue] : []}
        onValueChange={(value) => {
          const selectedValue = Array.isArray(value) ? value[0] : value;
          if (selectedValue === 'thisWeek' || selectedValue === 'nextWeek') {
            setDraftState(null);
            onQuickSelect(selectedValue);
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
