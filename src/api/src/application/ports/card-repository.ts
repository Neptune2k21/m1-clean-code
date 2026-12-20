import type { ReviewCard } from '../../domain/cards/review-card.js';
import type { CardId } from '../../domain/value-objects/card-id.js';
import type { OwnerId } from '../../domain/value-objects/owner-id.js';

/**
 * Stores review cards. Implementations return rebuilt copies, so a card only
 * changes in storage when it is saved.
 */
export interface CardRepository {
  findById(id: CardId): Promise<ReviewCard | null>;

  /** Every card of the owner, stabilized ones included. */
  findByOwner(ownerId: OwnerId): Promise<readonly ReviewCard[]>;

  /** Adds the card or replaces the stored card with the same id. */
  save(card: ReviewCard): Promise<void>;
}
