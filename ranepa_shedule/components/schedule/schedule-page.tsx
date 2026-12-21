'use client';

import { useSchedule } from '@/hooks/use-schedule';
import { useFavorites } from '@/hooks/use-favorites';
import { isFullWeekRange } from '@/lib/date-utils';
import { SearchInput } from './search-input';
import { PeriodPicker } from './period-picker';
import { DayTabs } from './day-tabs';
import { ScheduleContent } from './schedule-content';
import { ScheduleError } from './schedule-error';
import { NowNextCard } from './now-next-card';
import { FavoritesBar } from './favorites-bar';
import { ScheduleActions } from './schedule-actions';
import { ModeToggle } from '@/components/mode-toggle';
import { InstallBanner } from '@/components/pwa/install-banner';

export function SchedulePage() {
  const {
    allItems,
    itemsLoading,
    itemsError,
    selectedItem,
    handleSelectItem,
    dateRange,
    selectedWeek,
    activeDayIndex,
    scheduleData,
    loading,
    error,
    handleSetDateRange,
    handleQuickSelect,
    handleRangeShift,
    handleToday,
    handleDayChange,
    reload,
  } = useSchedule();
  const { favorites, isFavorite, toggle, remove } = useFavorites(allItems);
  const showDayTabs = isFullWeekRange(dateRange);

  return (
    <div className="safe-area-page min-h-dvh bg-background">
      <div className="mx-auto flex max-w-3xl flex-col gap-5">
        <InstallBanner />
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
          range={dateRange}
          lessons={scheduleData}
          favorite={isFavorite(selectedItem)}
          onToggleFavorite={() => {
            if (selectedItem) toggle(selectedItem);
          }}
        />

        <NowNextCard selectedItem={selectedItem} />

        <PeriodPicker
          dateRange={dateRange}
          onDateRangeChange={handleSetDateRange}
          onQuickSelect={handleQuickSelect}
          onShift={handleRangeShift}
          onToday={handleToday}
        />

        {showDayTabs ? (
          <DayTabs
            weekStart={selectedWeek}
            activeDayIndex={activeDayIndex}
            scheduleData={scheduleData}
            onDayChange={handleDayChange}
          />
        ) : null}

        <ScheduleContent
          dateRange={dateRange}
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
