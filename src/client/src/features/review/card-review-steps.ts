import type { Evaluation, ReviewOutcome } from '../../api/review-types';
import { isConform } from '../../domain/conformities';

/** Steps of one card during a session: measure, evaluate, then review. */
export type CardReviewStep =
  | { readonly name: 'measuring' }
  | { readonly name: 'evaluated'; readonly evaluation: Evaluation }
  | { readonly name: 'reviewed'; readonly outcome: ReviewOutcome };

export const MEASURING: CardReviewStep = { name: 'measuring' };

export function evaluated(evaluation: Evaluation): CardReviewStep {
  return { name: 'evaluated', evaluation };
}

export function reviewed(outcome: ReviewOutcome): CardReviewStep {
  return { name: 'reviewed', outcome };
}

/** A waiver is only offered for a measure that does not meet its threshold. */
export function canBeWaived(step: CardReviewStep): boolean {
  return step.name === 'evaluated' && !isConform(step.evaluation.conformity);
}
