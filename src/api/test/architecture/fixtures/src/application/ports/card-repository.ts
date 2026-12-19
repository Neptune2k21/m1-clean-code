import type { Card } from '../../domain/card.js';

export interface CardRepository {
  save(card: Card): void;
}
