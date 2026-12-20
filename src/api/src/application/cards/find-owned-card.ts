import type { ReviewCard } from '../../domain/cards/review-card.js';
import type { CardId } from '../../domain/value-objects/card-id.js';
import type { OwnerId } from '../../domain/value-objects/owner-id.js';
import type { CardRepository } from '../ports/card-repository.js';
import { CardNotFoundError } from './card-not-found-error.js';

export async function findOwnedCard(
  cards: Pick<CardRepository, 'findById'>,
  cardId: CardId,
  ownerId: OwnerId,
): Promise<ReviewCard> {
  const card = await cards.findById(cardId);
  if (card === null || !card.ownerId.equals(ownerId)) {
    throw new CardNotFoundError(cardId);
  }
  return card;
}
