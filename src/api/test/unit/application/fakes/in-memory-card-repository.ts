import type { CardRepository } from '../../../../src/application/ports/card-repository.js';
import { ReviewCard } from '../../../../src/domain/cards/review-card.js';
import type { CardId } from '../../../../src/domain/value-objects/card-id.js';
import type { OwnerId } from '../../../../src/domain/value-objects/owner-id.js';


export class InMemoryCardRepository implements CardRepository {
  readonly #cards = new Map<string, ReviewCard>();

  findById(id: CardId): Promise<ReviewCard | null> {
    const card = this.#cards.get(id.value);
    return Promise.resolve(card ? ReviewCard.restore(card) : null);
  }

  findByOwner(ownerId: OwnerId): Promise<readonly ReviewCard[]> {
    const cards = [...this.#cards.values()]
      .filter((card) => card.ownerId.equals(ownerId))
      .map((card) => ReviewCard.restore(card));
    return Promise.resolve(cards);
  }

  save(card: ReviewCard): Promise<void> {
    this.#cards.set(card.id.value, ReviewCard.restore(card));
    return Promise.resolve();
  }
}
