'use client';

import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { AppDesktopSidebar } from './desktop-sidebar';
import { DesktopScheduleContent } from './DesktopScheduleContent';
import { ScheduleViewToggle } from './schedule-view-toggle';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { ButtonGroup } from '@/components/ui/button-group';
import { useDesktopSchedule } from '@/hooks/use-desktop-schedule';
import { useFavorites } from '@/hooks/use-favorites';
import { useScheduleView } from '@/hooks/use-schedule-view';
import {
  formatDateShort,
  getWeekRange,
  getWeeksInRange,
  isIsoDateInRange,
  weekKey,
} from '@/lib/date-utils';
import { NowNextCard } from '@/components/schedule/now-next-card';
import { ScheduleActions } from '@/components/schedule/schedule-actions';
import type { Lesson } from '@/types/schedule';

function visibleLessons(
  dateRange: { from: Date; to: Date } | null,
  scheduleByWeek: Record<string, Lesson[]>,
): Lesson[] {
  if (!dateRange) return [];
  return getWeeksInRange(dateRange.from, dateRange.to)
    .flatMap((weekStart) => scheduleByWeek[weekKey(weekStart)] ?? [])
    .filter((lesson) => isIsoDateInRange(lesson.date, dateRange));
}

export function DesktopLayout() {
  const {
    allItems,
    itemsLoading,
    itemsError,
    selectedItem,
    handleSelectItem,
    dateRange,
    handleSetDateRange,
    scheduleByWeek,
    loading,
    error,
    handleQuickSelect,
    handleWeekShift,
    handleToday,
    reload,
  } = useDesktopSchedule();
  const { favorites, isFavorite, toggle, remove } = useFavorites(allItems);
  const { view, setView } = useScheduleView(dateRange);

  const visibleRange = dateRange ?? getWeekRange(new Date());
  const lessons = visibleLessons(dateRange, scheduleByWeek);

  return (
    <SidebarProvider>
      <AppDesktopSidebar
        items={allItems}
        itemsLoading={itemsLoading}
        itemsError={itemsError}
        selectedItem={selectedItem}
        handleSelectItem={handleSelectItem}
        favorites={favorites}
        onRemoveFavorite={remove}
        dateRange={dateRange}
        handleSetDateRange={handleSetDateRange}
        scheduleByWeek={scheduleByWeek}
        loading={loading}
        handleQuickSelect={handleQuickSelect}
      />
      <SidebarInset className="min-w-0 pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
        <header className="flex min-h-12 min-w-0 shrink-0 flex-wrap items-center gap-2 border-b px-4 py-2">
          <SidebarTrigger />
          <Separator orientation="vertical" className="h-4" />
          <h1 className="text-sm font-medium">Расписание</h1>
          <div className="ml-auto flex flex-wrap items-center gap-2">
            {selectedItem ? (
              <>
                <ButtonGroup>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => handleWeekShift(-1)}
                    aria-label="Предыдущий период"
                  >
                    <ChevronLeftIcon data-icon="inline-start" />
                  </Button>
                  <Button variant="outline" disabled className="min-w-28 tabular-nums">
                    {formatDateShort(visibleRange.from)} — {formatDateShort(visibleRange.to)}
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => handleWeekShift(1)}
                    aria-label="Следующий период"
                  >
                    <ChevronRightIcon data-icon="inline-end" />
                  </Button>
                </ButtonGroup>
                <Button variant="outline" size="sm" onClick={handleToday}>
                  Сегодня
                </Button>
                <ScheduleViewToggle view={view} onViewChange={setView} />
              </>
            ) : null}
          </div>
        </header>
        <div className="flex min-w-0 flex-1 flex-col gap-4 p-4 md:p-6">
          {selectedItem ? (
            <div className="flex flex-col gap-3">
              <p className="text-sm text-muted-foreground">{selectedItem.value}</p>
              <ScheduleActions
                selectedItem={selectedItem}
                weekStart={visibleRange.from}
                range={visibleRange}
                lessons={lessons}
                favorite={isFavorite(selectedItem)}
                onToggleFavorite={() => toggle(selectedItem)}
              />
              <NowNextCard selectedItem={selectedItem} />
            </div>
          ) : null}
          <DesktopScheduleContent
            dateRange={dateRange}
            scheduleByWeek={scheduleByWeek}
            loading={loading}
            error={error}
            hasSelection={!!selectedItem}
            view={view}
            onRetry={reload}
          />
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
