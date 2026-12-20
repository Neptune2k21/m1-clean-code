import type { ReviewCard } from '../cards/review-card.js';
import type { DueCardsPolicy, ReviewContext } from './due-cards-policy.js';

/** Schedules each active level on multiples of its delay in the shared calendar. */
export class CalendarDueCardsPolicy implements DueCardsPolicy {
  isDue(card: ReviewCard, context: ReviewContext): boolean {
    const delay = card.level.delayInDays;
    return delay !== null && context.dayNumber % delay === 0;
  }
}
