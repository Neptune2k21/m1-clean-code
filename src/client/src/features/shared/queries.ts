import type { ReviewApi } from '../../api/review-api';
import type { Metric } from '../../api/review-types';

export const NO_METRICS: Metric[] = [];

export function listMetrics(api: ReviewApi): Promise<Metric[]> {
  return api.getMetrics();
}
