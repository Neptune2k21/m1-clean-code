import { SystemClock } from '../../../../src/adapters/secondary/system-clock.js';

describe('SystemClock', () => {
  it.each([
    [new Date(2026, 0, 5, 0, 0), '2026-01-05'],
    [new Date(2026, 0, 5, 23, 59), '2026-01-05'],
    [new Date(2026, 11, 31, 12, 0), '2026-12-31'],
  ])('gives the local calendar day of %s', (now, expected) => {
    expect(new SystemClock(() => now).today().value).toBe(expected);
  });

  it('reads the current time by default', () => {
    const before = new SystemClock(() => new Date()).today();

    expect(new SystemClock().today().daysSince(before)).toBeLessThanOrEqual(1);
  });
});
