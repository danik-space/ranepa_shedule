'use client';

import { CalendarPlusIcon, FileSpreadsheetIcon, LinkIcon, StarIcon } from 'lucide-react';
import { toast } from 'sonner';
import type { Lesson, SelectItem } from '@/types/schedule';
import { buildScheduleXlsx, downloadExcel, scheduleExcelFilename } from '@/lib/excel';
import { buildScheduleIcs, downloadIcs, scheduleIcsFilename } from '@/lib/ics';
import { getWeekRange } from '@/lib/date-utils';
import { writeScheduleUrl } from '@/lib/schedule-url';
import { Button } from '@/components/ui/button';
import { Toggle } from '@/components/ui/toggle';

interface ScheduleActionsProps {
  selectedItem: SelectItem | null;
  weekStart: Date;
  range?: { from: Date; to: Date };
  lessons: Lesson[];
  favorite: boolean;
  onToggleFavorite: () => void;
}

export function ScheduleActions({
  selectedItem,
  weekStart,
  range,
  lessons,
  favorite,
  onToggleFavorite,
}: ScheduleActionsProps) {
  if (!selectedItem) return null;

  const handleShare = async () => {
    writeScheduleUrl(selectedItem, range ?? getWeekRange(weekStart));
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success('Ссылка скопирована');
    } catch {
      toast.error('Не удалось скопировать ссылку');
    }
  };

  const exportRange = range ?? getWeekRange(weekStart);

  const handleExport = () => {
    if (lessons.length === 0) {
      toast.error('На выбранный период нет занятий для экспорта');
      return;
    }
    const ics = buildScheduleIcs(lessons, `Расписание ${selectedItem.value}`);
    downloadIcs(scheduleIcsFilename(selectedItem, weekStart), ics);
    toast.success('Файл календаря скачан');
  };

  const handleExcelExport = () => {
    if (lessons.length === 0) {
      toast.error('На выбранный период нет занятий для экспорта');
      return;
    }
    downloadExcel(scheduleExcelFilename(selectedItem, exportRange), buildScheduleXlsx(lessons));
    toast.success('Файл Excel скачан');
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Toggle
        variant="outline"
        size="sm"
        pressed={favorite}
        onPressedChange={onToggleFavorite}
        aria-label={favorite ? 'Убрать из избранного' : 'Добавить в избранное'}
      >
        <StarIcon className={favorite ? 'fill-current' : undefined} />
        {favorite ? 'В избранном' : 'В избранное'}
      </Toggle>
      <Button variant="outline" size="sm" onClick={() => void handleShare()}>
        <LinkIcon data-icon="inline-start" />
        Ссылка
      </Button>
      <Button variant="outline" size="sm" onClick={handleExport}>
        <CalendarPlusIcon data-icon="inline-start" />
        В календарь
      </Button>
      <Button variant="outline" size="sm" onClick={handleExcelExport}>
        <FileSpreadsheetIcon data-icon="inline-start" />
        В Excel
      </Button>
    </div>
  );
}
