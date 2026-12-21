'use client';

import { useCallback, useMemo, useState } from 'react';
import { type DateRange } from 'react-day-picker';
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';
import { toast } from 'sonner';
import { Calendar } from '@/components/ui/calendar';
import { Button } from '@/components/ui/button';
import { ButtonGroup } from '@/components/ui/button-group';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import {
  formatDateShort,
  getCurrentWeekRange,
  getWeekStart,
  isFullWeekRange,
  isSameDay,
  MAX_RANGE_DAYS,
  normalizeDateRange,
  rangeDayCount,
  toIsoDate,
} from '@/lib/date-utils';

interface PeriodPickerProps {
  dateRange: { from: Date; to: Date };
  onDateRangeChange: (range: { from: Date; to: Date }) => void;
  onQuickSelect: (type: 'thisWeek' | 'nextWeek') => void;
  onShift: (dir: number) => void;
  onToday: () => void;
}

export function PeriodPicker({
  dateRange,
  onDateRangeChange,
  onQuickSelect,
  onShift,
  onToday,
}: PeriodPickerProps) {
  const rangeKey = `${toIsoDate(dateRange.from)}:${toIsoDate(dateRange.to)}`;
  const [open, setOpen] = useState(false);
  const [draftState, setDraftState] = useState<{ key: string; range: DateRange } | null>(null);
  const draft = draftState?.key === rangeKey ? draftState.range : undefined;
  const selected = draft ?? { from: dateRange.from, to: dateRange.to };

  const quickValue = useMemo(() => {
    if (draft) return 'custom';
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
    return 'custom';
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
      setOpen(false);
    },
    [onDateRangeChange, rangeKey],
  );

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <ButtonGroup>
          <Button variant="outline" size="icon" onClick={() => onShift(-1)} aria-label="Предыдущий период">
            <ChevronLeftIcon data-icon="inline-start" />
          </Button>
          <Button variant="outline" disabled className="min-w-28 tabular-nums">
            {formatDateShort(dateRange.from)} — {formatDateShort(dateRange.to)}
          </Button>
          <Button variant="outline" size="icon" onClick={() => onShift(1)} aria-label="Следующий период">
            <ChevronRightIcon data-icon="inline-end" />
          </Button>
        </ButtonGroup>
        <Button variant="outline" size="sm" onClick={onToday}>
          Сегодня
        </Button>
      </div>

      <div className="flex w-full items-center gap-2">
        <ToggleGroup
          variant="outline"
          spacing={0}
          className="min-w-0 flex-1"
          value={quickValue === 'custom' ? [] : [quickValue]}
          onValueChange={(value) => {
            const selectedValue = Array.isArray(value) ? value[0] : value;
            if (selectedValue === 'thisWeek' || selectedValue === 'nextWeek') {
              setDraftState(null);
              setOpen(false);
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
        <Dialog
          open={open}
          onOpenChange={(next) => {
            setOpen(next);
            if (!next) setDraftState(null);
          }}
        >
          <DialogTrigger render={<Button variant={quickValue === 'custom' ? 'default' : 'outline'} />}>
            Свои даты
          </DialogTrigger>
          <DialogContent className="max-w-[calc(100%-2rem)] sm:max-w-sm">
            <DialogHeader>
              <DialogTitle>Свои даты</DialogTitle>
              <DialogDescription>
                {draft?.from && !draft.to
                  ? `Начало: ${formatDateShort(draft.from)}. Выберите конец периода.`
                  : isFullWeekRange(dateRange)
                    ? 'Выберите начало и конец периода.'
                    : `${formatDateShort(dateRange.from)} — ${formatDateShort(dateRange.to)}`}
              </DialogDescription>
            </DialogHeader>
            <Calendar
              key={rangeKey}
              mode="range"
              resetOnSelect
              max={MAX_RANGE_DAYS - 1}
              defaultMonth={dateRange.from}
              selected={selected}
              onSelect={handleSelect}
              numberOfMonths={1}
              className="mx-auto w-full [--cell-size:--spacing(10)]"
            />
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
