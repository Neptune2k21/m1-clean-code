import type { Comparison, Metric } from '../api/review-types';

const COMPARISON_SYMBOLS: Record<Comparison, string> = {
  AT_LEAST: '≥',
  AT_MOST: '≤',
};

const NO_UNIT = '—';

/** Describes the expected value of a metric, e.g. « ≥ 80 % » or « ≤ 10 ». */
export function thresholdLabel(threshold: number, metric: Metric): string {
  const unit = metric.unit === NO_UNIT ? '' : ` ${metric.unit}`;
  return `${COMPARISON_SYMBOLS[metric.comparison]} ${threshold}${unit}`;
}
