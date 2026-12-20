import type { Lesson, SelectItem } from '@/types/schedule';
import { parseLessonDateTime } from '@/lib/now-next';
import { toIsoDate } from '@/lib/date-utils';

function pad(value: number): string {
  return value.toString().padStart(2, '0');
}

function formatIcsLocal(date: Date): string {
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}T${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;
}

function formatIcsUtc(date: Date): string {
  return `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}T${pad(date.getUTCHours())}${pad(date.getUTCMinutes())}${pad(date.getUTCSeconds())}Z`;
}

function hashUid(value: string): string {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16);
}

function escapeIcs(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

function foldIcsLine(line: string): string {
  if (line.length <= 75) return line;
  const parts: string[] = [];
  let remaining = line;
  parts.push(remaining.slice(0, 75));
  remaining = remaining.slice(75);
  while (remaining.length > 0) {
    parts.push(` ${remaining.slice(0, 74)}`);
    remaining = remaining.slice(74);
  }
  return parts.join('\r\n');
}

function lessonEvent(lesson: Lesson, stamp: string): string[] | null {
  const start = parseLessonDateTime(lesson.date, lesson.startTime);
  const end = parseLessonDateTime(lesson.date, lesson.endTime);
  if (!start || !end) return null;
  if (end.getTime() <= start.getTime()) {
    end.setDate(end.getDate() + 1);
  }

  const summary = `${lesson.typeName}: ${lesson.subject}`.trim();
  const description = [lesson.teacher, lesson.group, lesson.typeName]
    .filter(Boolean)
    .join(' · ');
  const uid = `${lesson.date}-${lesson.startTime.replace(':', '')}-${hashUid(lesson.id)}@ranepa-schedule`;

  return [
    'BEGIN:VEVENT',
    `UID:${escapeIcs(uid)}`,
    `DTSTAMP:${stamp}`,
    `DTSTART;TZID=Europe/Moscow:${formatIcsLocal(start)}`,
    `DTEND;TZID=Europe/Moscow:${formatIcsLocal(end)}`,
    `SUMMARY:${escapeIcs(summary)}`,
    lesson.room ? `LOCATION:${escapeIcs(lesson.room)}` : null,
    description ? `DESCRIPTION:${escapeIcs(description)}` : null,
    'END:VEVENT',
  ].filter((line): line is string => line !== null);
}

export function buildScheduleIcs(lessons: Lesson[], calendarName: string): string {
  const stamp = formatIcsUtc(new Date());
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//RANEPA Schedule//RU',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeIcs(calendarName)}`,
    'BEGIN:VTIMEZONE',
    'TZID:Europe/Moscow',
    'BEGIN:STANDARD',
    'DTSTART:20141026T020000',
    'TZOFFSETFROM:+0400',
    'TZOFFSETTO:+0300',
    'TZNAME:MSK',
    'END:STANDARD',
    'END:VTIMEZONE',
  ];

  for (const lesson of lessons) {
    const event = lessonEvent(lesson, stamp);
    if (event) lines.push(...event);
  }

  lines.push('END:VCALENDAR');
  return `${lines.map(foldIcsLine).join('\r\n')}\r\n`;
}

export function scheduleIcsFilename(item: SelectItem, weekStart: Date): string {
  const safeName = item.value.replace(/[^\p{L}\p{N}._-]+/gu, '-').replace(/^-|-$/g, '') || 'schedule';
  return `${safeName}-${toIsoDate(weekStart)}.ics`;
}

export function downloadIcs(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
