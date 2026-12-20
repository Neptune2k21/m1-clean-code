import { ReviewCard } from '../cards/review-card.js';
import { AtLeast } from '../metrics/comparison.js';
import { evaluate } from '../metrics/evaluation.js';
import { Metric } from '../metrics/metric.js';
import { Level } from '../value-objects/level.js';
import { Measure } from '../value-objects/measure.js';
import { ModulePath } from '../value-objects/module-path.js';
import { Threshold } from '../value-objects/threshold.js';
import { CalendarDueCardsPolicy } from './calendar-due-cards-policy.js';

function afterReviews(count: number) {
  const card = ReviewCard.create({
    id: `card-${count}`,
    ownerId: 'owner',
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
  for (const sessionDate of reviewDates.slice(0, count)) {
    card.applyReview({
      evaluation: evaluate(card.metric, card.threshold, new Measure(90)),
      sessionDate,
      waived: false,
    });
  }
  return card;
}

function context(dayNumber: number) {
  return {
    dayNumber,
    sessionDate: `2026-01-${String(dayNumber).padStart(2, '0')}`,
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
    expect(card.lastReviewDate).toBe('2025-12-10');

    expect(
      policy.isDue(card, { dayNumber: 3, sessionDate: '2025-12-11' }),
    ).toBe(true);

    expect(card.level).toBe(Level.LEVEL_3);
    expect(card.lastReviewDate).toBe('2025-12-10');
  });
});
