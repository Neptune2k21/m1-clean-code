import { Measure } from '../../../../src/domain/value-objects/measure.js';
import { Threshold } from '../../../../src/domain/value-objects/threshold.js';
import { AtLeast, AtMost } from '../../../../src/domain/metrics/comparison.js';

describe('Comparison', () => {
  const threshold = new Threshold(10);

  it.each([
    [new AtLeast(), 9, false],
    [new AtLeast(), 10, true],
    [new AtLeast(), 11, true],
    [new AtMost(), 9, true],
    [new AtMost(), 10, true],
    [new AtMost(), 11, false],
  ] as const)('%o compares %i with 10', (comparison, value, expected) => {
    expect(comparison.accepts(new Measure(value), threshold)).toBe(expected);
  });
});
