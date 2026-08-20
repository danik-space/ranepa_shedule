import type { Lesson } from '@/types/schedule';

interface LessonCardProps {
  lesson: Lesson;
}

const TYPE_LABELS: Record<string, string> = {
  lec: 'Лекция',
  prac: 'Практика',
  lab: 'Лабораторная',
};

const TYPE_COLORS: Record<string, string> = {
  lec: 'bg-blue-500/15 text-blue-700 dark:text-blue-300',
  prac: 'bg-green-500/15 text-green-700 dark:text-green-300',
  lab: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
};

export function LessonCard({ lesson }: LessonCardProps) {
  const typeLabel = TYPE_LABELS[lesson.type] ?? '—';
  const typeColor = TYPE_COLORS[lesson.type] ?? '';
  const isRemote = lesson.room.toUpperCase().includes('СДО');

  return (
    <div className="group flex gap-4 p-4 rounded-xl border border-border/50 bg-card hover:border-primary/20 hover:shadow-md transition-all duration-200">
      {/* Время — центрировано по вертикали */}
      <div className="flex flex-col items-center justify-center shrink-0">
        <span className="text-sm font-semibold tabular-nums text-foreground">
          {lesson.startTime}
        </span>
        <span className="text-xs text-muted-foreground">–</span>
        <span className="text-sm font-semibold tabular-nums text-foreground">
          {lesson.endTime}
        </span>
      </div>

      {/* Разделитель */}
      <div className="w-px bg-border shrink-0" />

      {/* Основная информация */}
      <div className="flex-1 min-w-0">
        {/* Тип пары + ФИО преподавателя */}
        <div className="flex items-center gap-2 mb-1">
          <span
            className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium ${typeColor}`}
          >
            {typeLabel}
          </span>
          {lesson.teacher && (
            <span className="text-xs text-muted-foreground shrink-0">
              {lesson.teacher}
            </span>
          )}
        </div>
        <h4 className="text-sm font-semibold leading-tight mb-1 line-clamp-2">
          {lesson.subject}
        </h4>
        {lesson.group && (
          <p className="text-xs text-muted-foreground">
            {lesson.group}
          </p>
        )}
      </div>

      {/* Кабинет справа */}
      <div className="flex flex-col items-end justify-center shrink-0">
        {isRemote ? (
          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-purple-500/15 text-purple-700 dark:text-purple-300">
            {lesson.room}
          </span>
        ) : (
          <span className="text-xs text-muted-foreground font-mono">
            {lesson.room}
          </span>
        )}
      </div>
    </div>
  );
}
