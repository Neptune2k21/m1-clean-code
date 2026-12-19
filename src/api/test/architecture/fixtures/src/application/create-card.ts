import { Card } from '../domain/card.js';
import type { CardRepository } from './ports/card-repository.js';

export class CreateCard {
  constructor(private readonly cards: CardRepository) {}

  execute(): void {
    this.cards.save(new Card());
  }
}
