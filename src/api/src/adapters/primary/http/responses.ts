import type { StartedReviewSession } from '../../../application/sessions/start-review-session.js';
import type { ReviewCard } from '../../../domain/cards/review-card.js';
import type { Metric } from '../../../domain/metrics/metric.js';

export interface MetricResponse {
  readonly code: string;
  readonly label: string;
  readonly unit: string;
  readonly comparison: string;
}

export interface CardResponse {
  readonly id: string;
  readonly module: string;
  readonly metric: string;
  readonly threshold: number;
  readonly tags: string[];
  readonly level: string;
  readonly lastReviewDate: string | null;
}

export interface ReviewSessionResponse {
  readonly date: string;
  readonly cards: CardResponse[];
}

export function toMetricResponse(metric: Metric): MetricResponse {
  return {
    code: metric.code,
    label: metric.label,
    unit: metric.unit,
    comparison: metric.comparison.code,
  };
}

export function toCardResponse(card: ReviewCard): CardResponse {
  return {
    id: card.id.value,
    module: card.module.value,
    metric: card.metric.code,
    threshold: card.threshold.value,
    tags: card.tags.map((tag) => tag.value),
    level: card.level.code,
    lastReviewDate: card.lastReviewDate?.value ?? null,
  };
}

export function toReviewSessionResponse(
  session: StartedReviewSession,
): ReviewSessionResponse {
  return {
    date: session.date.value,
    cards: session.cards.map(toCardResponse),
  };
}
