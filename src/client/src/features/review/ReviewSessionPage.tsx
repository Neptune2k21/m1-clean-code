import { useState } from 'react';
import type { ReviewOutcome, ReviewSession } from '../../api/review-types';
import { reviewDateLabel } from '../../domain/review-dates';
import { useApiQuery } from '../shared/use-api-query';
import { listMetrics, NO_METRICS } from '../shared/queries';
import { ReviewCardItem } from './ReviewCardItem';
import { StartSessionForm } from './StartSessionForm';

const NO_CARD_DUE = 'Aucune fiche à revoir pour cette date.';

export function ReviewSessionPage() {
  const metrics = useApiQuery(listMetrics, NO_METRICS);
  const [session, setSession] = useState<ReviewSession | null>(null);
  const [reviewedCardIds, setReviewedCardIds] = useState<ReadonlySet<string>>(
    new Set(),
  );

  function startSession(started: ReviewSession) {
    setSession(started);
    setReviewedCardIds(new Set());
  }

  function markReviewed({ card }: ReviewOutcome) {
    setReviewedCardIds((ids) => new Set(ids).add(card.id));
  }

  const metricsByCode = new Map(
    metrics.data.map((metric) => [metric.code, metric]),
  );

  return (
    <section aria-labelledby="review-title">
      <h2 id="review-title">Session de revue</h2>
      <StartSessionForm onStarted={startSession} />
      {session && (
        <>
          <h3>Session du {reviewDateLabel(session.date)}</h3>
          <p>
            Fiches revues : {reviewedCardIds.size} / {session.cards.length}
          </p>
          {session.cards.length === 0 ? (
            <p>{NO_CARD_DUE}</p>
          ) : (
            <ul key={session.date} aria-label="Fiches à revoir">
              {session.cards.map((card) => (
                <ReviewCardItem
                  key={card.id}
                  card={card}
                  metric={metricsByCode.get(card.metric)}
                  onReviewed={markReviewed}
                />
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}
