import type { ReviewCard } from '../cards/review-card.js';
import type { DueCardsPolicy, ReviewContext } from '../policies/due-cards-policy.js';
import type { ReviewResult } from './review-result.js';

interface StartSession {
  readonly ownerId: string;
  readonly context: ReviewContext;
  readonly cards: readonly ReviewCard[];
  readonly policy: DueCardsPolicy;
  readonly previous?: ReviewSession;
}

export class ReviewSession {
  readonly #reviews = new Map<string, ReviewResult | null>();

  private constructor(readonly ownerId: string, readonly date: string) {
    Object.freeze(this);
  }

  static start({ownerId, context}: StartSession): ReviewSession {
    return new ReviewSession(ownerId, context.sessionDate);
  }

  get proposedCardIds(): readonly string[] {
    return [...this.#reviews.keys()];
  }

  get pendingCardIds(): readonly string[] {
    return this.proposedCardIds.filter(id => this.#reviews.get(id) === null);
  }

  get results(): readonly ReviewResult[] {
    return [...this.#reviews.values()].filter(result => result !== null);
  }
}
