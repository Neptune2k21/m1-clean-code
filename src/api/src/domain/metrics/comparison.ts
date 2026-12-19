import type { Measure } from '../value-objects/measure.js';
import type { Threshold } from '../value-objects/threshold.js';

export interface Comparison {
  readonly code: string;
  accepts(measure: Measure, threshold: Threshold): boolean;
}

export class AtLeast implements Comparison {
  readonly code = 'AT_LEAST';

  accepts(measure: Measure, threshold: Threshold): boolean {
    return measure.value >= threshold.value;
  }
}

export class AtMost implements Comparison {
  readonly code = 'AT_MOST';

  accepts(measure: Measure, threshold: Threshold): boolean {
    return measure.value <= threshold.value;
  }
}
