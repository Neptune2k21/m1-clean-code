import type { Evaluation } from '../../domain/metrics/evaluation.js';
import type { CardId } from '../../domain/value-objects/card-id.js';
import { Measure } from '../../domain/value-objects/measure.js';
import type { CardRepository } from '../ports/card-repository.js';

export interface EvaluateMeasureQuery {
  readonly cardId: CardId;
  readonly measuredValue: number;
}

export class CardNotFoundError extends Error {
  constructor() {
    super('Card not found.');
    this.name = 'CardNotFoundError';
  }
}

export class EvaluateMeasure {
  constructor(private readonly cards: Pick<CardRepository, 'findById'>) {}

  async execute({
    cardId,
    measuredValue,
  }: EvaluateMeasureQuery): Promise<Evaluation> {
    const card = await this.cards.findById(cardId);
    if (!card) {
      throw new CardNotFoundError();
    }
    return card.evaluate(new Measure(measuredValue));
  }
}
