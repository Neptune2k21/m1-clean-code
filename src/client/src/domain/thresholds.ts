import type { Comparison, Metric } from '../api/review-types';

const COMPARISON_SYMBOLS: Record<Comparison, string> = {
  AT_LEAST: '≥',
  AT_MOST: '≤',
};

export const NO_UNIT = '—';

/** Describes the expected value of a metric, e.g. « ≥ 80 % » or « ≤ 10 ». */
export function thresholdLabel(
  threshold: number,
  { comparison, unit }: Pick<Metric, 'comparison' | 'unit'>,
): string {
  const unitSuffix = unit === NO_UNIT ? '' : ` ${unit}`;
  return `${COMPARISON_SYMBOLS[comparison]} ${threshold}${unitSuffix}`;
}
