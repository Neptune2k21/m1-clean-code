import type { Evaluation } from '../../domain/metrics/evaluation.js';
import type { CardId } from '../../domain/value-objects/card-id.js';
import { Measure } from '../../domain/value-objects/measure.js';
import type { CardRepository } from '../ports/card-repository.js';
import type { CurrentUserProvider } from '../ports/current-user-provider.js';
import { findOwnedCard } from './find-owned-card.js';

export interface EvaluateMeasureQuery {
  readonly cardId: CardId;
  readonly measuredValue: number;
}

export class EvaluateMeasure {
  constructor(
    private readonly cards: Pick<CardRepository, 'findById'>,
    private readonly currentUser: CurrentUserProvider,
  ) {}

  async execute({
    cardId,
    measuredValue,
  }: EvaluateMeasureQuery): Promise<Evaluation> {
    const card = await findOwnedCard(
      this.cards,
      cardId,
      this.currentUser.currentOwnerId(),
    );
    return card.evaluate(new Measure(measuredValue));
  }
}
