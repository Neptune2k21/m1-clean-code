import type { ReviewCard } from '../cards/review-card.js';

export interface ReviewContext {
  /** One-based calendar day, including days without a session. */
  readonly dayNumber: number;
  readonly sessionDate: string;
}

export interface DueCardsPolicy {
  isDue(card: ReviewCard, context: ReviewContext): boolean;
}
