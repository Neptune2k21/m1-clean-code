import type { CardReviewOutcome } from '../../../application/sessions/record-card-review.js';
import type { StartedReviewSession } from '../../../application/sessions/start-review-session.js';
import type { ReviewCard } from '../../../domain/cards/review-card.js';
import type { Evaluation } from '../../../domain/metrics/evaluation.js';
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

export interface EvaluationResponse {
  readonly measuredValue: number;
  readonly threshold: number;
  readonly comparison: string;
  readonly deviationRate: number;
  readonly conformity: string;
}

export interface ReviewOutcomeResponse {
  readonly card: CardResponse;
  readonly evaluation: EvaluationResponse;
  readonly previousLevel: string;
  readonly waived: boolean;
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

export function toEvaluationResponse(
  evaluation: Evaluation,
): EvaluationResponse {
  return {
    measuredValue: evaluation.measuredValue,
    threshold: evaluation.threshold,
    comparison: evaluation.comparison,
    deviationRate: evaluation.deviationRate,
    conformity: evaluation.conformity,
  };
}

export function toReviewOutcomeResponse(
  outcome: CardReviewOutcome,
): ReviewOutcomeResponse {
  return {
    card: toCardResponse(outcome.card),
    evaluation: toEvaluationResponse(outcome.evaluation),
    previousLevel: outcome.previousLevel.code,
    waived: outcome.waived,
  };
}
