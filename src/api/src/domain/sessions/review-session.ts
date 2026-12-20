import type { ReviewCard } from '../cards/review-card.js';
import type { ReviewResult } from '../cards/review-result.js';
import type {
  DueCardsPolicy,
  ReviewContext,
} from '../policies/due-cards-policy.js';
import type { CardId } from '../value-objects/card-id.js';
import { Level } from '../value-objects/level.js';
import type { OwnerId } from '../value-objects/owner-id.js';
import type { ReviewDate } from '../value-objects/review-date.js';

interface StartSession {
  readonly ownerId: OwnerId;
  readonly context: ReviewContext;
  readonly cards: readonly ReviewCard[];
  readonly policy: DueCardsPolicy;
  /** The owner's latest session, used for the daily limit and carried-over cards. */
  readonly previous?: ReviewSession;
}

/** A session as it was stored, used to rebuild it with its reviews. */
export interface StoredReviewSession {
  readonly ownerId: OwnerId;
  readonly date: ReviewDate;
  readonly proposedCardIds: readonly CardId[];
  readonly results: readonly ReviewResult[];
}

export class SessionAlreadyStartedError extends Error {
  constructor(date: ReviewDate) {
    super(`A review session has already been started on ${date.value}`);
    this.name = 'SessionAlreadyStartedError';
  }
}

export class CardNotProposedError extends Error {
  constructor(cardId: CardId) {
    super(`Card ${cardId.value} was not proposed in this session`);
    this.name = 'CardNotProposedError';
  }
}

export class CardAlreadyReviewedError extends Error {
  constructor(cardId: CardId) {
    super(`Card ${cardId.value} has already been reviewed in this session`);
    this.name = 'CardAlreadyReviewedError';
  }
}

function previousSessionOfOwner({
  ownerId,
  previous,
}: StartSession): ReviewSession | null {
  return previous?.ownerId.equals(ownerId) ? previous : null;
}

function ensureFirstSessionOfDay(input: StartSession): void {
  const previous = previousSessionOfOwner(input);
  if (previous?.date.equals(input.context.sessionDate)) {
    throw new SessionAlreadyStartedError(previous.date);
  }
}

function carriedOverCardIds(input: StartSession): Set<string> {
  const previous = previousSessionOfOwner(input);
  if (!previous?.date.isBefore(input.context.sessionDate)) {
    return new Set();
  }

  return new Set(previous.pendingCardIds.map((id) => id.value));
}

function selectCardIds(input: StartSession): CardId[] {
  const { ownerId, context, cards, policy } = input;
  const carriedOver = carriedOverCardIds(input);

  return cards
    .filter(
      (card) => card.ownerId.equals(ownerId) && card.level !== Level.STABILIZED,
    )
    .filter(
      (card) => carriedOver.has(card.id.value) || policy.isDue(card, context),
    )
    .map((card) => card.id);
}

/**
 * Aggregate root for one owner's daily review session. It tracks which cards
 * were proposed and stores the result of each review, but never changes a card:
 * the caller checks ensureCanReview, reviews the card, then records the result.
 */
export class ReviewSession {
  readonly #proposed = new Map<string, CardId>();
  readonly #results = new Map<string, ReviewResult>();

  private constructor(
    readonly ownerId: OwnerId,
    readonly date: ReviewDate,
  ) {
    Object.freeze(this);
  }

  static start(input: StartSession): ReviewSession {
    ensureFirstSessionOfDay(input);

    return ReviewSession.restore({
      ownerId: input.ownerId,
      date: input.context.sessionDate,
      proposedCardIds: selectCardIds(input),
      results: [],
    });
  }

  /** Rebuilds a stored session; each result must belong to a proposed card. */
  static restore({
    ownerId,
    date,
    proposedCardIds,
    results,
  }: StoredReviewSession): ReviewSession {
    const session = new ReviewSession(ownerId, date);
    for (const id of proposedCardIds) {
      session.#proposed.set(id.value, id);
    }
    for (const result of results) {
      session.record(result);
    }
    return session;
  }

  get proposedCardIds(): readonly CardId[] {
    return [...this.#proposed.values()];
  }

  get pendingCardIds(): readonly CardId[] {
    return this.proposedCardIds.filter((id) => !this.#results.has(id.value));
  }

  get results(): readonly ReviewResult[] {
    return [...this.#results.values()];
  }

  ensureCanReview(card: ReviewCard): void {
    if (!card.ownerId.equals(this.ownerId)) {
      throw new CardNotProposedError(card.id);
    }

    this.ensurePending(card.id);
  }

  record(result: ReviewResult): void {
    this.ensurePending(result.cardId);
    this.#results.set(result.cardId.value, result);
  }

  private ensurePending(cardId: CardId): void {
    if (!this.#proposed.has(cardId.value)) {
      throw new CardNotProposedError(cardId);
    }

    if (this.#results.has(cardId.value)) {
      throw new CardAlreadyReviewedError(cardId);
    }
  }
}
