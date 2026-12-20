import type { ReviewCard } from '../../domain/cards/review-card.js';
import {
  reviewContextOn,
  type DueCardsPolicy,
} from '../../domain/policies/due-cards-policy.js';
import { ReviewSession } from '../../domain/sessions/review-session.js';
import { ReviewDate } from '../../domain/value-objects/review-date.js';
import type { CardRepository } from '../ports/card-repository.js';
import type { Clock } from '../ports/clock.js';
import type { CurrentUserProvider } from '../ports/current-user-provider.js';
import type { ReviewSessionRepository } from '../ports/review-session-repository.js';

export interface StartReviewSessionCommand {
  readonly date?: string;
}

export interface StartedReviewSession {
  readonly date: ReviewDate;
  readonly cards: readonly ReviewCard[];
}

function proposedCards(
  session: ReviewSession,
  cards: readonly ReviewCard[],
): readonly ReviewCard[] {
  const proposedIds = new Set(session.proposedCardIds.map((id) => id.value));
  return cards.filter((card) => proposedIds.has(card.id.value));
}

export class StartReviewSession {
  constructor(
    private readonly cards: CardRepository,
    private readonly sessions: ReviewSessionRepository,
    private readonly clock: Clock,
    private readonly currentUser: CurrentUserProvider,
    private readonly policy: DueCardsPolicy,
  ) {}

  async execute({
    date,
  }: StartReviewSessionCommand = {}): Promise<StartedReviewSession> {
    const ownerId = this.currentUser.currentOwnerId();
    const sessionDate =
      date === undefined ? this.clock.today() : new ReviewDate(date);

    const [ownerCards, previous, first] = await Promise.all([
      this.cards.findByOwner(ownerId),
      this.sessions.findLatestOnOrBefore(ownerId, sessionDate),
      this.sessions.findFirst(ownerId),
    ]);

    const session = ReviewSession.start({
      ownerId,
      context: reviewContextOn(sessionDate, first?.date ?? null),
      cards: ownerCards,
      policy: this.policy,
      previous,
    });
    await this.sessions.save(session);

    return { date: session.date, cards: proposedCards(session, ownerCards) };
  }
}
