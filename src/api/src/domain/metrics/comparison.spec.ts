import { Measure } from '../value-objects/measure.js';
import { Threshold } from '../value-objects/threshold.js';
import { AtLeast, AtMost } from './comparison.js';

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

describe('AtMost', () => {
  it.each([
    [9, true],
    [10, true],
    [11, false],
  ] as const)('compares %i with a maximum of 10', (value, expected) => {
    const comparison = new AtMost();
    expect(comparison.accepts(new Measure(value), new Threshold(10))).toBe(expected);
  });
});
