import { expect, it } from 'vitest';
import { levelLabel } from './levels';

it.each([
  ['LEVEL_1', 'Niveau 1'],
  ['LEVEL_6', 'Niveau 6'],
  ['STABILIZED', 'Stabilisée'],
] as const)('affiche %s comme « %s »', (level, label) => {
  expect(levelLabel(level)).toBe(label);
});
