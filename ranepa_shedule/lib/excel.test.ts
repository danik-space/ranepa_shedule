import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { Lesson, SelectItem } from '../types/schedule.ts';
import { buildScheduleXlsx, scheduleExcelFilename } from './excel.ts';

const lesson: Lesson = {
  id: '1',
  date: '2026-12-21',
  lessonNumber: 1,
  startTime: '14:20',
  endTime: '15:40',
  subject: 'Организационное обеспечение',
  type: 'prac',
  typeName: 'Практика',
  teacher: 'Кочеткова С. В.',
  room: 'СДО 304',
  group: 'Ик-731',
  dayOfWeek: 0,
};

describe('buildScheduleXlsx', () => {
  it('writes a zip workbook with lesson rows', () => {
    const bytes = buildScheduleXlsx([lesson]);
    const text = new TextDecoder().decode(bytes);
    assert.equal(bytes[0], 0x50);
    assert.equal(bytes[1], 0x4b);
    assert.match(text, /Расписание/);
    assert.match(text, /Организационное обеспечение/);
    assert.match(text, /21\.12\.2026/);
    assert.match(text, /Понедельник/);
    assert.match(text, /Кочеткова С\. В\./);
  });
});

describe('scheduleExcelFilename', () => {
  it('includes the group and selected period', () => {
    const item: SelectItem = { oid: '21803', value: 'Ик-731', type: '0' };
    assert.equal(
      scheduleExcelFilename(item, {
        from: new Date(2026, 11, 21),
        to: new Date(2026, 11, 27),
      }),
      'Ик-731-2026-12-21-2026-12-27.xlsx',
    );
  });
});
