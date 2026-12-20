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

import { Level } from '../value-objects/level.js';

export class ReviewSession {
  readonly #reviews = new Map<string, ReviewResult | null>();

  private constructor(readonly ownerId: string, readonly date: string) {
    Object.freeze(this);
  }

  static start({ownerId, context, cards, policy}: StartSession): ReviewSession {
    const session = new ReviewSession(ownerId, context.sessionDate);
    for (const card of cards) {
      if (card.ownerId === ownerId && card.level !== Level.STABILIZED && policy.isDue(card, context)) {
        session.#reviews.set(card.id, null);
      }
    }
    return session;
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
