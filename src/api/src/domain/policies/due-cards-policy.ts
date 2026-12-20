import type { ReviewCard } from '../cards/review-card.js';
import type { ReviewDate } from '../value-objects/review-date.js';

export interface ReviewContext {
  /** One-based calendar day, including days without a session. */
  readonly dayNumber: number;
  readonly sessionDate: ReviewDate;
}

export interface DueCardsPolicy {
  isDue(card: ReviewCard, context: ReviewContext): boolean;
}
