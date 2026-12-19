import type { Measure } from '../value-objects/measure.js';
import type { Threshold } from '../value-objects/threshold.js';
import type { Comparison } from './comparison.js';

export class Metric {
  constructor(
    readonly code: string,
    readonly label: string,
    readonly unit: string,
    readonly comparison: Comparison,
  ) {}

  isConform(measure: Measure, threshold: Threshold): boolean {
    return this.comparison.accepts(measure, threshold);
  }
}
