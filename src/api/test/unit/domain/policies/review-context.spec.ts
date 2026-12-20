import { reviewContextOn } from '../../../../src/domain/policies/due-cards-policy.js';
import { ReviewDate } from '../../../../src/domain/value-objects/review-date.js';

describe('reviewContextOn', () => {
  const date = (value: string) => new ReviewDate(value);

  it('opens the calendar on day 1 for a first session', () => {
    const context = reviewContextOn(date('2026-01-10'), null);

    expect(context).toEqual({ sessionDate: date('2026-01-10'), dayNumber: 1 });
  });

  it.each([
    ['2026-01-01', 1],
    ['2026-01-02', 2],
    ['2026-01-13', 13],
    ['2026-02-01', 32],
  ])(
    'numbers %s as day %i from a first session on 2026-01-01',
    (value, day) => {
      expect(reviewContextOn(date(value), date('2026-01-01')).dayNumber).toBe(
        day,
      );
    },
  );

  it('starts on day 1 when the session precedes the first one', () => {
    const context = reviewContextOn(date('2025-12-20'), date('2026-01-01'));

    expect(context.dayNumber).toBe(1);
  });
});
