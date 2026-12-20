import { useState, type FormEvent } from 'react';
import { useReviewApi } from '../../api/review-api-context';
import type { Card, Metric, ReviewOutcome } from '../../api/review-types';
import { levelLabel } from '../../domain/levels';
import { thresholdLabel } from '../../domain/thresholds';
import { errorMessage } from '../shared/error-message';
import {
  canBeWaived,
  evaluated,
  MEASURING,
  reviewed,
  type CardReviewStep,
} from './card-review-steps';
import { EvaluationResult } from './EvaluationResult';
import { ReviewOutcomeSummary } from './ReviewOutcomeSummary';

interface ReviewCardItemProps {
  readonly card: Card;
  readonly metric?: Metric;
  readonly onReviewed: (outcome: ReviewOutcome) => void;
}

const TO_DO = 'À faire';

export function ReviewCardItem({
  card,
  metric,
  onReviewed,
}: ReviewCardItemProps) {
  const api = useReviewApi();
  const [measure, setMeasure] = useState('');
  const [step, setStep] = useState<CardReviewStep>(MEASURING);
  const [error, setError] = useState<string | null>(null);

  async function callApi(action: () => Promise<CardReviewStep>) {
    try {
      setStep(await action());
      setError(null);
    } catch (failure) {
      setError(errorMessage(failure));
    }
  }

  function evaluate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void callApi(async () =>
      evaluated(
        await api.evaluateMeasure(card.id, { measuredValue: Number(measure) }),
      ),
    );
  }

  function review(forceConformity: boolean) {
    void callApi(async () => {
      const outcome = await api.reviewCard(card.id, {
        measuredValue: Number(measure),
        forceConformity,
      });
      onReviewed(outcome);
      return reviewed(outcome);
    });
  }

  function changeMeasure(value: string) {
    setMeasure(value);
    setStep(MEASURING);
  }

  return (
    <li aria-label={card.module}>
      <h3>{card.module}</h3>
      <p>
        {metric?.label ?? card.metric} :{' '}
        {metric ? thresholdLabel(card.threshold, metric) : card.threshold} ·{' '}
        {levelLabel(card.level)}
      </p>
      {step.name === 'reviewed' ? (
        <ReviewOutcomeSummary outcome={step.outcome} />
      ) : (
        <>
          <p>{TO_DO}</p>
          <form aria-label={`Mesure de ${card.module}`} onSubmit={evaluate}>
            <label>
              Mesure
              <input
                type="number"
                min="0"
                step="any"
                required
                value={measure}
                onChange={(event) => changeMeasure(event.target.value)}
              />
            </label>
            <button type="submit">Évaluer</button>
          </form>
        </>
      )}
      {step.name === 'evaluated' && (
        <>
          <EvaluationResult evaluation={step.evaluation} metric={metric} />
          <button type="button" onClick={() => review(false)}>
            Valider la revue
          </button>
          {canBeWaived(step) && (
            <button type="button" onClick={() => review(true)}>
              Forcer la conformité (dérogation)
            </button>
          )}
        </>
      )}
      {error && <p role="alert">{error}</p>}
    </li>
  );
}
