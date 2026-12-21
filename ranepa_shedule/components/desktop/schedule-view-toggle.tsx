'use client';

import { LayoutListIcon, TableIcon } from 'lucide-react';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import type { ScheduleView } from '@/lib/schedule-view-storage';

interface ScheduleViewToggleProps {
  view: ScheduleView;
  onViewChange: (view: ScheduleView) => void;
}

export function ScheduleViewToggle({ view, onViewChange }: ScheduleViewToggleProps) {
  return (
    <ToggleGroup
      variant="outline"
      size="sm"
      spacing={0}
      value={[view]}
      onValueChange={(value) => {
        const selected = Array.isArray(value) ? value[0] : value;
        if (selected === 'table' || selected === 'list') onViewChange(selected);
      }}
      aria-label="Вид расписания"
    >
      <ToggleGroupItem value="table" aria-label="Таблица">
        <TableIcon data-icon="inline-start" />
        Таблица
      </ToggleGroupItem>
      <ToggleGroupItem value="list" aria-label="Список">
        <LayoutListIcon data-icon="inline-start" />
        Список
      </ToggleGroupItem>
    </ToggleGroup>
  );
}
