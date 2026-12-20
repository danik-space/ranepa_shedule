'use client';

import { SearchInput } from '@/components/schedule/search-input';
import { ScheduleError } from '@/components/schedule/schedule-error';
import { FavoritesBar } from '@/components/schedule/favorites-bar';
import { Separator } from '@/components/ui/separator';
import { DesktopCalendar } from './desktop-calendar';
import { DesktopStats } from './desktop-stats';
import { ModeToggle } from '@/components/mode-toggle';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarRail,
} from '@/components/ui/sidebar';
import type { SelectItem, Lesson } from '@/types/schedule';

interface AppDesktopSidebarProps {
  items: SelectItem[];
  itemsLoading: boolean;
  itemsError: string | null;
  selectedItem: SelectItem | null;
  handleSelectItem: (item: SelectItem | null) => void;
  favorites: SelectItem[];
  onRemoveFavorite: (item: SelectItem) => void;
  dateRange: { from: Date; to: Date } | null;
  handleSetDateRange: (range: { from: Date; to: Date } | null) => void;
  scheduleByWeek: Record<string, Lesson[]>;
  loading: boolean;
  handleQuickSelect: (type: 'thisWeek' | 'nextWeek') => void;
}

export function AppDesktopSidebar({
  items,
  itemsLoading,
  itemsError,
  selectedItem,
  handleSelectItem,
  favorites,
  onRemoveFavorite,
  dateRange,
  handleSetDateRange,
  scheduleByWeek,
  loading,
  handleQuickSelect,
}: AppDesktopSidebarProps) {
  return (
    <Sidebar variant="inset" collapsible="offcanvas">
      <SidebarHeader className="gap-1 px-4 py-3">
        <SidebarGroupLabel className="px-0 text-base font-semibold">Расписание</SidebarGroupLabel>
        <p className="px-0 text-xs text-muted-foreground">Нижегородский институт управления</p>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Поиск</SidebarGroupLabel>
          <SidebarGroupContent className="flex flex-col gap-2">
            {itemsError ? <ScheduleError message={itemsError} /> : null}
            <SearchInput
              items={items}
              value={selectedItem}
              onValueChange={handleSelectItem}
              loading={itemsLoading}
            />
          </SidebarGroupContent>
        </SidebarGroup>

        {favorites.length > 0 ? (
          <>
            <Separator />
            <SidebarGroup>
              <SidebarGroupLabel>Избранное</SidebarGroupLabel>
              <SidebarGroupContent>
                <FavoritesBar
                  favorites={favorites}
                  selectedItem={selectedItem}
                  onSelect={handleSelectItem}
                  onRemove={onRemoveFavorite}
                  title=""
                />
              </SidebarGroupContent>
            </SidebarGroup>
          </>
        ) : null}

        <Separator />

        <SidebarGroup>
          <SidebarGroupLabel>Период</SidebarGroupLabel>
          <SidebarGroupContent>
            <DesktopCalendar
              dateRange={dateRange}
              onDateRangeChange={handleSetDateRange}
              onQuickSelect={handleQuickSelect}
            />
          </SidebarGroupContent>
        </SidebarGroup>

        {selectedItem ? (
          <>
            <Separator />
            <SidebarGroup>
              <SidebarGroupLabel>Статистика</SidebarGroupLabel>
              <SidebarGroupContent>
                <DesktopStats
                  scheduleByWeek={scheduleByWeek}
                  dateRange={dateRange}
                  loading={loading}
                />
              </SidebarGroupContent>
            </SidebarGroup>
          </>
        ) : null}
      </SidebarContent>

      <SidebarFooter className="flex-row items-center justify-between px-3 py-2">
        <span className="text-xs text-muted-foreground">Тема</span>
        <ModeToggle />
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
