import type { ReviewCard } from '../cards/review-card.js';
import type { DueCardsPolicy, ReviewContext } from './due-cards-policy.js';

export class CalendarDueCardsPolicy implements DueCardsPolicy {
  isDue(card: ReviewCard, context: ReviewContext): boolean {
    return card.level.delayInDays !== null;
  }
}
