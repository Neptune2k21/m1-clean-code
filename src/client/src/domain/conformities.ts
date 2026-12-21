import type { Evaluation } from '../api/review-types';

type Conformity = Evaluation['conformity'];

const CONFORMITY_LABELS: Record<Conformity, string> = {
  CONFORM: 'Conforme',
  MINOR_DEVIATION: 'Écart mineur',
  MAJOR_DEVIATION: 'Écart majeur',
};

export function conformityLabel(conformity: Conformity): string {
  return CONFORMITY_LABELS[conformity];
}

export function isConform(conformity: Conformity): boolean {
  return conformity === 'CONFORM';
}
