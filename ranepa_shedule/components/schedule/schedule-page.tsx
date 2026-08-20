'use client';

import { useSchedule } from '@/hooks/use-schedule';
import { SearchInput } from './search-input';
import { ScheduleNav } from './schedule-nav';
import { DayTabs } from './day-tabs';
import { ScheduleContent } from './schedule-content';
import { ModeToggle } from '@/components/mode-toggle';

export function SchedulePage() {
  const {
    searchTerm,
    setSearchTerm,
    searchResults,
    showResults,
    setShowResults,
    selectedItem,
    handleSelectItem,
    selectedWeek,
    activeDayIndex,
    scheduleData,
    loading,
    handleWeekChange,
    handleToday,
    handleDayChange,
  } = useSchedule();

  return (
    <div className="min-h-screen bg-background py-6 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto">
        {/* Title */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Расписание
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Нижегородский институт управления
            </p>
          </div>
          <ModeToggle />
        </div>

        {/* Search */}
        <SearchInput
          value={searchTerm}
          onChange={setSearchTerm}
          results={searchResults}
          onSelected={handleSelectItem}
          showResults={showResults}
          onOpenResults={() => setShowResults(true)}
          onCloseResults={() => setShowResults(false)}
          onClear={() => {
            setSearchTerm('');
            setShowResults(false);
          }}
        />

        {/* Week navigation */}
        <ScheduleNav
          weekStart={selectedWeek}
          onPrevWeek={() => handleWeekChange(-1)}
          onNextWeek={() => handleWeekChange(1)}
          onToday={handleToday}
        />

        {/* Day tabs */}
        <DayTabs
          weekStart={selectedWeek}
          activeDayIndex={activeDayIndex}
          scheduleData={scheduleData}
          onDayChange={handleDayChange}
        />

        {/* Schedule content */}
        <ScheduleContent
          weekStart={selectedWeek}
          activeDayIndex={activeDayIndex}
          scheduleData={scheduleData}
          selectedItem={selectedItem}
          loading={loading}
        />
      </div>
    </div>
  );
}
