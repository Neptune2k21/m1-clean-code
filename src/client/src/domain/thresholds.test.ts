import { expect, it } from 'vitest';
import { COMPLEXITY_METRIC, COVERAGE_METRIC } from '../test/fake-review-api';
import { thresholdLabel } from './thresholds';

it('indique un minimum avec son unité', () => {
  expect(thresholdLabel(80, COVERAGE_METRIC)).toBe('≥ 80 %');
});

it('indique un maximum sans unité quand la métrique n’en a pas', () => {
  expect(thresholdLabel(10, COMPLEXITY_METRIC)).toBe('≤ 10');
});
