import { describe, expect, it } from 'vitest';
import { buildEarnings, type EarningsInput } from './earnings-summary.js';

const CLASS = { id: 'class-1', name: 'English Conversation Group A', tutorRate: 100_000 };

function input(overrides: Partial<EarningsInput> = {}): EarningsInput {
  return {
    classes: [CLASS],
    logbooks: [],
    earnings: [],
    ...overrides,
  };
}

describe('buildEarnings', () => {
  it('adds up approved earnings at the locked-in rate', () => {
    const summary = buildEarnings(
      input({
        earnings: [
          { lessonId: 'l1', rate: 90_000, amount: 135_000 },
          { lessonId: 'l2', rate: 90_000, amount: 90_000 },
        ],
      }),
    );

    expect(summary.earnedToDate).toBe(225_000);
    expect(summary.waitingForApproval).toBe(0);
    expect(summary.lessons).toEqual([]);
  });

  it('counts submitted lessons at the current rate while they wait', () => {
    const summary = buildEarnings(
      input({
        logbooks: [
          {
            id: 'lb1',
            classId: 'class-1',
            month: '2026-10',
            status: 'submitted',
            lessons: [{ id: 'l3', classId: 'class-1', startAt: '2026-10-01T09:00:00Z', endAt: '2026-10-01T10:30:00Z', hours: 1.5 }],
          },
        ],
      }),
    );

    expect(summary.waitingForApproval).toBe(150_000);
    expect(summary.earnedToDate).toBe(0);
    expect(summary.lessons[0]).toMatchObject({ lessonId: 'l3', rate: 100_000, amount: 150_000 });
  });

  it('does not count an approved lesson twice', () => {
    const summary = buildEarnings(
      input({
        logbooks: [
          {
            id: 'lb1',
            classId: 'class-1',
            month: '2026-10',
            status: 'approved',
            lessons: [{ id: 'l1', classId: 'class-1', startAt: '2026-10-01T09:00:00Z', endAt: '2026-10-01T10:30:00Z', hours: 1.5 }],
          },
        ],
        earnings: [{ lessonId: 'l1', rate: 90_000, amount: 135_000 }],
      }),
    );

    expect(summary.earnedToDate).toBe(135_000);
    expect(summary.waitingForApproval).toBe(0);
    expect(summary.lessons).toHaveLength(1);
    expect(summary.lessons[0]).toMatchObject({ rate: 90_000, amount: 135_000 });
  });

  it('ignores logbooks that are still a draft', () => {
    const summary = buildEarnings(
      input({
        logbooks: [
          {
            id: 'lb1',
            classId: 'class-1',
            month: '2026-10',
            status: 'draft',
            lessons: [{ id: 'l1', classId: 'class-1', startAt: '2026-10-01T09:00:00Z', endAt: '2026-10-01T10:30:00Z', hours: 1.5 }],
          },
        ],
      }),
    );

    expect(summary.waitingForApproval).toBe(0);
    expect(summary.lessons).toEqual([]);
  });

  it('is empty when there is nothing yet', () => {
    const summary = buildEarnings(input());

    expect(summary).toMatchObject({ tutorRate: 100_000, earnedToDate: 0, waitingForApproval: 0, lessons: [] });
  });

  it('takes the current rate from the class of the most recent lesson', () => {
    const summary = buildEarnings(
      input({
        classes: [
          { id: 'class-1', name: 'Group A', tutorRate: 100_000 },
          { id: 'class-2', name: 'Group B', tutorRate: 120_000 },
        ],
        logbooks: [
          {
            id: 'lb1',
            classId: 'class-1',
            month: '2026-09',
            status: 'approved',
            lessons: [{ id: 'l1', classId: 'class-1', startAt: '2026-09-01T09:00:00Z', endAt: '2026-09-01T10:30:00Z', hours: 1.5 }],
          },
          {
            id: 'lb2',
            classId: 'class-2',
            month: '2026-10',
            status: 'submitted',
            lessons: [{ id: 'l2', classId: 'class-2', startAt: '2026-10-01T09:00:00Z', endAt: '2026-10-01T10:30:00Z', hours: 1.5 }],
          },
        ],
      }),
    );

    expect(summary.tutorRate).toBe(120_000);
    expect(summary.lessons.map((lesson) => lesson.lessonId)).toEqual(['l2', 'l1']);
  });
});
