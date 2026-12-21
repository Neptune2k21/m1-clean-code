import { expect, it } from 'vitest';
import { deviationLabel } from './deviations';

it.each([
  [0, '0 %'],
  [0.2, '20 %'],
  [0.3, '30 %'],
  [1 / 3, '33,3 %'],
])('affiche un écart de %d comme « %s »', (rate, label) => {
  expect(deviationLabel(rate)).toBe(label);
});
