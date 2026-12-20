import { Level } from '../value-objects/level.js';
import type { Measure } from '../value-objects/measure.js';
import { evaluate } from '../metrics/evaluation.js';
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

interface RecordReview {
  readonly card: ReviewCard;
  readonly measure: Measure;
  readonly waived: boolean;
}

export class CardNotProposedError extends Error {}

export class CardAlreadyReviewedError extends Error {}

export class ReviewSession {
  readonly #reviews = new Map<string, ReviewResult | null>();

  private constructor(readonly ownerId: string, readonly date: string) {
    Object.freeze(this);
  }

  static start({ownerId, context, cards, policy, previous}: StartSession): ReviewSession {
    const session = new ReviewSession(ownerId, context.sessionDate);
    const pending = new Set(previous && previous.ownerId === ownerId && previous.date < context.sessionDate ? previous.pendingCardIds : []);
    for (const card of cards) {
      if (card.ownerId === ownerId && card.level !== Level.STABILIZED && (pending.has(card.id) || policy.isDue(card, context))) {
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

  recordReview({card, measure, waived}: RecordReview): ReviewResult {
    if (card.ownerId !== this.ownerId || !this.#reviews.has(card.id)) {
      throw new CardNotProposedError(`Card ${card.id} was not proposed in this session`);
    }

    if (this.#reviews.get(card.id) !== null) {
      throw new CardAlreadyReviewedError(`Card ${card.id} has already been reviewed in this session`);
    }

    const previousLevel = card.level;
    const evaluation = Object.freeze(evaluate(card.metric, card.threshold, measure));
    card.applyReview({evaluation, waived, sessionDate: this.date});

    const result = Object.freeze({
      cardId: card.id, evaluation, waived, previousLevel, newLevel: card.level,
    });
    this.#reviews.set(card.id, result);
    return result;
  }
}
