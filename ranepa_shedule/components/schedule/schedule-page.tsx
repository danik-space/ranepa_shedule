'use client';

import { useSchedule } from '@/hooks/use-schedule';
import { useFavorites } from '@/hooks/use-favorites';
import { SearchInput } from './search-input';
import { ScheduleNav } from './schedule-nav';
import { DayTabs } from './day-tabs';
import { ScheduleContent } from './schedule-content';
import { ScheduleError } from './schedule-error';
import { NowNextCard } from './now-next-card';
import { FavoritesBar } from './favorites-bar';
import { ScheduleActions } from './schedule-actions';
import { ModeToggle } from '@/components/mode-toggle';

export function SchedulePage() {
  const {
    allItems,
    itemsLoading,
    itemsError,
    selectedItem,
    handleSelectItem,
    selectedWeek,
    activeDayIndex,
    scheduleData,
    loading,
    error,
    handleWeekChange,
    handleToday,
    handleDayChange,
    reload,
  } = useSchedule();
  const { favorites, isFavorite, toggle, remove } = useFavorites(allItems);

  return (
    <div className="min-h-dvh bg-background px-4 py-6">
      <div className="mx-auto flex max-w-3xl flex-col gap-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-semibold tracking-tight">Расписание</h1>
            <p className="text-sm text-muted-foreground">
              Нижегородский институт управления
            </p>
          </div>
          <ModeToggle />
        </div>

        {itemsError ? <ScheduleError message={itemsError} /> : null}

        <SearchInput
          items={allItems}
          value={selectedItem}
          onValueChange={handleSelectItem}
          loading={itemsLoading}
        />

        <FavoritesBar
          favorites={favorites}
          selectedItem={selectedItem}
          onSelect={handleSelectItem}
          onRemove={remove}
        />

        <ScheduleActions
          selectedItem={selectedItem}
          weekStart={selectedWeek}
          lessons={scheduleData}
          favorite={isFavorite(selectedItem)}
          onToggleFavorite={() => {
            if (selectedItem) toggle(selectedItem);
          }}
        />

        <NowNextCard selectedItem={selectedItem} />

        <ScheduleNav
          weekStart={selectedWeek}
          onPrevWeek={() => handleWeekChange(-1)}
          onNextWeek={() => handleWeekChange(1)}
          onToday={handleToday}
        />

        <DayTabs
          weekStart={selectedWeek}
          activeDayIndex={activeDayIndex}
          scheduleData={scheduleData}
          onDayChange={handleDayChange}
        />

        <ScheduleContent
          weekStart={selectedWeek}
          activeDayIndex={activeDayIndex}
          scheduleData={scheduleData}
          selectedItem={selectedItem}
          loading={loading}
          error={error}
          onRetry={reload}
        />
      </div>
    </div>
  );
}
