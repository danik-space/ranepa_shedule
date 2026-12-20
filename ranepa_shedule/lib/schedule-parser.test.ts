import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { lessonTypeFromRaw, parseApiSchedule } from './schedule-parser.ts';

const weekStart = new Date(2026, 11, 14);
const weekEnd = new Date(2026, 11, 20);

describe('lessonTypeFromRaw', () => {
  it('maps group exam strings to exam', () => {
    assert.deepEqual(lessonTypeFromRaw('Экз, Ик-731'), {
      type: 'exam',
      typeName: 'Экзамен',
    });
  });

  it('maps group credit strings to credit', () => {
    assert.deepEqual(lessonTypeFromRaw('Зач, Ик-731'), {
      type: 'credit',
      typeName: 'Зачёт',
    });
  });

  it('maps teacher exam and credit strings', () => {
    assert.equal(lessonTypeFromRaw('Экз').type, 'exam');
    assert.equal(lessonTypeFromRaw('Зач').type, 'credit');
  });

  it('keeps lectures and practices distinct from exams', () => {
    assert.equal(lessonTypeFromRaw('Лек, Ик-730').type, 'lec');
    assert.equal(lessonTypeFromRaw('Прак, Ик-731').type, 'prac');
    assert.equal(lessonTypeFromRaw('Лаб, Ик-731').type, 'lab');
  });
});

describe('parseApiSchedule', () => {
  it('parses exam and credit rows for Ик-731', () => {
    const lessons = parseApiSchedule(
      [
        {
          xdt: '2026-12-17T09:50:00',
          nf: '09:50',
          kf: '11:10',
          number: 'СДО',
          group: 'Ик-731',
          subject: 'Многомерный анализ данных',
          teacher: 'Окулич В. И.',
          type: 'Экз, Ик-731',
        },
        {
          xdt: '2026-12-16T13:00:00',
          nf: '13:00',
          kf: '14:20',
          number: '301',
          group: 'Ик-731',
          subject: 'Проектирование информационных систем',
          teacher: 'Иванов И. И.',
          type: 'Зач, Ик-731',
        },
        {
          xdt: '2026-12-18T09:50:00',
          nf: '09:50',
          kf: '11:10',
          number: 'СДО',
          group: 'Ик-731',
          subject: 'Методология и современные средства создания баз данных',
          teacher: 'Петров П. П.',
          type: 'Экз, Ик-731',
        },
      ],
      weekStart,
      weekEnd,
    );

    assert.equal(lessons.length, 3);
    assert.equal(lessons[0]?.type, 'credit');
    assert.equal(lessons[0]?.typeName, 'Зачёт');
    assert.equal(lessons[1]?.type, 'exam');
    assert.equal(lessons[1]?.typeName, 'Экзамен');
    assert.equal(lessons[1]?.subject, 'Многомерный анализ данных');
    assert.equal(lessons[2]?.type, 'exam');
    assert.notEqual(lessons[1]?.type, 'prac');
  });
});
