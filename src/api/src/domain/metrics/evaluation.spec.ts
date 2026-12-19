import { Measure } from '../value-objects/measure.js';
import { Threshold } from '../value-objects/threshold.js';
import { AtLeast, AtMost } from './comparison.js';
import { evaluate } from './evaluation.js';
import { Metric } from './metric.js';

describe('evaluate', () => {
  const coverage = new Metric('TEST_COVERAGE', 'Coverage', '%', new AtLeast());
  const complexity = new Metric('CYCLOMATIC_COMPLEXITY', 'Complexity', '—', new AtMost());

  it.each([
    [complexity, 10, 0, 'AT_MOST'],
    [complexity, 10, 10, 'AT_MOST'],
    [coverage, 80, 80, 'AT_LEAST'],
    [coverage, 80, 90, 'AT_LEAST'],
  ] as const)('reports conformity for %o with threshold %i and measure %i',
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
});
