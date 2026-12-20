import type { Level } from '../api/review-types';

const LEVEL_LABELS: Record<Level, string> = {
  LEVEL_1: 'Niveau 1',
  LEVEL_2: 'Niveau 2',
  LEVEL_3: 'Niveau 3',
  LEVEL_4: 'Niveau 4',
  LEVEL_5: 'Niveau 5',
  LEVEL_6: 'Niveau 6',
  STABILIZED: 'Stabilisée',
};

export function levelLabel(level: Level): string {
  return LEVEL_LABELS[level];
}
