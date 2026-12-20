import type { ReviewCard } from '../../domain/cards/review-card.js';
import type { Evaluation } from '../../domain/metrics/evaluation.js';
import { CardNotProposedError } from '../../domain/sessions/review-session.js';
import type { CardId } from '../../domain/value-objects/card-id.js';
import type { Level } from '../../domain/value-objects/level.js';
import { Measure } from '../../domain/value-objects/measure.js';
import { findOwnedCard } from '../cards/find-owned-card.js';
import type { CardRepository } from '../ports/card-repository.js';
import type { CurrentUserProvider } from '../ports/current-user-provider.js';
import type { ReviewSessionRepository } from '../ports/review-session-repository.js';

export interface RecordCardReviewCommand {
  readonly cardId: CardId;
  readonly measuredValue: number;
  /** The card counts as conform whatever the measure (justified deviation). */
  readonly waived?: boolean;
}

export interface CardReviewOutcome {
  readonly card: ReviewCard;
  /** The real comparison with the threshold, even when the review is waived. */
  readonly evaluation: Evaluation;
  readonly previousLevel: Level;
  readonly waived: boolean;
}

/**
 * Records the review of a card proposed in the current user's latest session:
 * the card moves to its new level and both the card and the session are saved.
 */
export class RecordCardReview {
  constructor(
    private readonly cards: CardRepository,
    private readonly sessions: ReviewSessionRepository,
    private readonly currentUser: CurrentUserProvider,
  ) {}

  async execute({
    cardId,
    measuredValue,
    waived = false,
  }: RecordCardReviewCommand): Promise<CardReviewOutcome> {
    const ownerId = this.currentUser.currentOwnerId();
    const card = await findOwnedCard(this.cards, cardId, ownerId);
    const measure = new Measure(measuredValue);
    const session = await this.sessions.findLatest(ownerId);
    if (session === null) {
      throw new CardNotProposedError(cardId);
    }

    session.ensureCanReview(card);
    const result = card.review({ measure, waived, reviewDate: session.date });
    session.record(result);
    await this.cards.save(card);
    await this.sessions.save(session);

    return {
      card,
      evaluation: result.evaluation,
      previousLevel: result.previousLevel,
      waived,
    };
  }
}
