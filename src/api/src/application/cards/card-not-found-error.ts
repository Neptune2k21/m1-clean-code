import type { CardId } from '../../domain/value-objects/card-id.js';

export class CardNotFoundError extends Error {
  constructor(cardId: CardId) {
    super(`Card ${cardId.value} does not exist`);
    this.name = 'CardNotFoundError';
  }
}
