'use client';

import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { getWeeksInRange, isIsoDateInRange, rangeDayCount, weekKey } from '@/lib/date-utils';
import type { Lesson } from '@/types/schedule';

interface DesktopStatsProps {
  scheduleByWeek: Record<string, Lesson[]>;
  dateRange: { from: Date; to: Date } | null;
  loading: boolean;
}

export function DesktopStats({ scheduleByWeek, dateRange, loading }: DesktopStatsProps) {
  const weeks = dateRange ? getWeeksInRange(dateRange.from, dateRange.to) : [];
  const lessons = weeks
    .flatMap((weekStart) => scheduleByWeek[weekKey(weekStart)] ?? [])
    .filter((lesson) => (dateRange ? isIsoDateInRange(lesson.date, dateRange) : false));
  const stats = [
    { label: 'Занятий', value: lessons.length },
    { label: 'Дней', value: dateRange ? rangeDayCount(dateRange) : 0 },
    { label: 'Дисциплин', value: new Set(lessons.map((lesson) => lesson.subject)).size },
    { label: 'Преподавателей', value: new Set(lessons.map((lesson) => lesson.teacher).filter(Boolean)).size },
  ];

  return (
    <div className="grid grid-cols-2 gap-2">
      {stats.map((stat) => (
        <Card key={stat.label} size="sm">
          <CardHeader>
            <CardDescription>{stat.label}</CardDescription>
            <CardTitle>
              {loading ? <Skeleton className="h-5 w-8" /> : stat.value}
            </CardTitle>
          </CardHeader>
        </Card>
      ))}
    </div>
  );
}
