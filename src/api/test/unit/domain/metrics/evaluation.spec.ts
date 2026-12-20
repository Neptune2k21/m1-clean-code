import { Measure } from '../../../../src/domain/value-objects/measure.js';
import { Threshold } from '../../../../src/domain/value-objects/threshold.js';
import { AtLeast, AtMost } from '../../../../src/domain/metrics/comparison.js';
import { evaluate } from '../../../../src/domain/metrics/evaluation.js';
import { Metric } from '../../../../src/domain/metrics/metric.js';

describe('evaluate', () => {
  const coverage = new Metric('TEST_COVERAGE', 'Coverage', '%', new AtLeast());
  const complexity = new Metric(
    'CYCLOMATIC_COMPLEXITY',
    'Complexity',
    '—',
    new AtMost(),
  );

  it.each([
    [complexity, 10, 0, 'AT_MOST'],
    [complexity, 10, 10, 'AT_MOST'],
    [coverage, 80, 80, 'AT_LEAST'],
    [coverage, 80, 90, 'AT_LEAST'],
  ] as const)(
    'reports conformity for %o with threshold %i and measure %i',
    (metric, limit, value, comparison) => {
      const result = evaluate(metric, new Threshold(limit), new Measure(value));

      expect(result).toEqual({
        measuredValue: value,
        threshold: limit,
        comparison,
        deviationRate: 0,
        conformity: 'CONFORM',
      });
    },
  );

  it.each([
    [complexity, 10, 12, 0.2, 'MINOR_DEVIATION'],
    [complexity, 10, 13, 0.3, 'MAJOR_DEVIATION'],
    [complexity, 7, 8.4, 0.2, 'MINOR_DEVIATION'],
    [complexity, 7, 8.4000001, 0.20000001428571426, 'MAJOR_DEVIATION'],
    [coverage, 80, 63, 0.2125, 'MAJOR_DEVIATION'],
    [coverage, 80, 72, 0.1, 'MINOR_DEVIATION'],
    [coverage, 80, 64, 0.2, 'MINOR_DEVIATION'],
  ] as const)(
    'classifies %o with threshold %f and measure %f',
    (metric, limit, value, rate, conformity) => {
      const result = evaluate(metric, new Threshold(limit), new Measure(value));

      expect(result.deviationRate).toBeCloseTo(rate, 12);
      expect(result.conformity).toBe(conformity);
    },
  );
});
