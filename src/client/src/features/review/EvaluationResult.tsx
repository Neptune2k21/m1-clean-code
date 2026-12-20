import type { Evaluation, Metric } from '../../api/review-types';
import { conformityLabel } from '../../domain/conformities';
import { deviationLabel } from '../../domain/deviations';
import { NO_UNIT, thresholdLabel } from '../../domain/thresholds';

interface EvaluationResultProps {
  readonly evaluation: Evaluation;
  readonly metric?: Metric;
}

export function EvaluationResult({
  evaluation,
  metric,
}: EvaluationResultProps) {
  const expected = thresholdLabel(evaluation.threshold, {
    comparison: evaluation.comparison,
    unit: metric?.unit ?? NO_UNIT,
  });

  return (
    <dl
      aria-label="Résultat de l’évaluation"
      data-conformity={evaluation.conformity}
    >
      <dt>Mesure</dt>
      <dd>{evaluation.measuredValue}</dd>
      <dt>Attendu</dt>
      <dd>{expected}</dd>
      <dt>Écart</dt>
      <dd>{deviationLabel(evaluation.deviationRate)}</dd>
      <dt>Conformité</dt>
      <dd>{conformityLabel(evaluation.conformity)}</dd>
    </dl>
  );
}
