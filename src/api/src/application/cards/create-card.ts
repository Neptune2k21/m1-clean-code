import { ReviewCard } from '../../domain/cards/review-card.js';
import type { MetricCatalog } from '../../domain/metrics/metric-catalog.js';
import { ModulePath } from '../../domain/value-objects/module-path.js';
import { Tag } from '../../domain/value-objects/tag.js';
import { Threshold } from '../../domain/value-objects/threshold.js';
import type { CardRepository } from '../ports/card-repository.js';
import type { CurrentUserProvider } from '../ports/current-user-provider.js';
import type { IdGenerator } from '../ports/id-generator.js';

export interface CreateCardCommand {
  readonly module: string;
  readonly metric: string;
  readonly threshold: number;
  readonly tags?: readonly string[];
}

export class CreateCard {
  constructor(
    private readonly cards: CardRepository,
    private readonly ids: IdGenerator,
    private readonly currentUser: CurrentUserProvider,
    private readonly metrics: MetricCatalog,
  ) {}

  async execute({
    module,
    metric,
    threshold,
    tags = [],
  }: CreateCardCommand): Promise<ReviewCard> {
    const cardDefinition = {
      module: new ModulePath(module),
      metric: this.metrics.getByCode(metric),
      threshold: new Threshold(threshold),
      tags: tags.map((tag) => new Tag(tag)),
    };

    const card = ReviewCard.create({
      ...cardDefinition,
      id: this.ids.nextCardId(),
      ownerId: this.currentUser.currentOwnerId(),
    });
    await this.cards.save(card);
    return card;
  }
}
