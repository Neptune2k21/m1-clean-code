import type { Measure } from '../value-objects/measure.js';
import type { Threshold } from '../value-objects/threshold.js';
import type { Metric } from './metric.js';

const MINOR_DEVIATION_LIMIT = 0.2;

export type Conformity = 'CONFORM' | 'MINOR_DEVIATION' | 'MAJOR_DEVIATION';

export interface Evaluation {
  readonly measuredValue: number;
  readonly threshold: number;
  readonly comparison: string;
  readonly deviationRate: number;
  readonly conformity: Conformity;
}

export function evaluate(
  metric: Metric,
  threshold: Threshold,
  measure: Measure,
): Evaluation {
  const deviationRate = metric.deviationRate(measure, threshold);

  return Object.freeze({
    measuredValue: measure.value,
    threshold: threshold.value,
    comparison: metric.comparison.code,
    deviationRate,
    conformity: classify(deviationRate),
  });
}

function classify(deviationRate: number): Conformity {
  if (deviationRate === 0) {
    return 'CONFORM';
  }

  // A measure of 8.4 against 7 yields 0.20000000000000004.
  return deviationRate <= MINOR_DEVIATION_LIMIT + Number.EPSILON
    ? 'MINOR_DEVIATION'
    : 'MAJOR_DEVIATION';
}
