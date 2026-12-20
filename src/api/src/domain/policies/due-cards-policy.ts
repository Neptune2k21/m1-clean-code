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

export function reviewContextOn(
  sessionDate: ReviewDate,
  firstSessionDate: ReviewDate | null,
): ReviewContext {
  const calendarStart = firstSessionDate?.isBefore(sessionDate)
    ? firstSessionDate
    : sessionDate;

  return { sessionDate, dayNumber: sessionDate.daysSince(calendarStart) + 1 };
}
