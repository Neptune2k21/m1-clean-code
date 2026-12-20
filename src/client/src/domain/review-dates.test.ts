import { expect, it } from 'vitest';
import { reviewDateLabel } from './review-dates';

it.each([null, undefined, ''])(
  'signale une fiche jamais revue (%j)',
  (date) => {
    expect(reviewDateLabel(date)).toBe('Jamais revue');
  },
);

it('affiche la date de dernière revue au format français', () => {
  expect(reviewDateLabel('2026-12-18')).toBe('18/12/2026');
});
