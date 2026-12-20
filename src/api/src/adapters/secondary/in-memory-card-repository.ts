import type { CardRepository } from '../../application/ports/card-repository.js';
import { ReviewCard } from '../../domain/cards/review-card.js';
import type { CardId } from '../../domain/value-objects/card-id.js';
import type { OwnerId } from '../../domain/value-objects/owner-id.js';

/** juste on simule une db (postgres je dis????) */
export class InMemoryCardRepository implements CardRepository {
  readonly #cards = new Map<string, ReviewCard>();

  constructor(initialCards: readonly ReviewCard[] = []) {
    for (const card of initialCards) {
      this.store(card);
    }
  }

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
    this.store(card);
    return Promise.resolve();
  }

  private store(card: ReviewCard): void {
    this.#cards.set(card.id.value, ReviewCard.restore(card));
  }
}
