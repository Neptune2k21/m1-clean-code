import {
  InvalidReviewDateError,
  ReviewDate,
} from '../../../../src/domain/value-objects/review-date.js';

describe('ReviewDate', () => {
  it.each(['2026-01-15', '2024-02-29', '1999-12-31'])('accepts %s', (input) => {
    expect(new ReviewDate(input).value).toBe(input);
  });

  it.each([
    '',
    '2026-1-15',
    '15/01/2026',
    '2026-01-15T10:00:00Z',
    '2026-13-01',
    '2026-02-29',
    '2026-04-31',
  ])('rejects %j', (input) => {
    expect(() => new ReviewDate(input)).toThrow(InvalidReviewDateError);
  });

  it('compares calendar days', () => {
    const lastDayOfYear = new ReviewDate('2025-12-31');
    const newYear = new ReviewDate('2026-01-01');

    expect(lastDayOfYear.isBefore(newYear)).toBe(true);
    expect(newYear.isBefore(lastDayOfYear)).toBe(false);
    expect(newYear.isBefore(new ReviewDate('2026-01-01'))).toBe(false);
  });

  it.each([
    ['2026-01-15', '2026-01-15', 0],
    ['2026-01-15', '2026-01-02', 13],
    ['2026-03-01', '2026-02-28', 1],
    ['2026-01-01', '2025-12-31', 1],
    ['2026-01-02', '2026-01-15', -13],
  ])('counts the days from %s back to %s', (date, other, days) => {
    expect(new ReviewDate(date).daysSince(new ReviewDate(other))).toBe(days);
  });

  it('is equal to another date for the same day', () => {
    const date = new ReviewDate('2026-01-15');

    expect(date.equals(new ReviewDate('2026-01-15'))).toBe(true);
    expect(date.equals(new ReviewDate('2026-01-16'))).toBe(false);
  });

  it('prevents reassignment of the value', () => {
    const date = new ReviewDate('2026-01-15');
    expect(Reflect.set(date, 'value', '2026-01-16')).toBe(false);
    expect(date.value).toBe('2026-01-15');
  });
});
