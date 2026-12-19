import { Measure } from '../value-objects/measure.js';
import { Threshold } from '../value-objects/threshold.js';
import { AtLeast, AtMost } from './comparison.js';
import { Metric } from './metric.js';

describe('Metric', () => {
  const minimum = new Metric('SCORE', 'Score', '%', new AtLeast());
  const maximum = new Metric('LIMIT', 'Limit', 'ms', new AtMost());

  it('uses the supplied comparison to check conformity', () => {
    const measure = new Measure(12);
    const threshold = new Threshold(10);

    expect(minimum.isConform(measure, threshold)).toBe(true);
    expect(maximum.isConform(measure, threshold)).toBe(false);
  });
});
