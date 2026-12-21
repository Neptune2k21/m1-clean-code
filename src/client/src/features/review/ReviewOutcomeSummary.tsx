import type { ReviewOutcome } from '../../api/review-types';
import { levelLabel } from '../../domain/levels';

export function ReviewOutcomeSummary({ outcome }: { outcome: ReviewOutcome }) {
  const levelChange = `${levelLabel(outcome.previousLevel)} → ${levelLabel(outcome.card.level)}`;

  return (
    <p role="status">
      Revue enregistrée : {levelChange}
      {outcome.waived && ' (dérogation)'}
    </p>
  );
}
