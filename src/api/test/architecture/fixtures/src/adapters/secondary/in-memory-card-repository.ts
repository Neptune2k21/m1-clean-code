import type { CardRepository } from '../../application/ports/card-repository.js';
import type { Card } from '../../domain/card.js';

export class InMemoryCardRepository implements CardRepository {
  private readonly cards: Card[] = [];

  save(card: Card): void {
    this.cards.push(card);
  }
}
