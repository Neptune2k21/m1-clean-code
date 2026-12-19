import { Measure } from '../value-objects/measure.js';
import { Threshold } from '../value-objects/threshold.js';
import { AtLeast } from './comparison.js';

describe('AtLeast', () => {
  it.each([
    [9, false],
    [10, true],
    [11, true],
  ] as const)('compares %i with a minimum of 10', (value, expected) => {
    const comparison = new AtLeast();
    expect(comparison.accepts(new Measure(value), new Threshold(10))).toBe(expected);
  });
});
