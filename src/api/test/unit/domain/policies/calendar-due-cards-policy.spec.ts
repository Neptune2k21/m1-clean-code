import { ReviewCard } from '../../../../src/domain/cards/review-card.js';
import { AtLeast } from '../../../../src/domain/metrics/comparison.js';
import { Metric } from '../../../../src/domain/metrics/metric.js';
import { CardId } from '../../../../src/domain/value-objects/card-id.js';
import { Level } from '../../../../src/domain/value-objects/level.js';
import { Measure } from '../../../../src/domain/value-objects/measure.js';
import { ModulePath } from '../../../../src/domain/value-objects/module-path.js';
import { OwnerId } from '../../../../src/domain/value-objects/owner-id.js';
import { ReviewDate } from '../../../../src/domain/value-objects/review-date.js';
import { Threshold } from '../../../../src/domain/value-objects/threshold.js';
import { CalendarDueCardsPolicy } from '../../../../src/domain/policies/calendar-due-cards-policy.js';

function afterReviews(count: number) {
  const card = ReviewCard.create({
    id: new CardId(`card-${count}`),
    ownerId: new OwnerId('owner'),
    module: new ModulePath('src/order.ts'),
    metric: new Metric('TEST_COVERAGE', 'Coverage', '%', new AtLeast()),
    threshold: new Threshold(80),
  });
  const reviewDates = [
    '2025-12-09',
    '2025-12-10',
    '2025-12-11',
    '2025-12-13',
    '2025-12-16',
    '2025-12-21',
  ];
  for (const reviewDate of reviewDates.slice(0, count)) {
    card.review({
      measure: new Measure(90),
      waived: false,
      reviewDate: new ReviewDate(reviewDate),
    });
  }
  return card;
}

function context(dayNumber: number) {
  return {
    dayNumber,
    sessionDate: new ReviewDate(
      `2026-01-${String(dayNumber).padStart(2, '0')}`,
    ),
  };
}

describe('CalendarDueCardsPolicy', () => {
  const policy = new CalendarDueCardsPolicy();

  it('never schedules a stabilized card', () => {
    const card = afterReviews(6);
    expect(card.level).toBe(Level.STABILIZED);

    for (let day = 1; day <= 17; day++) {
      expect(policy.isDue(card, context(day))).toBe(false);
    }
  });

  const cards = [0, 1, 2, 3, 4, 5].map(afterReviews);

  it.each([
    [1, [1]],
    [2, [1, 2]],
    [3, [1, 3]],
    [4, [1, 2]],
    [5, [1, 4]],
    [6, [1, 2, 3]],
    [7, [1]],
    [8, [1, 2, 5]],
    [9, [1, 3]],
    [10, [1, 2, 4]],
    [11, [1]],
    [12, [1, 2, 3]],
    [13, [1, 6]],
    [14, [1, 2]],
    [15, [1, 3, 4]],
    [16, [1, 2, 5]],
    [17, [1]],
  ] as const)('schedules the expected levels on day %i', (day, expected) => {
    const session = context(day);
    const due = cards.filter((card) => policy.isDue(card, session));

    expect(due.map((card) => card.level.code)).toEqual(
      expected.map((level) => `LEVEL_${level}`),
    );
  });

  it('uses the calendar day even when the last review was yesterday', () => {
    const card = afterReviews(2);
    expect(card.level).toBe(Level.LEVEL_3);
    expect(card.lastReviewDate?.value).toBe('2025-12-10');

    expect(
      policy.isDue(card, {
        dayNumber: 3,
        sessionDate: new ReviewDate('2025-12-11'),
      }),
    ).toBe(true);

    expect(card.level).toBe(Level.LEVEL_3);
    expect(card.lastReviewDate?.value).toBe('2025-12-10');
  });
});
