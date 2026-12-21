import { expect, it } from 'vitest';
import { conformityLabel, isConform } from './conformities';

it.each([
  ['CONFORM', 'Conforme', true],
  ['MINOR_DEVIATION', 'Écart mineur', false],
  ['MAJOR_DEVIATION', 'Écart majeur', false],
] as const)('%s se lit « %s »', (conformity, label, conform) => {
  expect(conformityLabel(conformity)).toBe(label);
  expect(isConform(conformity)).toBe(conform);
});
