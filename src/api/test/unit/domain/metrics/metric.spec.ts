import { Measure } from '../../../../src/domain/value-objects/measure.js';
import { Threshold } from '../../../../src/domain/value-objects/threshold.js';
import { AtLeast, AtMost } from '../../../../src/domain/metrics/comparison.js';
import { Metric } from '../../../../src/domain/metrics/metric.js';

describe('Metric', () => {
  const minimum = new Metric('SCORE', 'Score', '%', new AtLeast());
  const maximum = new Metric('LIMIT', 'Limit', 'ms', new AtMost());

  it('uses the supplied comparison to check conformity', () => {
    const measure = new Measure(12);
    const threshold = new Threshold(10);

    expect(minimum.isConform(measure, threshold)).toBe(true);
    expect(maximum.isConform(measure, threshold)).toBe(false);
  });

  it.each([
    [minimum, 64, 80, 0.2],
    [minimum, 80, 80, 0],
    [minimum, 90, 80, 0],
    [maximum, 0, 10, 0],
    [maximum, 10, 10, 0],
    [maximum, 12, 10, 0.2],
    [maximum, 8.4, 7, 0.2],
  ] as const)(
    '%o deviation for %f against %f',
    (metric, value, limit, rate) => {
      const actual = metric.deviationRate(
        new Measure(value),
        new Threshold(limit),
      );
      expect(actual).toBeCloseTo(rate, 12);
    },
  );
});
